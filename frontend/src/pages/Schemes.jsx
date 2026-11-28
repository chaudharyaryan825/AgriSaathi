import { useMemo, useState } from "react";
import { useT } from "../i18n";
import { motion, AnimatePresence } from "framer-motion";
import { Wallet, ShieldCheck, CreditCard, FlaskConical, Globe, ChevronDown, ExternalLink, CalendarClock, Search, X, ClipboardCheck, ListChecks } from "lucide-react";
import Card from "../components/Card";
import PageHeader from "../components/PageHeader";
import { IconBadge, Chip, Notice, PillRow, inputCls } from "../components/ui";
import { Stagger, StaggerItem } from "../components/Reveal";
import LeafSprig from "../components/art/LeafSprig";
import { SCHEMES, SCHEMES_VERIFIED_ON, seasonHint } from "../data/schemes";

const ICONS = { wallet: Wallet, shield: ShieldCheck, card: CreditCard, flask: FlaskConical, globe: Globe };
const TONES = { wallet: "lime", shield: "forest", card: "clay", flask: "sky", globe: "amber" };

export default function Schemes() {
  const { t, hi } = useT();
  const [open, setOpen] = useState("pmkisan");
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("All");
  const season = seasonHint();

  const tags = useMemo(() => ["All", ...new Set(SCHEMES.map((s) => s.tag))], []);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SCHEMES.filter((s) => (tag === "All" || s.tag === tag) && (!q || [s.name, s.nameHi, s.headline, s.headlineHi, s.tag, t(s.tag), ...s.points, ...(s.pointsHi || [])].some((x) => String(x || "").toLowerCase().includes(q))));
  }, [query, tag, t]);

  return (
    <div className="space-y-6 sm:space-y-7">
      <PageHeader
        eyebrow={t("Support & schemes")}
        title={t("Government schemes")}
        subtitle={`${t("The main central schemes for farmers, in plain language.")} ${t("Last checked {{date}}.", { date: new Date(SCHEMES_VERIFIED_ON).toLocaleDateString(hi ? "hi-IN" : "en-IN", { day: "numeric", month: "short", year: "numeric" }) })}`}
      />

      {season && (
        <Notice tone="warn" icon={CalendarClock}>
          <span className="text-sm text-amber-950">
            {t(season === "rabi"
              ? "Rabi crop insurance (PMFBY) enrolment is open now in most states. Check your state's last date; it is commonly around 31 December."
              : "Kharif crop insurance (PMFBY) enrolment runs around sowing time, commonly until 31 July. Check your state's last date.")}
          </span>
        </Notice>
      )}

      <Card className="space-y-4">
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("Search schemes (e.g. insurance, loan, soil)")} className={`${inputCls} min-h-[50px] pl-10 pr-10`} />
          {query && <button onClick={() => setQuery("")} aria-label={t("Clear search")} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"><X size={15} /></button>}
        </div>
        <PillRow items={tags} value={tag} onChange={setTag} format={t} />
      </Card>

      {shown.length === 0 ? (
        <Card className="text-center py-10">
          <div className="flex justify-center mb-2"><LeafSprig size={72} /></div>
          <p className="font-display text-lg font-bold text-slate-900">{t("No scheme matches your search")}</p>
          <p className="text-sm text-slate-500 mt-1">{t("Try another word or choose “All”.")}</p>
        </Card>
      ) : (
        <Stagger key={`${tag}-${query}`} className="space-y-3">
          {shown.map((s) => {
            const isOpen = open === s.id;
            return (
              <StaggerItem key={s.id}>
                <Card onClick={() => setOpen(isOpen ? null : s.id)} className={isOpen ? "!border-emerald-300 ring-4 ring-emerald-500/10" : ""}>
                  <div className="flex items-start gap-3.5">
                    <IconBadge icon={ICONS[s.icon] || Wallet} tone={TONES[s.icon] || "forest"} size={52} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-display text-lg sm:text-xl font-bold text-slate-900">{hi ? s.nameHi : s.name}</p>
                        <Chip tone="lime" className="shrink-0">{t(s.tag)}</Chip>
                      </div>
                      <p className="text-sm text-slate-600 mt-1 leading-relaxed">{hi ? s.headlineHi : s.headline}</p>
                    </div>
                    <motion.span animate={{ rotate: isOpen ? 180 : 0 }} className="text-slate-400 mt-1"><ChevronDown size={20} /></motion.span>
                  </div>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                        <div className="mt-4 grid sm:grid-cols-2 gap-3">
                          <div className="rounded-2xl bg-slate-50 border border-slate-100 p-4">
                            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500 flex items-center gap-1.5"><ListChecks size={13} /> {t("Eligibility & details")}</p>
                            <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
                              {(hi && s.pointsHi ? s.pointsHi : s.points).map((p) => <li key={p} className="flex gap-2"><span className="text-emerald-500 mt-0.5">✓</span><span>{p}</span></li>)}
                            </ul>
                          </div>
                          <div className="rounded-2xl bg-emerald-50/70 border border-emerald-100 p-4">
                            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-800 flex items-center gap-1.5"><ClipboardCheck size={13} /> {t("How to apply")}</p>
                            <p className="text-sm text-slate-700 mt-2 leading-relaxed">{hi && s.howHi ? s.howHi : s.how}</p>
                            {s.link && (
                              <a href={s.link} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="inline-flex items-center gap-1.5 mt-3 text-sm font-semibold text-emerald-800 hover:underline">
                                {t("Official website")} <ExternalLink size={13} />
                              </a>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Card>
              </StaggerItem>
            );
          })}
        </Stagger>
      )}

      <p className="text-[11px] text-slate-400">
        {t("Rules and limits change. Always confirm with the official website, your bank or the agriculture office before acting. AgriSaathi is not a government service.")}
      </p>
    </div>
  );
}
