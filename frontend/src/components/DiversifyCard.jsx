import { AnimatePresence, motion } from "framer-motion";
import { Milk, Egg, TreePine, Flower2, Fish, Sprout, Leaf, Tractor, Rabbit, ChevronDown, CalendarClock, Banknote, Hourglass } from "lucide-react";
import Card from "./Card";
import ProgressRing from "./ProgressRing";
import { Chip, IconBadge } from "./ui";
import { useT } from "../i18n";

const ICONS = { milk: Milk, egg: Egg, trees: TreePine, flower: Flower2, fish: Fish, sprout: Sprout, mushroom: Sprout, leaf: Leaf, tractor: Tractor, goat: Rabbit };
const FIT = {
  STRONG: { label: "Strong fit", tone: "forest", ring: "#238d5d", badge: "forest" },
  POSSIBLE: { label: "Possible", tone: "amber", ring: "#e0a02a", badge: "amber" },
  WEAK: { label: "Weak fit", tone: "neutral", ring: "#a8a08c", badge: "neutral" },
};
const inr = (n) => `₹${Math.round(n).toLocaleString("en-IN")}`;

/** One alternative-income option scored against the farmer's profile (expandable "why this fits"). */
export default function DiversifyCard({ opt, index, open, onToggle }) {
  const { t, td } = useT();
  const Icon = ICONS[opt.icon] || Milk;
  const fit = FIT[opt.fitLabel] || FIT.WEAK;
  return (
    <Card delay={index * 0.05} onClick={onToggle} className="flex items-start gap-3.5">
      <IconBadge icon={Icon} tone={opt.fitLabel === "STRONG" ? "lime" : opt.fitLabel === "POSSIBLE" ? "amber" : "clay"} size={50} />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-display text-lg font-bold text-slate-900 leading-snug">{td(opt.type)}</p>
            {opt.fitLabel && <Chip tone={fit.badge} className="mt-1">{t(fit.label)}</Chip>}
          </div>
          {opt.fitScore != null && <ProgressRing value={opt.fitScore} color={fit.ring} size={48} stroke={5} />}
        </div>
        <p className="text-base text-emerald-700 font-bold mt-2">
          {opt.estMonthlyIncomeMin != null && opt.estMonthlyIncomeMax != null
            ? `~${inr(opt.estMonthlyIncomeMin)}–${inr(opt.estMonthlyIncomeMax)}/${t("mo")}`
            : opt.estMonthlyIncome ? `~${inr(opt.estMonthlyIncome)}/${t("mo")}` : td(opt.estLongTerm)}
        </p>
        {opt.unitsLabel && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Chip tone="sage">{td(opt.unitsLabel)}</Chip>
            {opt.capitalRequired != null && <Chip tone="clay" icon={Banknote}>{t("invest ~{{amount}}", { amount: inr(opt.capitalRequired) })}</Chip>}
            {opt.paybackMonths ? <Chip tone="sky" icon={Hourglass}>{t("payback ~{{n}} mo", { n: opt.paybackMonths })}</Chip> : null}
          </div>
        )}
        {opt.startAdvice && <p className="text-[11px] font-semibold text-sky-700 mt-2 flex items-center gap-1"><CalendarClock size={12} /> {td(opt.startAdvice)}</p>}
        <AnimatePresence initial={false}>
          {open && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <p className="text-xs text-slate-600 mt-3 leading-relaxed">{td(opt.notes)}</p>
              {opt.reasons?.length > 0 && (
                <ul className="mt-2 space-y-1">
                  {opt.reasons.map((r) => <li key={r} className="text-[11px] text-slate-500 flex gap-1.5"><span className="text-emerald-500">✓</span>{td(r)}</li>)}
                </ul>
              )}
            </motion.div>
          )}
        </AnimatePresence>
        <p className="text-[10px] text-slate-400 mt-2 flex items-center gap-1 font-semibold uppercase tracking-wide"><motion.span animate={{ rotate: open ? 180 : 0 }}><ChevronDown size={12} /></motion.span>{open ? t("Hide details") : t("Why this fits")}</p>
      </div>
    </Card>
  );
}
