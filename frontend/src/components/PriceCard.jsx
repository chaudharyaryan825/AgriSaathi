import { motion } from "framer-motion";
import { MapPin, Navigation, Trophy, TrendingUp, TrendingDown } from "lucide-react";
import AnimatedNumber from "./AnimatedNumber";
import { Chip } from "./ui";
import { mspFor } from "../data/msp";
import { useT } from "../i18n";

/** One market's price for the chosen crop: badges, distance, price, net-of-transport bar and MSP comparison. */
export default function PriceCard({ p, index, isNearest, isBest, inArea, areaLabel, crop, maxNet }) {
  const { t, td } = useT();
  const msp = mspFor(crop);
  const gap = msp ? p.priceQtl - msp.current.value : null;
  return (
    <div className="rounded-3xl border border-slate-200/80 bg-paper shadow-soft overflow-hidden hover:shadow-lift transition-shadow">
      <div className="p-4 sm:p-5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <p className="font-display text-lg font-bold text-slate-900">{p.mandiName}</p>
            {inArea && <Chip tone="violet" icon={MapPin}>{areaLabel}</Chip>}
            {isNearest && <Chip tone="sky" icon={Navigation}>{t("Nearest")}</Chip>}
            {isBest && <Chip tone="lime" icon={Trophy}>{t("Best net")}</Chip>}
          </div>
          <p className="text-xs text-slate-500 flex items-center gap-1 mt-1"><MapPin size={11} /> {[p.distanceKm != null ? t("about {{km}} km away", { km: p.distanceKm }) : null, p.district ? td(p.district) : null].filter(Boolean).join(" · ")}</p>
          {p.arrivalDate && <p className="text-[11px] text-slate-400 mt-0.5">{t("Reported {{date}}", { date: p.arrivalDate })}</p>}
        </div>
        <div className="text-right shrink-0">
          <p className="font-display text-2xl font-bold text-slate-900">₹<AnimatedNumber value={p.priceQtl} duration={0.7} /><span className="text-xs font-sans font-medium text-slate-500">/{t("qtl")}</span></p>
          <p className="text-[11px] font-semibold text-emerald-700">{t("net ₹{{price}}", { price: Math.round(p.net).toLocaleString("en-IN") })}</p>
          {p.changePct != null && p.changePct !== 0 && (
            <p className={`text-xs font-semibold flex items-center justify-end gap-0.5 ${p.changePct > 0 ? "text-emerald-600" : "text-rose-500"}`}>
              {p.changePct > 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />} {Math.abs(p.changePct)}%
            </p>
          )}
        </div>
      </div>
      <div className="h-1.5 bg-slate-100">
        <motion.div className="h-full bg-gradient-to-r from-emerald-400 via-lime-400 to-lime-300" initial={{ width: 0 }} whileInView={{ width: `${Math.max(2, (p.net / maxNet) * 100)}%` }} viewport={{ once: true }} transition={{ duration: 0.9, delay: 0.1 + index * 0.05 }} />
      </div>
      {msp && (
        <p className={`px-5 py-2 text-[11px] font-semibold border-t border-slate-100 ${gap >= 0 ? "text-emerald-800 bg-emerald-50/60" : "text-amber-900 bg-amber-50"}`}>
          {t(gap >= 0 ? "₹{{gap}} above the government MSP of ₹{{msp}} ({{season}})" : "₹{{gap}} below the government MSP of ₹{{msp}} ({{season}})", { gap: Math.round(Math.abs(gap)).toLocaleString("en-IN"), msp: msp.current.value.toLocaleString("en-IN"), season: msp.current.season })}
        </p>
      )}
      {(p.minPriceQtl != null || p.source) && (
        <p className="px-5 py-1.5 text-[10px] text-slate-400 bg-slate-50 flex justify-between gap-2">
          <span>{p.minPriceQtl != null && p.maxPriceQtl != null ? t("Min ₹{{min}} · Max ₹{{max}}", { min: p.minPriceQtl, max: p.maxPriceQtl }) : ""}</span>
          <span className="truncate">{td(p.source)}</span>
        </p>
      )}
    </div>
  );
}
