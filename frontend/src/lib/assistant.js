// Rule-based farm assistant. It does NOT invent answers: every number comes from the app's own live data
// (mandi feed, weather forecast, crop recommendations, reference table, verified MSP/scheme data).
// If it cannot answer, it says so and lists what it can do.
import { getMandiPrices } from "../api/services/mandiService";
import { getCropRecommendations, getCropReference } from "../api/services/cropService";
import { mspFor } from "../data/msp";
import { SCHEMES } from "../data/schemes";
import { buildAdvisories } from "./advisory";
import { CROP_HI, DATA_HI } from "../i18n/data";
import i18n from "../i18n";

export const isHindi = (text) => /[\u0900-\u097F]/.test(text || "");

// Romanised Hindi ("gehu ka bhav kya hai") is typed in Latin letters but is Hindi: answer it in Hindi.
const HINGLISH = /\b(kya|kaise|kaisa|kitna|kitne|kab|kahan|kaha|kaun|konsi|kaunsi|hai|hain|ka|ki|ke|ko|mein|mera|meri|mujhe|batao|bataiye|bhav|bhaav|daam|mausam|barish|baarish|fasal|kheti|khet|yojana|munafa|kamai|salah|aaj|kal|hafte|bechu|bechna|ugau|ugaun|lagau|namaste|namaskar)\b/i;

/** Answer language: Devanagari -> Hindi; Hindi app or Hinglish words -> Hindi; otherwise English. */
export function answerInHindi(question, uiHindi) {
  if (isHindi(question)) return true;
  if (uiHindi) return true;
  return (question.match(new RegExp(HINGLISH.source, "gi")) || []).length >= 2;
}

// Spellings people type and that speech-to-text produces (Chrome hi-IN often writes गेंहू, एम एस पी, पी एम).
const CROP_WORDS = {
  Wheat: ["wheat", "gehu", "gehun", "gehoon", "genhu", "गेहूं", "गेहूँ", "गेहु", "गेंहू", "गेंहूँ", "गेहू"],
  Mustard: ["mustard", "sarson", "sarso", "सरसों", "सरसो", "सरसौं"],
  "Gram (Chana)": ["gram", "chana", "chane", "चना", "चने"],
  Potato: ["potato", "aloo", "alu", "आलू", "आलु"],
  Onion: ["onion", "pyaz", "pyaaz", "pyaj", "प्याज", "प्याज़"],
  Tomato: ["tomato", "tamatar", "टमाटर"],
  Sugarcane: ["sugarcane", "ganna", "गन्ना", "गन्ने"],
  Maize: ["maize", "corn", "makka", "makki", "मक्का", "मक्की"],
  "Rice (Paddy)": ["rice", "paddy", "dhan", "chawal", "धान", "चावल"],
  "Bajra (Pearl Millet)": ["bajra", "बाजरा"],
  "Lentil (Masoor)": ["lentil", "masoor", "masur", "मसूर"],
  "Field Pea": ["pea", "peas", "matar", "मटर"],
};
const COND_HI = (c) => DATA_HI[c] || c;

const TRANSPORT_PER_QTL_KM = 0.5; // same default as the Mandi page slider (an assumption)

const inr = (n) => `₹${Math.round(n).toLocaleString("en-IN")}`;

// Latin words must match as whole words ("rice" is inside "price", "pea" inside "speak", "gram" inside "program").
const CROP_MATCHERS = Object.entries(CROP_WORDS).map(([crop, words]) => [
  crop,
  words.map((w) => (/[a-z]/.test(w) ? new RegExp(`(^|[^a-z])${w}([^a-z]|$)`) : { test: (s) => s.includes(w) })),
]);

export function detectCrop(text) {
  const t = (text || "").toLowerCase();
  for (const [crop, matchers] of CROP_MATCHERS) {
    if (matchers.some((m) => m.test(t))) return crop;
  }
  return null;
}

const has = (t, re) => re.test(t);

export const SUGGESTIONS = {
  en: ["What is the wheat price today?", "Will it rain this week?", "Which crop should I grow?", "Where should I sell potato?", "Tell me about PM-KISAN", "Is there any farm advice for today?"],
  hi: ["आज गेहूं का भाव क्या है?", "इस हफ्ते बारिश होगी?", "कौन सी फसल उगाऊँ?", "आलू कहाँ बेचूँ?", "पीएम किसान के बारे में बताओ", "आज खेत के लिए क्या सलाह है?"],
};

