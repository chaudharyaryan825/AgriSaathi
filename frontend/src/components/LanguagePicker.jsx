import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { changeLanguage } from "../i18n";
import { useContext } from "react";
import { UserContextRaw } from "../context/UserContext";
import { Languages } from "lucide-react";

const LANGS = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिंदी" },
];

/** variant: "row" (segmented control), "compact" (single toggle on dark/gradient bars), "dark" (segmented, for the dark sidebar). */
export default function LanguagePicker({ variant = "row" }) {
  const { i18n } = useTranslation();
  // Inside the app, also save the choice to the farmer's profile; on the login page there is no profile yet.
  const ctx = useContext(UserContextRaw);
  const pick = (code) => (ctx?.setLanguage ? ctx.setLanguage(code) : changeLanguage(code));

  if (variant === "compact") {
    return (
      <button
        onClick={() => pick(i18n.language === "en" ? "hi" : "en")}
        className="flex items-center gap-1.5 rounded-full glass-dark hover:bg-white/15 active:scale-95 transition-all px-3 py-1.5 text-sm font-semibold text-white touch-manipulation"
      >
        <Languages size={15} />
        {i18n.language === "en" ? "हिंदी" : "EN"}
      </button>
    );
  }

  const dark = variant === "dark";
  return (
    <div className={`flex gap-1 rounded-2xl p-1 ${dark ? "bg-white/8 border border-white/10" : "bg-slate-100 border border-slate-200/70"}`} role="radiogroup" aria-label={i18n.language === "hi" ? "भाषा" : "Language"}>
      {LANGS.map((l) => {
        const active = i18n.language === l.code;
        return (
          <button
            key={l.code}
            role="radio"
            aria-checked={active}
            onClick={() => pick(l.code)}
            className={`relative flex-1 min-h-[40px] px-4 rounded-xl text-sm font-semibold transition-colors touch-manipulation ${
              active ? (dark ? "text-forest-950" : "text-emerald-800") : dark ? "text-white/70 hover:text-white" : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {active && <motion.span layoutId={`lang-pill-${variant}`} className={`absolute inset-0 rounded-xl ${dark ? "bg-lime-300" : "bg-paper shadow-soft"}`} transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
            <span className="relative">{l.label}</span>
          </button>
        );
      })}
    </div>
  );
}
