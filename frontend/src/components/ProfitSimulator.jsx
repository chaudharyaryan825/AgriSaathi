import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, MapPin, Landmark, X } from "lucide-react";
import Card from "./Card";
import AnimatedNumber from "./AnimatedNumber";
import PlaceSearch from "./PlaceSearch";
import { Eyebrow, Notice, PillRow, inputCls } from "./ui";
import useCropReference from "../lib/useCropReference";
import { planningMsp } from "../data/msp";
import { fixedPriceFor } from "../data/fixedPrices";
import { useT } from "../i18n";

const BEST_MAX_KM = 150;
const inr = (n) => `₹${Math.round(n).toLocaleString("en-IN")}`;

/**
 * Season profit estimate = acres x yield x price - acres x cost.
 * The price can come from (best first): a nearby mandi's price today, the area's last saved price, the state average
 * today, or the app's reference price; or a specific mandi the farmer picks, or a number they type.
 */
export default function ProfitSimulator({ crops, crop, onCropChange, defaultAcres, prices, stateAvg, state, place, onPlace, areaName }) {
  const { t, td } = useT();
  const reference = useCropReference();
  const ref = useMemo(() => reference.find((c) => c.name === crop), [crop, reference]);
  const [acres, setAcres] = useState(defaultAcres || 1);
  const [yieldQtl, setYieldQtl] = useState(0);
  const [cost, setCost] = useState(0);
  const [customPrice, setCustomPrice] = useState(0);
  const [source, setSource] = useState("auto");

  const options = useMemo(() => {
    const rows = prices || [];
    const live = rows.filter((p) => !(p.daysOld > 0) && String(p.source || "").startsWith("AGMARKNET"));
    const saved = rows.filter((p) => p.daysOld > 0);
    const out = [];
    const fixed = fixedPriceFor(crop, state);
    if (fixed) out.push({ id: "fixed", price: fixed.value, near: true, kind: "fixed",
      label: fixed.isState ? t("{{state}} SAP, general variety (sugar mill price)", { state: td(state) }) : t("FRP, all India (sugar mill price)") });
    live.forEach((p) => out.push({ id: `m:${p.mandiName}`, price: p.priceQtl, near: p.distanceKm == null || p.distanceKm <= BEST_MAX_KM,
      label: `${p.mandiName}${p.distanceKm != null ? ` (~${p.distanceKm} ${t("km")})` : ""}, ${t("today")}`, kind: "live" }));
    saved.forEach((p) => out.push({ id: `s:${p.mandiName}`, price: p.priceQtl, near: true,
      label: `${p.mandiName}, ${t("last reported {{n}} day(s) ago", { n: p.daysOld })}`, kind: "saved" }));
    if (stateAvg?.avgModal) out.push({ id: "state", price: stateAvg.avgModal, near: true, kind: "state",
      label: t("{{state}} average today ({{n}} market(s))", { state: state ? td(state) : t("State"), n: stateAvg.markets }) });
    if (ref?.referencePriceQtl) out.push({ id: "ref", price: ref.referencePriceQtl, near: true, kind: "ref", label: t("App reference price (not a live price)") });
    return out;
  }, [prices, stateAvg, state, ref, crop, t]); // eslint-disable-line react-hooks/exhaustive-deps

  const resolved = useMemo(() => {
    if (source === "auto") {
      const pick = options.find((o) => o.kind === "fixed") || options.find((o) => o.kind === "live" && o.near) || options.find((o) => o.kind === "saved")
        || options.find((o) => o.kind === "state") || options.find((o) => o.kind === "ref");
      return pick || null;
    }
    return options.find((o) => o.id === source) || null;
  }, [source, options]);

  useEffect(() => { setSource("auto"); }, [crop]);
  useEffect(() => { setYieldQtl(ref?.baseYieldQtlPerAcre ?? 0); setCost(ref?.costPerAcre ?? 0); }, [ref]);
  useEffect(() => { if (defaultAcres) setAcres(defaultAcres); }, [defaultAcres]);

  // the price is derived from the chosen source (no extra state to fall out of sync); typing switches to "custom"
  const price = source === "custom" ? customPrice : Math.round(resolved?.price ?? 0);

  const calc = (p) => {
    const revenue = acres * yieldQtl * p;
    const total = acres * cost;
    return { revenue, total, net: revenue - total };
  };
  const base = calc(price);
  const roi = base.total > 0 ? (base.net / base.total) * 100 : 0;
  const scenarios = [-20, -10, 0, 10, 20].map((d) => ({ d, ...calc(price * (1 + d / 100)) }));
  const maxAbs = Math.max(1, ...scenarios.map((s) => Math.abs(s.net)));
  const profit = base.net >= 0;
  const msp = planningMsp(crop);
  const sourceNote = source === "custom" ? t("Price source: the number you typed.")
    : resolved ? `${t("Price source: {{label}}.", { label: resolved.label })}${resolved.kind === "state" ? ` ${t("No market in your area reported this crop today, so the state average is used.")}` : ""}${resolved.kind === "ref" ? ` ${t("No market price is available at all, so treat this as a rough guide only.")}` : ""}`
    : t("No price is available yet. Type one.");

  const costShare = Math.min(100, base.total > 0 && base.revenue > 0 ? (base.total / Math.max(base.revenue, base.total)) * 100 : base.total > 0 ? 100 : 0);
  const revShare = Math.min(100, base.revenue > 0 ? (base.revenue / Math.max(base.revenue, base.total)) * 100 : 0);

  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-500">
        {t("Estimate your season profit. Yield and cost per acre come from the app's reference table; the price comes from a mandi (pick one below, or let the app choose). Change any number to match your farm.")}
      </p>

      <Card>
        <Eyebrow className="mb-2">{t("Mandi area for the price (optional)")}</Eyebrow>
        <PlaceSearch anyState value="" placeholder={t("Type a city or mandi town (e.g. Meerut, Karnal, Jaipur)")} onPick={onPlace} />
        {place && (
          <div className="mt-2 flex items-center justify-between gap-2 rounded-2xl bg-sky-50 border border-sky-200 px-3.5 py-2.5 text-xs text-sky-900">
            <span className="flex items-center gap-1.5"><MapPin size={12} /> {t("Prices near")} <b>{place.name}</b>{place.state ? `, ${td(place.state)}` : ""}</span>
            <button onClick={() => onPlace(null)} className="font-semibold text-sky-700 hover:underline shrink-0 flex items-center gap-1"><X size={12} /> {t("Back to my location")}</button>
          </div>
        )}
        {!place && areaName && <p className="text-[11px] text-slate-400 mt-1.5">{t("Using your location: {{area}}", { area: areaName })}</p>}

        <PillRow items={crops} value={crop} onChange={onCropChange} className="mt-4 mb-4" format={td} />

        <label className="block text-xs font-semibold text-slate-500 mb-4">{t("Price source")}
          <select value={source} onChange={(e) => setSource(e.target.value)} className={`${inputCls} mt-1`}>
            <option value="auto">{t("Auto: best available")}{resolved && source === "auto" ? ` (${resolved.label})` : ""}</option>
            {options.map((o) => <option key={o.id} value={o.id}>{o.label}: {inr(o.price)}/{t("qtl")}</option>)}
            <option value="custom">{t("Enter my own price")}</option>
          </select>
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs font-semibold text-slate-500">{t("Land (acres)")}<input type="number" min="0" step="0.1" value={acres} onChange={(e) => setAcres(parseFloat(e.target.value) || 0)} className={`${inputCls} mt-1`} /></label>
          <label className="text-xs font-semibold text-slate-500">{t("Yield (qtl / acre)")}<input type="number" min="0" step="0.5" value={yieldQtl} onChange={(e) => setYieldQtl(parseFloat(e.target.value) || 0)} className={`${inputCls} mt-1`} /></label>
          <label className="text-xs font-semibold text-slate-500">{t("Sale price (₹ / qtl)")}<input type="number" min="0" step="10" value={price} onChange={(e) => { setSource("custom"); setCustomPrice(parseFloat(e.target.value) || 0); }} className={`${inputCls} mt-1`} /></label>
          <label className="text-xs font-semibold text-slate-500">{t("Cost (₹ / acre)")}<input type="number" min="0" step="500" value={cost} onChange={(e) => setCost(parseFloat(e.target.value) || 0)} className={`${inputCls} mt-1`} /></label>
        </div>
        <p className="text-[11px] text-slate-500 mt-3">{sourceNote}</p>
      </Card>

      <motion.div
        key={profit ? "p" : "l"}
        initial={{ scale: 0.97, opacity: 0.6 }}
        animate={{ scale: 1, opacity: 1 }}
        className={`relative overflow-hidden rounded-[2rem] p-6 sm:p-8 text-white shadow-lift ${profit ? "bg-hero-green" : "bg-gradient-to-br from-rose-600 via-rose-700 to-clay-800"}`}
      >
        <div className="pointer-events-none absolute -right-12 -top-12 w-60 h-60 rounded-full bg-lime-300/15 blur-2xl" />
        <div className="relative flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-white/80">
          {profit ? <TrendingUp size={14} /> : <TrendingDown size={14} />} {t("Estimated net profit")} · {td(crop)}
        </div>
        <p className="relative font-display text-5xl sm:text-6xl font-bold mt-2 tracking-tight"><AnimatedNumber value={Math.abs(base.net)} prefix={base.net < 0 ? "-₹" : "₹"} /></p>

        <div className="relative mt-5 space-y-2.5">
          <div>
            <div className="flex justify-between text-[11px] text-white/75 mb-1"><span>{t("Revenue")}</span><span className="font-bold text-white"><AnimatedNumber value={base.revenue} prefix="₹" /></span></div>
            <div className="h-2.5 rounded-full bg-white/15 overflow-hidden"><motion.div className="h-full rounded-full bg-lime-300" animate={{ width: `${revShare}%` }} transition={{ duration: 0.8 }} /></div>
          </div>
          <div>
            <div className="flex justify-between text-[11px] text-white/75 mb-1"><span>{t("Cost")}</span><span className="font-bold text-white"><AnimatedNumber value={base.total} prefix="₹" /></span></div>
            <div className="h-2.5 rounded-full bg-white/15 overflow-hidden"><motion.div className="h-full rounded-full bg-clay-300" animate={{ width: `${costShare}%` }} transition={{ duration: 0.8 }} /></div>
          </div>
        </div>
        <div className="relative grid grid-cols-3 gap-2 mt-5 text-xs">
          <div className="glass-dark rounded-2xl p-3"><p className="text-white/65">{t("Per acre")}</p><p className="font-bold text-sm mt-0.5"><AnimatedNumber value={Math.abs(acres > 0 ? base.net / acres : 0)} prefix={base.net < 0 ? "-₹" : "₹"} /></p></div>
          <div className="glass-dark rounded-2xl p-3"><p className="text-white/65">{t("Break-even price")}</p><p className="font-bold text-sm mt-0.5">{acres * yieldQtl > 0 ? <AnimatedNumber value={base.total / (acres * yieldQtl)} prefix="₹" suffix={`/${t("qtl")}`} /> : "—"}</p></div>
          <div className="glass-dark rounded-2xl p-3"><p className="text-white/65">{t("Return on cost")}</p><p className="font-bold text-sm mt-0.5"><AnimatedNumber value={Math.abs(roi)} prefix={roi < 0 ? "-" : ""} suffix="%" decimals={0} /></p></div>
        </div>
      </motion.div>

      {msp && (
        <Notice tone="good" icon={Landmark}>
          <span className="text-xs">{t("Government MSP for {{crop}} ({{season}}): ₹{{msp}}/qtl. At MSP your estimated profit would be", { crop: td(crop), season: msp.season, msp: msp.value.toLocaleString("en-IN") })}{" "}
          <b className={calc(msp.value).net >= 0 ? "text-emerald-700" : "text-rose-600"}>{calc(msp.value).net < 0 ? "-" : ""}₹{Math.abs(Math.round(calc(msp.value).net)).toLocaleString("en-IN")}</b>.
          {price < msp.value ? ` ${t("The price used above is below MSP.")} ` : " "}
          {t("MSP is paid only where the government actually procures that crop (mainly wheat and paddy; some pulses and oilseeds in some states).")}</span>
        </Notice>
      )}

      <Card>
        <Eyebrow className="mb-4">{t("If the price moves…")}</Eyebrow>
        <div className="space-y-2.5">
          {scenarios.map((s, i) => (
            <div key={s.d} className="flex items-center gap-2.5 text-xs">
              <span className={`w-10 text-right font-bold ${s.d === 0 ? "text-slate-900" : "text-slate-500"}`}>{s.d > 0 ? `+${s.d}` : s.d}%</span>
              <div className="flex-1 h-5 rounded-full bg-slate-100 overflow-hidden relative">
                <motion.div
                  className={`h-full rounded-full ${s.net >= 0 ? "bg-gradient-to-r from-emerald-500 to-lime-400" : "bg-rose-500"} ${s.d === 0 ? "" : "opacity-75"}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${(Math.abs(s.net) / maxAbs) * 100}%` }}
                  transition={{ duration: 0.7, delay: i * 0.07 }}
                />
              </div>
              <span className={`w-24 text-right font-bold ${s.net >= 0 ? "text-emerald-700" : "text-rose-600"}`}>{s.net < 0 ? "-" : ""}₹{Math.abs(Math.round(s.net)).toLocaleString("en-IN")}</span>
            </div>
          ))}
        </div>
        <p className="text-[11px] text-slate-400 mt-4">{t("Excludes your own labour, loan interest and any crop loss. This is a planning estimate, not a guarantee.")}</p>
      </Card>
    </div>
  );
}
