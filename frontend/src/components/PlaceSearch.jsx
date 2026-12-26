import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, MapPin, Loader2 } from "lucide-react";
import { inputCls } from "./ui";
import { useT } from "../i18n";
import { findExtraPlaces } from "../data/extraPlaces";

const ascii = (s) => (s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const fold = (s) => (s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\bdistrict\b/g, "").replace(/[^a-z]/g, "");

/**
 * Type-ahead for any village, town or city in the chosen state (Open-Meteo geocoding, no key needed).
 * Each result carries the district Open-Meteo reports for it; we only auto-select that district when it
 * matches one in `districts`, otherwise the farmer is asked to pick it, so we never guess.
 */
const NO_DISTRICTS = [];

export default function PlaceSearch({ state, districts = NO_DISTRICTS, value, onPick, onTextChange, anyState = false, placeholder, className = "" }) {
  const { t, td } = useT();
  const [query, setQuery] = useState(value || "");
  const [results, setResults] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const timer = useRef(null);
  const seq = useRef(0);
  const districtsRef = useRef(districts);
  districtsRef.current = districts; // read inside the effect without making it re-run on every render

  useEffect(() => { setQuery(value || ""); }, [value]);

  useEffect(() => {
    clearTimeout(timer.current);
    if (!open || query.trim().length < 2) { setResults((r) => (r.length ? [] : r)); return; }
    timer.current = setTimeout(async () => {
      const mine = ++seq.current;
      const extra = findExtraPlaces(query, anyState ? null : state).map((p) => ({ ...p, reportedDistrict: p.district }));
      setBusy(true); setError(""); setResults(extra);
      try {
        const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
        url.search = new URLSearchParams({ name: query.trim(), count: "30", language: "en", format: "json", countryCode: "IN" });
        const res = await fetch(url);
        if (!res.ok) throw new Error(t("Place search is temporarily unavailable"));
        const data = await res.json();
        if (mine !== seq.current) return;
        const seen = new Set();
        const fromApi = (data.results || [])
          .filter((r) => anyState || fold(r.admin1) === fold(state))
          .map((r) => {
            const adminDistrict = r.admin2 || "";
            const match = districtsRef.current.find((d) => fold(d) === fold(adminDistrict)) || null;
            return {
              name: ascii(r.name), lat: r.latitude, lng: r.longitude, state: ascii(r.admin1),
              district: match, reportedDistrict: ascii(adminDistrict), tehsil: ascii(r.admin3),
            };
          })
          .filter((r) => !extra.some((p) => [p.name, ...(p.aliases || [])].includes(r.name) && p.state === r.state && fold(p.district) === fold(r.reportedDistrict)))
          .filter((r) => { const k = `${r.name}|${r.reportedDistrict}|${r.tehsil}`; if (seen.has(k)) return false; seen.add(k); return true; });
        const found = [...extra, ...fromApi];
        setResults(found);
        if (!found.length) setError(`No place named "${query.trim()}" found${anyState ? "" : ` in ${state}`}. Check the spelling or pick your district below.`);
      } catch (e) {
        if (mine === seq.current && !extra.length) setError(e.message || t("Place search failed"));
      } finally {
        if (mine === seq.current) setBusy(false);
      }
    }, 350);
    return () => clearTimeout(timer.current);
  }, [query, open, state, anyState]);

  return (
    <div className={`relative ${className}`}>
      <div className="relative">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); onTextChange?.(e.target.value); }}
          onFocus={() => setOpen(true)}
          placeholder={placeholder || t("Search your village, town or city")}
          className={`${inputCls} min-h-[48px] pl-9 pr-9`}
        />
        {busy && <Loader2 size={15} className="absolute right-3.5 top-1/2 -translate-y-1/2 animate-spin text-emerald-600" />}
      </div>
      <AnimatePresence>
        {open && (results.length > 0 || error) && (
          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="absolute z-30 mt-1.5 w-full max-h-64 overflow-auto rounded-2xl border border-slate-200 bg-paper shadow-lift">
            {error && <p className="px-3 py-2.5 text-xs text-amber-700">{error}</p>}
            {results.map((r, i) => (
              <button key={`${r.name}-${i}`} type="button"
                onClick={() => { setOpen(false); setQuery(r.name); onPick(r); }}
                className="w-full text-left px-3.5 py-2.5 hover:bg-emerald-50 border-b last:border-0 border-slate-100 flex items-start gap-2.5">
                <MapPin size={14} className="mt-0.5 text-emerald-600 shrink-0" />
                <span className="text-sm text-slate-800">
                  {r.name}
                  <span className="block text-[11px] text-slate-500">
                    {[r.tehsil, r.reportedDistrict && t("{{district}} district", { district: td(r.reportedDistrict) }), anyState && td(r.state)].filter(Boolean).join(" · ") || td(state)}
                  </span>
                </span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
