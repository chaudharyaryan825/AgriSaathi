import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search, Store, Info, Star, MapPin } from "lucide-react";
import Card from "./Card";
import { SkeletonCard } from "./Skeleton";
import AnimatedNumber from "./AnimatedNumber";
import { PillRow, inputCls } from "./ui";
import { getMarketBoard } from "../api/services/boardService";
import { mspFor } from "../data/msp";
import { useT } from "../i18n";

import { cropOfCommodity as cropOf } from "../lib/cropMatch";
const inr = (n) => `₹${Math.round(n).toLocaleString("en-IN")}`;

export default function MarketBoard({ location, myCrops, heading }) {
  const loc = location;
  const { t, td } = useT();
  const [board, setBoard] = useState(undefined); // undefined = loading, null = unavailable
  const [error, setError] = useState("");
  const [active, setActive] = useState(0);
  const [q, setQ] = useState("");
  const [onlyMine, setOnlyMine] = useState(false);

  useEffect(() => {
    if (!loc?.district) return;
    let on = true;
    setBoard(undefined); setError("");
    getMarketBoard(loc.district, loc.state, loc.lat, loc.lng)
      .then((b) => { if (on) { setBoard(b); setActive(0); } })
      .catch((e) => { if (on) { setBoard(null); setError(e?.message || "The market feed could not be reached."); } });
    return () => { on = false; };
  }, [loc?.district, loc?.state, loc?.lat, loc?.lng]);

  const market = board?.markets?.[active];
  const items = useMemo(() => {
    if (!market) return [];
    const mine = new Set(myCrops || []);
    return market.items
      .filter((i) => !q.trim() || i.commodity.toLowerCase().includes(q.trim().toLowerCase()) || td(i.commodity).includes(q.trim()))
      .filter((i) => !onlyMine || mine.has(cropOf(i.commodity)))
      .map((i) => ({ ...i, crop: cropOf(i.commodity), mine: mine.has(cropOf(i.commodity)) }))
      .sort((a, b) => Number(b.mine) - Number(a.mine));
  }, [market, q, onlyMine, myCrops]); // eslint-disable-line react-hooks/exhaustive-deps

  if (board === undefined) return <div className="space-y-3"><SkeletonCard /><SkeletonCard /></div>;

  if (board === null) {
    return (
      <Card>
        <p className="text-sm text-slate-600">{t(error || "The market board needs the live backend (it is not available in offline demo mode).")}</p>
      </Card>
    );
  }

  const total = board.markets.reduce((n, m) => n + m.items.length, 0);

  return (
    <div className="space-y-4">
      <Card tone={board.markets.length && !board.stale ? "green" : "accent"} className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-8 -top-8 w-40 h-40 rounded-full bg-lime-300/25 blur-2xl" />
        <p className="relative flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-700"><Store size={13} /> {heading || t("Market board")}</p>
        <p className="relative font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1.5">
          {board.markets.length
            ? <>{t("{{district}} district", { district: td(board.district) })} · <AnimatedNumber value={total} /> {board.stale ? t("prices (last saved {{date}})", { date: board.asOf }) : t("prices today")}</>
            : t("No prices reported for {{district}}", { district: td(board.requestedDistrict) })}
        </p>
        {board.note && <p className="relative text-xs text-slate-600 mt-2 flex gap-1.5"><Info size={13} className="shrink-0 mt-0.5" />{td(board.note)}</p>}
        {board.checked?.length > 0 && <p className="relative text-[11px] text-slate-400 mt-1.5">{t("Districts checked: {{list}}", { list: board.checked.join(", ") })}</p>}
        <p className="relative text-[11px] text-slate-400 mt-0.5">{td(board.source)}</p>
      </Card>

      {board.markets.length > 0 && (
        <>
          <PillRow items={board.markets.map((m) => m.name)} value={market?.name} onChange={(name) => setActive(board.markets.findIndex((m) => m.name === name))} />

          <div className="flex gap-2 items-center">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Filter commodities")} className={`${inputCls} pl-9`} />
            </div>
            <button onClick={() => setOnlyMine((v) => !v)}
              className={`shrink-0 px-4 min-h-[46px] rounded-xl text-xs font-bold border transition ${onlyMine ? "bg-amber-100 border-amber-300 text-amber-900" : "bg-paper border-slate-200 text-slate-600 hover:border-amber-300"}`}>
              <Star size={12} className="inline -mt-0.5 mr-1" />{t("My crops")}
            </button>
          </div>

          <p className="text-[11px] text-slate-400 flex items-center gap-1">
            <MapPin size={11} /> {market?.name}{market?.arrivalDate ? ` · ${t("Reported {{date}}", { date: market.arrivalDate })}` : ""} · {t("{{n}} commodities. Prices are ₹ per quintal.", { n: items.length })}
          </p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {items.map((i, idx) => {
              const msp = i.crop ? mspFor(i.crop) : null;
              const gap = msp ? i.modalPrice - msp.current.value : null;
              const span = Math.max(1, (i.maxPrice || 0) - (i.minPrice || 0));
              const pos = Math.min(100, Math.max(0, ((i.modalPrice - (i.minPrice || 0)) / span) * 100));
              return (
                <motion.div key={`${i.commodity}-${i.variety}-${idx}`} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: Math.min(idx, 10) * 0.03 }} whileHover={{ y: -3 }}
                  className={`rounded-3xl border p-4 bg-paper shadow-soft hover:shadow-lift transition-shadow ${i.mine ? "border-amber-300 bg-gradient-to-br from-amber-50/70 to-paper" : "border-slate-200/80"}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">{i.mine && <Star size={11} className="inline text-amber-500 mr-1 -mt-0.5 fill-amber-400" />}{td(i.commodity)}</p>
                      {i.variety && i.variety !== "Other" && <p className="text-[11px] text-slate-400 truncate">{i.variety}</p>}
                    </div>
                    <p className="font-display text-xl font-bold text-slate-900 shrink-0">{inr(i.modalPrice)}</p>
                  </div>
                  <div className="mt-3 relative h-1.5 rounded-full bg-slate-100">
                    <div className="absolute inset-y-0 left-0 right-0 rounded-full bg-gradient-to-r from-emerald-200 via-lime-300 to-amber-300 opacity-70" />
                    <motion.span className="absolute -top-1 w-3.5 h-3.5 rounded-full bg-forest-800 border-2 border-white shadow" initial={{ left: "0%" }} whileInView={{ left: `calc(${pos}% - 7px)` }} viewport={{ once: true }} transition={{ duration: 0.8 }} />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1.5 flex justify-between"><span>{inr(i.minPrice)}</span><span>{t("Range")}</span><span>{inr(i.maxPrice)}</span></p>
                  {msp && (
                    <p className={`text-[11px] font-semibold mt-2 ${gap >= 0 ? "text-emerald-700" : "text-amber-700"}`}>
                      {t(gap >= 0 ? "{{gap}} above MSP ({{msp}}, {{season}})" : "{{gap}} below MSP ({{msp}}, {{season}})", { gap: inr(Math.abs(gap)), msp: inr(msp.current.value), season: msp.current.season })}
                    </p>
                  )}
                </motion.div>
              );
            })}
            {items.length === 0 && <p className="text-sm text-slate-500 col-span-full">{t("Nothing matches that filter.")}</p>}
          </div>
        </>
      )}
    </div>
  );
}