function helpText(hi) {
  return hi
    ? "मैं ये बता सकता हूँ: किसी फसल का मंडी भाव और MSP, कहाँ बेचना फायदेमंद है, मौसम और खेत की सलाह, आपके खेत के लिए फसलें, अंदाज़ा मुनाफ़ा, और सरकारी योजनाएँ (पीएम-किसान, फसल बीमा, केसीसी)। उदाहरण: \"आज गेहूं का भाव क्या है?\""
    : "I can tell you: the mandi price and MSP of a crop, where selling pays best, weather and farm advice, which crops suit your farm, an estimated profit, and government schemes (PM-KISAN, crop insurance, KCC). For example: \"What is the wheat price today?\"";
}

async function nearestRows(crop, user) {
  const loc = user?.location || {};
  return getMandiPrices(crop, loc.district, loc.state, loc.lat, loc.lng);
}

function mspLine(crop, price, hi) {
  const m = mspFor(crop);
  if (!m) return "";
  const gap = price - m.current.value;
  return hi
    ? ` सरकारी MSP ${inr(m.current.value)} है, यानी भाव MSP से ${inr(Math.abs(gap))} ${gap >= 0 ? "ऊपर" : "नीचे"} है।`
    : ` The government MSP is ${inr(m.current.value)}, so this is ${inr(Math.abs(gap))} ${gap >= 0 ? "above" : "below"} MSP.`;
}

async function priceAnswer(crop, ctx, hi) {
  const rows = await nearestRows(crop, ctx.user);
  const name = hi ? CROP_HI[crop] || crop : crop;
  if (!rows?.length) {
    return { text: hi ? `आज आपके पास की किसी मंडी ने ${name} का भाव दर्ज नहीं किया है।` : `No market near you has reported any price for ${crop} today.`, action: { label: hi ? "मंडी देखें" : "Open Mandi", to: "/mandi" } };
  }
  const n = rows[0];
  const where = n.distanceKm != null ? (hi ? `${n.mandiName} (लगभग ${n.distanceKm} किमी)` : `${n.mandiName} (about ${n.distanceKm} km away)`) : n.mandiName;
  const text = hi
    ? `${name} का सबसे नजदीकी भाव: ${where} में ${inr(n.priceQtl)} प्रति क्विंटल${n.arrivalDate ? ` (${n.arrivalDate} को दर्ज)` : ""}।${mspLine(crop, n.priceQtl, true)}`
    : `Nearest ${crop} price: ${inr(n.priceQtl)} per quintal at ${where}${n.arrivalDate ? `, reported ${n.arrivalDate}` : ""}.${mspLine(crop, n.priceQtl, false)}`;
  return { text, action: { label: hi ? "सभी मंडियाँ देखें" : "See all markets", to: "/mandi" } };
}

async function sellAnswer(crop, ctx, hi) {
  const rows = await nearestRows(crop, ctx.user);
  const name = hi ? CROP_HI[crop] || crop : crop;
  if (!rows?.length) return { text: hi ? `आज ${name} का भाव किसी नजदीकी मंडी में दर्ज नहीं है।` : `No nearby market reported ${crop} today, so I cannot compare places to sell.` };
  const withNet = rows.map((r) => ({ ...r, net: r.priceQtl - TRANSPORT_PER_QTL_KM * (r.distanceKm ?? 0) }));
  const best = [...withNet].sort((a, b) => b.net - a.net)[0];
  const near = [...withNet].sort((a, b) => (a.distanceKm ?? 1e9) - (b.distanceKm ?? 1e9))[0];
  const text = hi
    ? `${name} के लिए ढुलाई खर्च (₹${TRANSPORT_PER_QTL_KM} प्रति क्विंटल प्रति किमी, अंदाज़ा) काटने के बाद सबसे अच्छा: ${best.mandiName}, ${inr(best.net)} प्रति क्विंटल${best.distanceKm != null ? ` (लगभग ${best.distanceKm} किमी)` : ""}। सबसे नजदीक: ${near.mandiName}, ${inr(near.priceQtl)}।`
    : `For ${crop}, after an estimated transport cost of ₹${TRANSPORT_PER_QTL_KM} per quintal per km, the best place is ${best.mandiName} at ${inr(best.net)} per quintal${best.distanceKm != null ? ` (about ${best.distanceKm} km)` : ""}. The nearest is ${near.mandiName} at ${inr(near.priceQtl)}.`;
  return { text, action: { label: hi ? "मंडी देखें" : "Open Mandi", to: "/mandi" } };
}

