import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { BadgeCheck, Search, Timer, Gauge, ShieldCheck, Sprout, CloudSun, X } from "lucide-react";
import Card from "../components/Card";
import PageHeader from "../components/PageHeader";
import { SkeletonCard } from "../components/Skeleton";
import { Chip, Notice, PillRow, IconBadge, inputCls } from "../components/ui";
import { Stagger, StaggerItem } from "../components/Reveal";
import LeafSprig from "../components/art/LeafSprig";
import { getCropRecommendations } from "../api/services/cropService";
import { useUser } from "../context/UserContext";
import { useT } from "../i18n";

export default function SeedAdvisor() {
  const { user } = useUser();
  const { t, td } = useT();
  const [params] = useSearchParams();
  const [crops, setCrops] = useState(null);
  const [cropName, setCropName] = useState(params.get("crop") || "");
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    let active = true;
    setError("");
    getCropRecommendations(user)
      .then((list) => {
        if (!active) return;
        const safe = Array.isArray(list) ? list : [];
        setCrops(safe);
        setCropName((prev) => prev || safe[0]?.name || "");
      })
      .catch((e) => { if (active) { setCrops(null); setError(e?.message || t("Seed suggestions could not be loaded.")); } });
    return () => { active = false; };
  }, [user]);

  const active = crops?.find((c) => c.name === cropName);
  const varieties = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (active?.varieties || []).filter((v) => !q || [v.name, v.climate, v.resistance, v.duration].some((x) => String(x || "").toLowerCase().includes(q)));
  }, [active, query]);

  return (
    <div className="space-y-6 sm:space-y-7">
      <PageHeader
        eyebrow={t("Seed advisor")}
        title={`${t("seeds.title")}${cropName ? ` — ${td(cropName)}` : ""}`}
        subtitle={t("Varieties that suit your crop, climate and season. Pick a crop, then search by name, climate or disease resistance.")}
      />

      <Card className="space-y-4">
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("Search varieties (e.g. rust, early sowing, 120 days)")} className={`${inputCls} min-h-[50px] pl-10 pr-10`} />
          {query && (
            <button onClick={() => setQuery("")} aria-label={t("Clear search")} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"><X size={15} /></button>
          )}
        </div>
        <PillRow items={(crops || []).map((c) => c.name)} value={cropName} onChange={setCropName} format={td} />
      </Card>

      {active ? (
        <>
          <div className="flex items-center gap-3">
            <span className="text-4xl">{active.emoji}</span>
            <div>
              <p className="font-display text-xl font-bold text-slate-900">{td(active.name)}</p>
              <p className="text-xs text-slate-500">{t(query ? "{{n}} of {{total}} varieties match your search" : "{{n}} of {{total}} varieties", { n: varieties.length, total: active.varieties.length })}</p>
            </div>
          </div>

          {varieties.length === 0 ? (
            <Card className="text-center py-10">
              <div className="flex justify-center mb-2"><LeafSprig size={72} /></div>
              <p className="font-display text-lg font-bold text-slate-900">{t("No variety matches “{{q}}”", { q: query })}</p>
              <p className="text-sm text-slate-500 mt-1">{t("Try a shorter word, or clear the search to see all {{n}} varieties.", { n: active.varieties.length })}</p>
            </Card>
          ) : (
            <Stagger key={`${cropName}-${query}`} className="grid md:grid-cols-2 gap-3 sm:gap-4">
              {varieties.map((v) => (
                <StaggerItem key={v.name}>
                  <Card className="h-full">
                    <div className="flex items-start gap-3">
                      <IconBadge icon={Sprout} tone="lime" size={48} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <p className="font-display text-lg font-bold text-slate-900 truncate">{v.name}</p>
                            <BadgeCheck size={16} className="text-emerald-600 shrink-0" />
                          </div>
                          <Chip tone="lime" icon={Timer} className="shrink-0 whitespace-nowrap">{v.duration?.replace("days", t("days")).replace("months", t("months"))}</Chip>
                        </div>
                        <p className="text-xs text-slate-500 mt-1 flex items-center gap-1"><CloudSun size={12} /> {td(v.climate)}</p>
                      </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs">
                      <div className="rounded-2xl bg-slate-50 border border-slate-100 p-3">
                        <p className="text-slate-400 flex items-center gap-1"><Gauge size={11} /> {t("Yield potential")}</p>
                        <p className="font-bold text-slate-800 mt-1">{td(v.yield)}</p>
                      </div>
                      <div className="rounded-2xl bg-slate-50 border border-slate-100 p-3">
                        <p className="text-slate-400 flex items-center gap-1"><ShieldCheck size={11} /> {t("Disease resistance")}</p>
                        <p className="font-bold text-slate-800 mt-1">{td(v.resistance)}</p>
                      </div>
                    </div>
                  </Card>
                </StaggerItem>
              ))}
            </Stagger>
          )}
        </>
      ) : error ? (
        <Notice tone="warn" title={t("Seed suggestions are not available right now")}>{error}</Notice>
      ) : crops && crops.length === 0 ? (
        <Notice tone="neutral">{t("No crop suggestions yet. Complete your farm profile to see seed varieties.")}</Notice>
      ) : (
        <div className="grid md:grid-cols-2 gap-3 sm:gap-4">{Array.from({ length: 2 }).map((_, i) => <SkeletonCard key={i} />)}</div>
      )}

      <Notice tone="neutral">{t("Check availability with your nearest Krishi Vigyan Kendra or certified seed vendor before buying.")}</Notice>
    </div>
  );
}
