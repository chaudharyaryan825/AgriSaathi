import { useMemo } from "react";
import { motion } from "framer-motion";
import { Trophy } from "lucide-react";
import Card from "./Card";
import AnimatedNumber from "./AnimatedNumber";
import useNearestQuotes from "../lib/useNearestQuotes";
import useCropReference from "../lib/useCropReference";
import { useT } from "../i18n";

const inr = (n) => `${n < 0 ? "-" : ""}₹${Math.abs(Math.round(n)).toLocaleString("en-IN")}`;

/**
 * Ranks your recommended crops by estimated profit at TODAY'S nearest mandi price:
 *   net = acres x reference yield x live price - acres x reference cost.
 * Only crops with a live AGMARKNET quote are ranked; the rest are listed separately, never guessed.
 */
export default function CropLeaderboard({ crops, location, acres, onPick, selected }) {
  const { t, td } = useT();
  const quotes = useNearestQuotes(crops, location);
  const reference = useCropReference();

  const { ranked, unquoted, loading } = useMemo(() => {
    const rows = [];
    const none = [];
    let pending = 0;
    crops.forEach((name) => {
      const q = quotes[name];
      const ref = reference.find((c) => c.name === name);
      if (q === undefined) { pending += 1; return; }
      const live = q && String(q.source || "").startsWith("AGMARKNET");
      if (!live || !ref) { none.push({ name, why: !ref ? "no reference yield/cost" : "no live mandi quote today" }); return; }
      const revenue = acres * ref.baseYieldQtlPerAcre * q.priceQtl;
      const cost = acres * ref.costPerAcre;
      rows.push({ name, emoji: ref.emoji, quote: q, revenue, cost, net: revenue - cost });
    });
    rows.sort((a, b) => b.net - a.net);
    return { ranked: rows, unquoted: none, loading: pending > 0 };
  }, [crops, quotes, acres, reference]);

  const maxAbs = Math.max(1, ...ranked.map((r) => Math.abs(r.net)));

  return (
    <Card>
      <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-700">
        <Trophy size={13} /> {t("Your crops at today's mandi prices")}
      </p>
      <p className="text-[11px] text-slate-400 mt-1 mb-4">
        {t("For {{acres}} acre(s): reference yield and cost per acre x the nearest market's quote. Tap a crop to open it in the simulator below.", { acres })}
      </p>

      <div className="space-y-2.5">
        {ranked.map((r, i) => (
          <motion.button
            key={r.name}
            type="button"
            layout
            initial={{ opacity: 0, x: -14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => onPick(r.name)}
            className={`w-full text-left rounded-2xl p-3 border transition ${selected === r.name ? "border-emerald-400 bg-emerald-50/70 shadow-soft" : "border-slate-100 bg-slate-50/50 hover:bg-paper hover:border-slate-200"}`}
          >
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="font-bold text-slate-800 flex items-center gap-2">
                <span className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center ${i === 0 ? "bg-lime-300 text-forest-950" : "bg-slate-200 text-slate-600"}`}>{i === 0 ? "🏆" : i + 1}</span>
                {r.emoji} {td(r.name)}
              </span>
              <span className={`font-bold ${r.net >= 0 ? "text-emerald-700" : "text-rose-600"}`}>
                <AnimatedNumber value={Math.abs(r.net)} prefix={r.net < 0 ? "-₹" : "₹"} duration={0.8} />
              </span>
            </div>
            <div className="mt-2 h-2 rounded-full bg-slate-100 overflow-hidden">
              <motion.div className={`h-full rounded-full ${r.net >= 0 ? "bg-gradient-to-r from-emerald-500 to-lime-400" : "bg-rose-500"}`} initial={{ width: 0 }} animate={{ width: `${(Math.abs(r.net) / maxAbs) * 100}%` }} transition={{ duration: 0.9, delay: 0.1 + i * 0.05 }} />
            </div>
            <p className="text-[10px] text-slate-400 mt-1.5">
              {t("₹{{price}}/qtl at {{mandi}}", { price: Number(r.quote.priceQtl).toLocaleString("en-IN"), mandi: r.quote.mandiName })}
              {r.quote.distanceKm != null ? ` (~${r.quote.distanceKm} ${t("km")})` : ` (${r.quote.district})`} · {t("cost {{amount}}", { amount: inr(r.cost) })}
            </p>
          </motion.button>
        ))}
        {loading && <div className="shimmer h-14 rounded-2xl" />}
      </div>

      {!loading && ranked.length === 0 && <p className="text-sm text-slate-500">{t("No live quotes were found for your recommended crops today, so nothing can be ranked.")}</p>}
      {unquoted.length > 0 && !loading && (
        <p className="text-[11px] text-slate-400 mt-3">{t("Not ranked: {{list}}.", { list: unquoted.map((u) => `${td(u.name)} (${t(u.why)})`).join(", ") })}</p>
      )}
    </Card>
  );
}
