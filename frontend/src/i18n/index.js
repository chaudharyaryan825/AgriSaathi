import i18n from "i18next";
import { initReactI18next, useTranslation } from "react-i18next";
import en from "./locales/en.json";
import hi from "./locales/hi.json";
import { translateData } from "./data";

/**
 * Keys are either short ids ("nav.home") or the English text itself ("Mandi Prices").
 * A missing key returns the key, so English needs no dictionary of its own: only hi.json
 * has to list every phrase. Nested JSON is flattened to dotted keys.
 */
function flatten(obj, prefix = "", out = {}) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) flatten(v, key, out);
    else out[key] = v;
  }
  return out;
}

export const LANG_KEY = "agrisaathi_lang";

const saved = (() => { try { return localStorage.getItem(LANG_KEY); } catch { return null; } })();

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: flatten(en) },
    hi: { translation: flatten(hi) },
  },
  lng: saved === "hi" ? "hi" : "en",
  fallbackLng: "en",
  keySeparator: false,
  nsSeparator: false,
  interpolation: { escapeValue: false },
  returnNull: false,
  returnEmptyString: false,
});

function syncHtmlLang(lang) {
  if (typeof document !== "undefined") document.documentElement.lang = lang === "hi" ? "hi" : "en";
}
syncHtmlLang(i18n.language);
i18n.on("languageChanged", syncHtmlLang);

export function changeLanguage(lang) {
  const l = lang === "hi" ? "hi" : "en";
  i18n.changeLanguage(l);
  try { localStorage.setItem(LANG_KEY, l); } catch { /* private mode */ }
}

/** The language this device chose, or null if the user never picked one here. */
export function savedLanguage() {
  try { return localStorage.getItem(LANG_KEY); } catch { return null; }
}

/**
 * t(text, vars)  -> UI text (English text is the key)
 * td(text)       -> text that came from data/the server (crop names, reasons, labels): exact match first,
 *                   then sentence patterns, otherwise unchanged (e.g. market names)
 * hi             -> true when Hindi is active
 */
export function useT() {
  const { t, i18n: inst } = useTranslation();
  const hiOn = inst.language === "hi";
  const td = (text) => (hiOn ? translateData(text, t) : text);
  return { t, td, hi: hiOn, lang: inst.language };
}

/** Same as useT().td, for code outside React components. */
export function tdNow(text) {
  return i18n.language === "hi" ? translateData(text, i18n.t.bind(i18n)) : text;
}

export default i18n;
