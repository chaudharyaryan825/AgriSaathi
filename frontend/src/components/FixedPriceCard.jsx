import { motion } from "framer-motion";
import { Factory, Landmark, ExternalLink } from "lucide-react";
import { FIXED_PRICES_VERIFIED_ON } from "../data/fixedPrices";
import { useT } from "../i18n";

const inr = (n) => `₹${Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

/**
 * Shown instead of mandi prices for crops sold to a fixed buyer at a government price
 * (sugarcane -> sugar mill at FRP / state SAP). `fixed` comes from fixedPriceFor().
 */
export default function FixedPriceCard({ crop, state, fixed }) {
  const { t, td } = useT();
  const { info, national, stateInfo } = fixed;

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
      <div className="relative overflow-hidden rounded-[1.75rem] p-5 sm:p-6 text-white bg-hero-green shadow-lift">
        <div className="pointer-events-none absolute -right-10 -top-10 w-52 h-52 rounded-full bg-lime-300/20 blur-2xl" />
        <p className="relative flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-lime-200">
          <Factory size={14} /> {t("Sold to sugar mills, not at a mandi")}
        </p>
        <p className="relative font-display text-4xl sm:text-5xl font-bold mt-2">
          {inr(fixed.value)}<span className="text-sm font-sans font-medium text-white/75"> /{t("qtl")}</span>
        </p>
        <p className="relative text-sm text-white/85 mt-1">
          {stateInfo
            ? t("{{state}} State Advised Price (SAP), general variety · season {{season}}", { state: td(state), season: info.season })
            : t("Fair and Remunerative Price (FRP), all India · season {{season}}", { season: info.season })}
        </p>
        <p className="relative text-xs text-white/70 mt-3 max-w-2xl">
          {t("{{crop}} has a price fixed by the government, the same at every mill, so there is no daily mandi rate to compare. You supply it to the mill you are registered with and it pays this price.", { crop: td(crop) })}
        </p>
      </div>

      {/* outside a SAP state the hero above already is the FRP, so the detail cards only show where a state price exists */}
      {stateInfo && (
      <div className="grid gap-3 sm:grid-cols-2">
        {(
          <div className="rounded-3xl bg-paper border border-slate-200/80 shadow-soft p-4 sm:p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-700">{t("{{state}} SAP", { state: td(state) })}</p>
            <ul className="mt-2 divide-y divide-slate-100">
              {stateInfo.rates.map((r) => (
                <li key={r.label} className="flex items-center justify-between py-2 text-sm">
                  <span className="text-slate-600">{t(r.label)}</span>
                  <span className="font-display text-lg font-bold text-slate-900">{inr(r.value)}<span className="text-xs font-sans font-medium text-slate-500">/{t("qtl")}</span></span>
                </li>
              ))}
            </ul>
            <p className="text-[11px] text-slate-500 mt-2">{t(stateInfo.note)}</p>
            <a href={stateInfo.source} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:underline mt-2">
              {t("Source")} <ExternalLink size={11} />
            </a>
          </div>
        )}
        <div className="rounded-3xl bg-paper border border-slate-200/80 shadow-soft p-4 sm:p-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-700 flex items-center gap-1.5"><Landmark size={13} /> {t("FRP · all India minimum")}</p>
          <p className="font-display text-3xl font-bold text-slate-900 mt-2">{inr(national.value)}<span className="text-xs font-sans font-medium text-slate-500">/{t("qtl")}</span></p>
          <p className="text-[11px] text-slate-500 mt-2">{t(national.note)}</p>
          <a href={national.source} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:underline mt-2">
            {t("Source")} <ExternalLink size={11} />
          </a>
        </div>
      </div>
      )}
      {!stateInfo && <p className="text-[11px] text-slate-500">{t(national.note)}</p>}
      <p className="text-[11px] text-slate-400">{t("Government prices checked on {{date}}. Payment timing and deductions depend on your mill.", { date: FIXED_PRICES_VERIFIED_ON })}</p>
    </motion.div>
  );
}