function weatherAnswer(ctx, hi) {
  const w = ctx.weather;
  if (!w || w.error || w.tempC == null) return { text: hi ? "अभी मौसम की जानकारी उपलब्ध नहीं है।" : "Weather data is not available right now." };
  const d0 = w.forecast?.[0];
  const d1 = w.forecast?.[1];
  const cond = hi ? COND_HI(w.condition) : w.condition;
  const text = hi
    ? `अभी ${Math.round(w.tempC)}°C, ${cond}। आज अधिकतम ${d0 ? Math.round(d0.maxC) : "—"}°, न्यूनतम ${d0 ? Math.round(d0.minC) : "—"}°, बारिश की संभावना ${d0?.precipitationProbabilityPct ?? "—"}%।${d1 ? ` कल बारिश की संभावना ${d1.precipitationProbabilityPct ?? "—"}%, अधिकतम ${Math.round(d1.maxC)}°।` : ""}`
    : `It is ${Math.round(w.tempC)}°C now, ${cond.toLowerCase()}. Today: high ${d0 ? Math.round(d0.maxC) : "—"}°, low ${d0 ? Math.round(d0.minC) : "—"}°, ${d0?.precipitationProbabilityPct ?? "—"}% chance of rain.${d1 ? ` Tomorrow: ${d1.precipitationProbabilityPct ?? "—"}% chance of rain, high ${Math.round(d1.maxC)}°.` : ""}`;
  return { text, action: { label: hi ? "पूरा पूर्वानुमान" : "Full forecast", to: "/dashboard" } };
}

function rainAnswer(ctx, hi) {
  const days = ctx.weather?.forecast?.slice(0, 7) || [];
  if (!days.length) return weatherAnswer(ctx, hi);
  const wet = days.filter((d) => (d.precipitationProbabilityPct ?? 0) >= 50 || (d.precipitationMm ?? 0) >= 5);
  const fmt = (d) => new Date(`${d.date}T00:00:00`).toLocaleDateString(hi ? "hi-IN" : "en-IN", { weekday: "long" });
  if (!wet.length) return { text: hi ? "अगले 7 दिनों में बारिश की ज्यादा संभावना नहीं है।" : "Rain looks unlikely over the next 7 days." };
  return {
    text: hi
      ? `बारिश की संभावना: ${wet.map((d) => `${fmt(d)} (${d.precipitationProbabilityPct ?? 0}%)`).join(", ")}।`
      : `Rain is likely on: ${wet.map((d) => `${fmt(d)} (${d.precipitationProbabilityPct ?? 0}%)`).join(", ")}.`,
  };
}

function adviceAnswer(ctx, hi) {
  const tHi = i18n.getFixedT("hi");
  const items = hi
    ? buildAdvisories(ctx.weather, { t: tHi, td: (x) => DATA_HI[x] || tHi(x), locale: "hi-IN" })
    : buildAdvisories(ctx.weather);
  if (!items.length) return { text: hi ? "अभी मौसम का डेटा उपलब्ध नहीं है।" : "Weather data is not available right now." };
  const text = items.slice(0, 3).map((a) => `${a.title}${hi ? "।" : "."} ${a.body}`).join(" ");
  return { text, action: { label: hi ? "सारी सलाह" : "All advisories", to: "/dashboard" } };
}

async function cropsAnswer(ctx, hi) {
  let list = [];
  try { list = await getCropRecommendations(ctx.user); } catch { /* handled below */ }
  if (!Array.isArray(list) || !list.length) return { text: hi ? "अभी आपके खेत के लिए फसल सुझाव उपलब्ध नहीं हैं। प्रोफ़ाइल में मिट्टी और पानी की जानकारी भरें।" : "I have no crop suggestions yet. Add your soil and water details in your profile." };
  const top = list.slice(0, 3).map((c) => (hi ? CROP_HI[c.name] || c.name : c.name));
  return {
    text: hi ? `आपके खेत के लिए सबसे अच्छी फसलें: ${top.join(", ")}।` : `The best crops for your farm right now: ${top.join(", ")}.`,
    action: { label: hi ? "फसल सुझाव" : "Crop advice", to: "/crops" },
  };
}

