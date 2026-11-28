import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useT } from "../i18n";
import { AnimatePresence, motion } from "framer-motion";
import { Mic, X, Send, Volume2, VolumeX, Loader2, ArrowRight, Sprout, Sparkles } from "lucide-react";
import { answer, SUGGESTIONS, detectCrop } from "../lib/assistant";
import { canRecognise, canSpeak, isSecure, listen, speak, stopSpeaking, MIC_ERRORS } from "../lib/speech";

export default function VoiceAssistant({ open, onClose, user, weather }) {
  const { t, hi: hiUi } = useT();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [busy, setBusy] = useState(false);
  const [talk, setTalk] = useState(true);
  const [micNote, setMicNote] = useState("");
  const [voiceNote, setVoiceNote] = useState("");
  const recRef = useRef(null);
  const endRef = useRef(null);
  const lastCrop = useRef(null);

  const greeting = t("Namaste! Ask me by voice or text about mandi prices, MSP, weather, crops and government schemes.");

  // The greeting is rendered from the current language (not stored as text), so switching language updates it.
  useEffect(() => { if (open && messages.length === 0) setMessages([{ role: "bot", greeting: true }]); }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, busy]);
  useEffect(() => { if (!open) { recRef.current?.abort?.(); stopSpeaking(); setListening(false); } }, [open]);

  const ask = useCallback(async (text) => {
    const q = text.trim();
    if (!q || busy) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text: q }]);
    setBusy(true);
    const crop = detectCrop(q);
    if (crop) lastCrop.current = crop;
    let res;
    try {
      res = await answer(q, { user, weather, lastCrop: lastCrop.current, uiHindi: hiUi });
    } catch {
      res = { text: t("Sorry, I could not fetch that just now. Please try again in a moment."), hi: hiUi };
    }
    setBusy(false);
    setMessages((m) => [...m, { role: "bot", text: res.text, action: res.action }]);
    if (talk) {
      const spoken = speak(res.text, { hi: res.hi });
      if (!spoken && res.hi) setVoiceNote(t("This device has no Hindi voice, so answers are shown as text only. On Android: Settings > Text-to-speech > Google > install Hindi."));
    }
  }, [busy, user, weather, talk, hiUi, t]);

  // The recogniser calls back after the component may have re-rendered: always use the latest ask().
  const askRef = useRef(ask);
  useEffect(() => { askRef.current = ask; }, [ask]);

  const toggleMic = () => {
    if (listening) { recRef.current?.stop(); return; }
    setMicNote("");
    stopSpeaking();
    setListening(true);
    recRef.current = listen({
      lang: hiUi ? "hi-IN" : "en-IN",
      onText: (text) => setInput(text),
      onError: (code) => setMicNote(t(MIC_ERRORS[code] || MIC_ERRORS.generic)),
      onEnd: (finalText) => { setListening(false); if (finalText) askRef.current(finalText); },
    });
  };

  const chips = hiUi ? SUGGESTIONS.hi : SUGGESTIONS.en;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 z-50 bg-forest-950/50 backdrop-blur-[3px]" />
          <motion.div
            initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 30, stiffness: 280 }}
            className="fixed z-50 bottom-0 inset-x-0 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[440px] h-[80vh] sm:h-[640px] bg-slate-50 rounded-t-[2rem] sm:rounded-[2rem] shadow-2xl flex flex-col overflow-hidden border border-slate-200/70"
          >
            <div className="relative bg-hero-green text-white px-5 pt-4 pb-5 overflow-hidden">
              <div className="pointer-events-none absolute -right-10 -top-10 w-40 h-40 rounded-full bg-lime-300/20 blur-2xl" />
              <div className="relative flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-lime-300 to-lime-500 text-forest-950 flex items-center justify-center"><Sprout size={19} /></div>
                  <div>
                    <p className="font-display font-bold text-lg leading-tight">{t("Ask AgriSaathi")}</p>
                    <p className="text-[11px] text-white/70">{t("Ask in Hindi or English")}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {canSpeak && <button onClick={() => { setTalk((v) => !v); stopSpeaking(); }} aria-label={talk ? t("Turn off spoken answers") : t("Turn on spoken answers")} title={talk ? t("Turn off spoken answers") : t("Turn on spoken answers")} className="p-2.5 rounded-xl hover:bg-white/15 transition">{talk ? <Volume2 size={18} /> : <VolumeX size={18} />}</button>}
                  <button onClick={onClose} aria-label={t("Close")} className="p-2.5 rounded-xl hover:bg-white/15 transition"><X size={19} /></button>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-mesh">
              {messages.map((m, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[86%] rounded-3xl px-4 py-3 text-sm leading-relaxed shadow-soft ${m.role === "user" ? "bg-gradient-to-br from-emerald-600 to-emerald-700 text-white rounded-br-lg" : "bg-paper border border-slate-200/80 text-slate-800 rounded-bl-lg"}`}>
                    <p className="whitespace-pre-line">{m.greeting ? greeting : m.text}</p>
                    {m.action && (
                      <button onClick={() => { onClose(); navigate(m.action.to); }} className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline">
                        {m.action.label} <ArrowRight size={12} />
                      </button>
                    )}
                  </div>
                </motion.div>
              ))}
              {busy && <div className="flex items-center gap-2 text-xs text-slate-500"><Loader2 size={14} className="animate-spin" /> {t("Looking that up…")}</div>}
              {messages.length <= 1 && (
                <div className="pt-1">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400 mb-2 flex items-center gap-1"><Sparkles size={11} /> {t("Try asking")}</p>
                  <div className="flex flex-wrap gap-2">
                    {chips.map((c) => <button key={c} onClick={() => ask(c)} className="text-xs px-3.5 py-2 rounded-full border border-emerald-200 bg-paper text-emerald-900 font-medium hover:bg-emerald-50 hover:border-emerald-300 active:scale-95 transition">{c}</button>)}
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>

            <div className="border-t border-slate-200 bg-paper p-3.5 pb-[max(0.9rem,env(safe-area-inset-bottom))]">
              {!canRecognise && <p className="text-[11px] text-amber-700 mb-2">{t("Voice input is not supported in this browser. Use Chrome or Edge for the microphone, or type below.")}</p>}
              {canRecognise && !isSecure && <p className="text-[11px] text-amber-700 mb-2">{t(MIC_ERRORS.insecure)}</p>}
              {micNote && <p className="text-[11px] text-amber-700 mb-2">{micNote}</p>}
              {voiceNote && <p className="text-[11px] text-sky-800 mb-2">{voiceNote}</p>}
              {listening && (
                <div className="flex items-center gap-2 mb-2.5 text-xs font-semibold text-emerald-700">
                  <span className="flex items-end gap-0.5 h-4">{[0, 1, 2, 3, 4].map((n) => <i key={n} className="w-1 h-full rounded-full bg-emerald-500 origin-bottom" style={{ animation: `wave 0.9s ease-in-out ${n * 0.12}s infinite` }} />)}</span>
                  {t("Listening… speak now")}
                </div>
              )}
              <form onSubmit={(e) => { e.preventDefault(); ask(input); }} className="flex items-center gap-2">
                {canRecognise && isSecure && (
                  <motion.button whileTap={{ scale: 0.9 }} type="button" onClick={toggleMic} aria-label={listening ? t("Stop listening") : t("Speak")} className={`shrink-0 w-12 h-12 rounded-full flex items-center justify-center text-white transition ${listening ? "bg-rose-500 animate-pulse-ring" : "bg-gradient-to-br from-emerald-500 to-emerald-700 shadow-[0_8px_20px_-8px_rgb(23_92_60/0.8)]"}`}>
                    <Mic size={19} />
                  </motion.button>
                )}
                <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={t("Type or tap the mic")} className="min-w-0 flex-1 rounded-full border border-slate-200 bg-slate-50 px-5 py-3 text-sm focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15 transition" />
                <button disabled={!input.trim() || busy} aria-label={t("Send")} className="shrink-0 w-12 h-12 rounded-full bg-forest-800 text-white flex items-center justify-center disabled:opacity-40 hover:bg-forest-700 transition"><Send size={17} /></button>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
