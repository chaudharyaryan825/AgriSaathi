// Browser speech: recognition (mic -> text) and synthesis (text -> voice), with the known browser quirks handled.
//
// Recognition uses the Web Speech API (Chrome, Edge, Samsung Internet, Safari 14.1+). It needs:
//   - a secure page: https://, or http://localhost. On http://192.168.x.x (phone testing over Wi-Fi) the mic is BLOCKED.
//   - internet (Chrome sends the audio to Google's speech service).
// Firefox has no recognition; the UI hides the mic there.

const SR = typeof window !== "undefined" ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

export const canRecognise = Boolean(SR);
export const isSecure = typeof window === "undefined" || window.isSecureContext;

export const MIC_ERRORS = {
  "not-allowed": "Microphone access is blocked. Allow the microphone for this site in your browser settings and try again.",
  "service-not-allowed": "Microphone access is blocked. Allow the microphone for this site in your browser settings and try again.",
  "no-speech": "I did not hear anything. Tap the mic and speak again.",
  "audio-capture": "No microphone was found on this device.",
  network: "Voice recognition needs an internet connection.",
  "language-not-supported": "This browser cannot recognise speech in this language. Type your question instead.",
  insecure: "The microphone only works on a secure (https) page. Open the app over https, or type instead.",
  generic: "Voice input failed. You can type your question instead.",
};

/**
 * Starts one recognition session. Returns a controller { stop(), abort() }.
 * onText(text, isFinal) is called with the whole transcript so far (not just the newest piece), which avoids the
 * duplicated words Chrome on Android produces when results are appended piece by piece.
 * onEnd(finalText) always fires exactly once. onError(code) fires before onEnd on failure.
 */
export function listen({ lang, onText, onEnd, onError }) {
  let ended = false;
  let finalText = "";
  const finish = () => { if (!ended) { ended = true; onEnd?.(finalText.trim()); } };

  if (!SR) { onError?.("generic"); finish(); return { stop() {}, abort() {} }; }
  if (!isSecure) { onError?.("insecure"); finish(); return { stop() {}, abort() {} }; }

  const rec = new SR();
  rec.lang = lang;
  rec.interimResults = true;
  rec.continuous = false;
  rec.maxAlternatives = 1;

  rec.onresult = (e) => {
    let fin = "";
    let interim = "";
    for (let i = 0; i < e.results.length; i++) {
      const r = e.results[i];
      if (r.isFinal) fin += r[0].transcript; else interim += r[0].transcript;
    }
    finalText = fin;
    onText?.((fin + " " + interim).replace(/\s+/g, " ").trim(), !interim);
  };
  rec.onerror = (e) => { if (e.error !== "aborted") onError?.(MIC_ERRORS[e.error] ? e.error : "generic"); };
  rec.onend = finish;

  try {
    rec.start();
  } catch {
    onError?.("generic");
    finish();
  }
  return { stop: () => { try { rec.stop(); } catch { finish(); } }, abort: () => { try { rec.abort(); } catch { finish(); } } };
}

// ---------------------------------------------------------------- speaking

let voicesCache = [];
function loadVoices() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
  const v = window.speechSynthesis.getVoices();
  if (v.length) voicesCache = v;
  return voicesCache;
}
// Chrome fills the voice list asynchronously: the first getVoices() call usually returns [].
if (typeof window !== "undefined" && "speechSynthesis" in window) {
  loadVoices();
  window.speechSynthesis.addEventListener?.("voiceschanged", loadVoices);
}

export const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;

/** True when the device has a Hindi voice. Without one, Hindi text is read badly (or not at all) by an English voice. */
export function hasHindiVoice() {
  return loadVoices().some((v) => (v.lang || "").toLowerCase().replace("_", "-").startsWith("hi"));
}

function pickVoice(lang) {
  const voices = loadVoices();
  const want = lang.toLowerCase();
  const base = want.slice(0, 2);
  const norm = (v) => (v.lang || "").toLowerCase().replace("_", "-");
  return (
    voices.find((v) => norm(v) === want && /google/i.test(v.name)) ||
    voices.find((v) => norm(v) === want) ||
    voices.find((v) => norm(v).startsWith(base)) ||
    null
  );
}

/** Text for the ear: no emoji or arrows, ₹ read as rupees, "qtl" and "km" spelled out. */
function forSpeech(text, hi) {
  return String(text || "")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]/gu, "").replace(/\uFE0F/g, "")
    .replace(/[→←↑↓]/g, "")
    .replace(/₹\s?([\d,]+)/g, hi ? "$1 रुपये" : "$1 rupees")
    .replace(/\bqtl\b/gi, hi ? "क्विंटल" : "quintal")
    .replace(/(\d)\s?km\b/gi, hi ? "$1 किलोमीटर" : "$1 kilometres")
    .replace(/°C?/g, hi ? " डिग्री" : " degrees")
    .replace(/\s+/g, " ")
    .trim();
}

/** Chrome stops speaking after ~15 seconds of one utterance, so long answers are spoken sentence by sentence. */
function chunks(text) {
  const parts = text.match(/[^.!?।]+[.!?।]?/g) || [text];
  const out = [];
  for (const p of parts) {
    const s = p.trim();
    if (!s) continue;
    if (out.length && (out[out.length - 1] + " " + s).length < 160) out[out.length - 1] += " " + s;
    else out.push(s);
  }
  return out;
}

let keepAlive = null; // references stop Chrome from garbage-collecting utterances (which silently drops onend)

/**
 * Speaks text in Hindi or English. Returns false when it could not (no speech support, or Hindi asked for but the
 * device has no Hindi voice), so the UI can tell the user instead of staying silent.
 */
export function speak(text, { hi = false, onDone } = {}) {
  if (!canSpeak) return false;
  const synth = window.speechSynthesis;
  stopSpeaking();
  const lang = hi ? "hi-IN" : "en-IN";
  const voice = pickVoice(lang);
  // voices not loaded yet -> let the browser choose by lang; loaded but none Hindi -> report it
  if (hi && !voice && loadVoices().length) return false;
  const pieces = chunks(forSpeech(text, hi));
  keepAlive = pieces.map((piece, i) => {
    const u = new SpeechSynthesisUtterance(piece);
    u.lang = lang;
    if (voice) u.voice = voice;
    u.rate = hi ? 0.95 : 1;
    if (i === pieces.length - 1) u.onend = () => { keepAlive = null; onDone?.(); };
    return u;
  });
  // cancel() followed immediately by speak() is dropped by Chrome; give it a tick.
  setTimeout(() => { keepAlive?.forEach((u) => synth.speak(u)); if (synth.paused) synth.resume(); }, 60);
  return true;
}

export function stopSpeaking() {
  if (!canSpeak) return;
  keepAlive = null;
  window.speechSynthesis.cancel();
}