async function profitAnswer(crop, ctx, hi) {
  const [rows, ref] = await Promise.all([nearestRows(crop, ctx.user), getCropReference()]);
  const r = ref.find((c) => c.name === crop);
  const q = rows?.[0];
  const name = hi ? CROP_HI[crop] || crop : crop;
  if (!r || !q) return { text: hi ? `${name} का मुनाफ़ा निकालने के लिए आज का मंडी भाव चाहिए, जो अभी उपलब्ध नहीं है।` : `I need today's mandi price for ${crop} to estimate profit, and there is none available right now.` };
  const acres = Number(ctx.user?.landAcres) || 1;
  const net = acres * r.baseYieldQtlPerAcre * q.priceQtl - acres * r.costPerAcre;
  return {
    text: hi
      ? `${acres} एकड़ में ${name} से अंदाज़ा शुद्ध मुनाफ़ा ${net < 0 ? "-" : ""}${inr(Math.abs(net))} है (भाव ${inr(q.priceQtl)}, पैदावार ${r.baseYieldQtlPerAcre} क्विंटल प्रति एकड़, लागत ${inr(r.costPerAcre)} प्रति एकड़ )। ये सामान्य अंदाज़ा है, आपके खेत में अलग हो सकता है।`
      : `For ${acres} acre(s) of ${crop}, the estimated net profit is ${net < 0 ? "-" : ""}${inr(Math.abs(net))}, using today's price of ${inr(q.priceQtl)}, a typical yield of ${r.baseYieldQtlPerAcre} qtl per acre and a cost of ${inr(r.costPerAcre)} per acre. It is a general estimate; your farm may differ.`,
    action: { label: hi ? "प्रॉफ़िट कैलकुलेटर" : "Profit calculator", to: "/mandi?tab=profit" },
  };
}

function mspAnswer(crop, hi) {
  if (!crop) return { text: hi ? "किस फसल का MSP जानना है? जैसे गेहूं, सरसों, चना, मसूर, धान, मक्का या बाजरा।" : "Which crop's MSP do you want? For example wheat, mustard, gram, lentil, paddy, maize or bajra." };
  const name = hi ? CROP_HI[crop] || crop : crop;
  if (crop === "Sugarcane") return { text: hi ? "गन्ने का मूल्य MSP से नहीं, केंद्र सरकार के उचित और लाभकारी मूल्य (FRP) से तय होता है। मेरे पास अभी उसका आँकड़ा नहीं है।" : "Sugarcane is priced by the Centre's Fair and Remunerative Price (FRP), not MSP. I do not have the current FRP figure." };
  const m = mspFor(crop);
  if (!m) return { text: hi ? `${name} पर सरकारी MSP नहीं मिलता।` : `${crop} is not covered by MSP.` };
  const up = m.upcoming;
  return {
    text: hi
      ? `${name} का MSP: अभी बिक रही फसल के लिए ${inr(m.current.value)} प्रति क्विंटल (${m.current.season})${up ? `; अभी बोई जाने वाली फसल के लिए ${inr(up.value)} (${up.season})` : ""}। MSP तभी मिलता है जहाँ सरकार खरीद करती है।`
      : `${crop} MSP: ${inr(m.current.value)} per quintal for the grain sold now (${m.current.season})${up ? `, and ${inr(up.value)} for the crop sown now (${up.season})` : ""}. MSP is paid only where the government procures the crop.`,
  };
}

function schemeAnswer(t, hi) {
  const pick = has(t, /pm.?kisan|kisan samman|किसान सम्मान|पीएम.?किसान|पी\.?एम/) ? "pmkisan"
    : has(t, /bima|insurance|fasal|बीमा/) ? "pmfby"
    : has(t, /kcc|credit card|loan|ऋण|कर्ज|क्रेडिट/) ? "kcc"
    : has(t, /soil health|soil test|मिट्टी.*जाँच|मृदा/) ? "shc"
    : has(t, /e-?nam|ई-?नाम/) ? "enam" : null;
  if (!pick) {
    return {
      text: hi
        ? `मैं इन योजनाओं के बारे में बता सकता हूँ: ${SCHEMES.map((s) => s.nameHi).join(", ")}। नाम बोलिए या योजनाएँ पेज खोलिए।`
        : `I can explain: ${SCHEMES.map((s) => s.name).join(", ")}. Say a name, or open the Schemes page.`,
      action: { label: hi ? "योजनाएँ देखें" : "Open Schemes", to: "/schemes" },
    };
  }
  const s = SCHEMES.find((x) => x.id === pick);
  return {
    text: hi ? `${s.nameHi}: ${s.headlineHi}। पूरी जानकारी और आवेदन का तरीका योजनाएँ पेज पर है।` : `${s.name}: ${s.headline}. ${s.points[0]} ${s.how}`,
    action: { label: hi ? "योजनाएँ देखें" : "Open Schemes", to: "/schemes" },
  };
}

const RE = {
  scheme: /scheme|yojana|yojna|योजना|pm.?kisan|p\.?\s?m\.? kisan|kisan samman|किसान सम्मान|पीएम|पी एम|प्रधानमंत्री|bima|beema|insurance|बीमा|kcc|loan|karz|karza|credit card|ऋण|कर्ज|क्रेडिट|लोन|e-?nam|ई-?नाम|soil health|मृदा|मिट्टी की जांच|मिट्टी की जाँच/,
  msp: /\bmsp\b|m\.?\s?s\.?\s?p\b|support price|samarthan|एमएसपी|एम एस पी|एम\.एस\.पी|समर्थन मूल्य/,
  sell: /where.*sell|best.*sell|sell.*where|kaha.*bech|kahan.*bech|kidhar.*bech|bechu|bechna|bechun|कहाँ बेच|कहां बेच|कहा बेच|किधर बेच|बेचना|बेचूँ|बेचूं|बेचू/,
  profit: /profit|earn|income from|munafa|munafe|kamai|fayda|faida|मुनाफ|मुनाफा|मुनाफ़ा|कमाई|कमाऊ|फायदा|फ़ायदा/,
  rain: /rain|barish|baarish|barsat|बारिश|बरसात|वर्षा|पानी गिर/,
  advice: /spray|irrigat|advice|advisory|salah|sinchai|chidkav|dawa|सलाह|सिंचाई|छिड़काव|छिड़काव|दवा|work today|kya karu|क्या करूँ|क्या करूं/,
  weather: /weather|temperature|forecast|mausam|tapman|garmi|thand|sardi|मौसम|तापमान|गर्मी|ठंड|सर्दी|धूप/,
  price: /price|rate|bhav|bhaav|bhao|daam|dam\b|cost|keemat|kimat|भाव|दाम|रेट|कीमत|मंडी|mandi/,
  crops: /which crop|what.*grow|recommend|suggest|best crop|kaun.*fasal|konsi fasal|kya uga|kya bo|fasal.*(batao|sujhav|lagau)|ugau|कौन.*फसल|कौनसी फसल|क्या.*उगा|क्या.*बो|फसल.*(बताओ|बताइए|सुझाव|लगाऊ)|उगाऊँ|उगाऊं|उगाऊ/,
  hello: /hello|\bhi\b|namaste|namaskar|ram ram|नमस्ते|नमस्कार|राम राम/,
};

/**
 * @param {string} question
 * @param {{user:object, weather:object, lastCrop?:string, uiHindi?:boolean}} ctx
 * @returns {Promise<{text: string, hi: boolean, action?: {label: string, to: string}}>}
 */
export async function answer(question, ctx) {
  const t = (question || "").toLowerCase().trim();
  const hi = answerInHindi(question || "", ctx.uiHindi);
  const out = (r) => ({ ...r, hi });
  if (!t) return out({ text: helpText(hi) });
  const crop = detectCrop(t);

  try {
    if (has(t, RE.scheme)) return out(schemeAnswer(t, hi));
    if (has(t, RE.msp)) return out(mspAnswer(crop || ctx.lastCrop, hi));
    if (has(t, RE.sell)) {
      const c = crop || ctx.lastCrop;
      return out(c ? await sellAnswer(c, ctx, hi) : { text: hi ? "कौन सी फसल बेचनी है? फसल का नाम बताइए।" : "Which crop do you want to sell? Please say the crop name." });
    }
    if (has(t, RE.profit) && (crop || ctx.lastCrop)) return out(await profitAnswer(crop || ctx.lastCrop, ctx, hi));
    if (has(t, RE.rain)) return out(rainAnswer(ctx, hi));
    if (has(t, RE.advice)) return out(adviceAnswer(ctx, hi));
    if (has(t, RE.weather)) return out(weatherAnswer(ctx, hi));
    if (has(t, RE.crops)) return out(await cropsAnswer(ctx, hi));
    if (has(t, RE.price) || (crop && t.split(/\s+/).length <= 4)) {
      const c = crop || (has(t, RE.price) ? ctx.lastCrop : null);
      if (c) return out(await priceAnswer(c, ctx, hi));
      return out({ text: hi ? "किस फसल का भाव जानना है? जैसे गेहूं, आलू, प्याज, सरसों।" : "Which crop's price do you want? For example wheat, potato, onion or mustard." });
    }
    if (has(t, RE.hello)) return out({ text: hi ? "नमस्ते! मैं आपकी कैसे मदद कर सकता हूँ?" : "Namaste! How can I help you today?" });
  } catch {
    return out({ text: hi ? "माफ़ कीजिए, अभी जानकारी नहीं मिल पाई। थोड़ी देर बाद फिर कोशिश करें।" : "Sorry, I could not fetch that just now. Please try again in a moment." });
  }
  return out({ text: helpText(hi) });
}
