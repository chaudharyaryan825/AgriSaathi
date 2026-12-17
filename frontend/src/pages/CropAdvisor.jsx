import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronRight, MapPin, Droplet, Timer, Wallet, Trophy, Layers, CalendarDays, Globe2, Leaf } from "lucide-react";
import Card from "../components/Card";
import PageHeader from "../components/PageHeader";
import { Chip, Button, Notice } from "../components/ui";
import WheatStalk from "../components/art/WheatStalk";
import { SkeletonCard } from "../components/Skeleton";
import { getCropRecommendations, getZoneInfo } from "../api/services/cropService";
import { getMandiPrices } from "../api/services/mandiService";
import { useUser } from "../context/UserContext";
import { useT } from "../i18n";
import { fixedPriceFor } from "../data/fixedPrices";

/** "Red soil" -> "Red", so the templates below don't say "red soil soil". */
const soilName = (s) => String(s || "").replace(/\s*(soil|मिट्टी)$/i, "");


export default function CropAdvisor() {
  const { user } = useUser();
  const { t, td } = useT();
  const navigate = useNavigate();
  const [crops, setCrops] = useState(null);
  const [zone, setZone] = useState(null);
  const [mandiByCrop, setMandiByCrop] = useState({});
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    let active = true;
    setCrops(null); setError("");
    getCropRecommendations(user).then((list) => {
      if (!active) return;
      setCrops(Array.isArray(list) ? list : []);
      (Array.isArray(list) ? list : []).forEach((c) => {
        getMandiPrices(c.name, user.location?.district, user.location?.state, user.location?.lat, user.location?.lng).then((rows) => {
          if (active) setMandiByCrop((prev) => ({ ...prev, [c.name]: rows?.[0] || null }));
        }).catch(() => { if (active) setMandiByCrop((prev) => ({ ...prev, [c.name]: null })); });
      });
    }).catch((e) => { if (active) { setCrops([]); setError(e?.message || "Recommendations could not be loaded. Check your farm profile and try again."); } });
    getZoneInfo(user).then((value) => { if (active) setZone(value); }).catch(() => {});
    return () => { active = false; };
  }, [user]);

  const maxProfit = Math.max(1, ...(crops || []).map((c) => Math.round((c.profitInfo.profitPerAcre * 1.15) / 1000) * 1000));

  return (
    <div className="space-y-6 sm:space-y-8">
      <PageHeader
        eyebrow={t("Crop advisor")}
        title={t("Your Top Crop Recommendations")}
        subtitle={zone ? (["Not specified", "I don't know", "Other"].includes(zone.soilType)
          ? t("Based on the {{season}} season, in {{zone}}", { season: td(zone.season), zone: td(zone.agroClimaticZone) })
          : t("Based on your {{soil}} soil, {{season}} season, in {{zone}}", { soil: soilName(td(zone.soilType)).toLowerCase(), season: td(zone.season), zone: td(zone.agroClimaticZone) })) : undefined}
      >
        {zone && (
          <div className="mt-4 flex flex-wrap gap-2">
            <Chip tone="clay" icon={Layers}>{t("{{soil}} soil", { soil: soilName(td(zone.soilType)) })}</Chip>
            <Chip tone="lime" icon={CalendarDays}>{td(zone.season)}</Chip>
            <Chip tone="sage" icon={Globe2}>{td(zone.agroClimaticZone)}</Chip>
          </div>
        )}
      </PageHeader>

      <div className="space-y-4">
        {crops === null ? (
          Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)
        ) : crops.length === 0 ? (
          <Card className="text-center py-10">
            <div className="flex justify-center mb-3"><WheatStalk height={80} /></div>
            <p className="font-display text-xl font-bold text-slate-900">{t("No recommendations available")}</p>
            <p className="text-sm text-slate-600 mt-1 max-w-md mx-auto">{t(error || "Complete your farm profile to receive crop suggestions.")}</p>
            <Button variant="soft" className="mt-4" onClick={() => navigate("/profile")} iconRight={ChevronRight}>{t("Review farm profile")}</Button>
          </Card>
        ) : (
          <div className="grid lg:grid-cols-2 gap-4 sm:gap-5">
            {crops.map((crop, i) => {
              const mandi = mandiByCrop[crop.name];
              const fp = fixedPriceFor(crop.name, user?.location?.state); // sugarcane: mill price, not a mandi quote
              const profitLow = Math.round((crop.profitInfo.profitPerAcre * 0.85) / 1000) * 1000;
              const profitHigh = Math.round((crop.profitInfo.profitPerAcre * 1.15) / 1000) * 1000;
              const featured = i === 0;
              const dark = featured;
              const label = dark ? "text-white/55" : "text-slate-400";
              const value = dark ? "text-white" : "text-slate-800";
              const drops = Math.min(3, Math.max(1, ((crop.waterLabel?.dots || "").match(/💧/g) || []).length));
              const [d0, d1] = crop.durationDays || [0, 0];
              return (
                <motion.div key={crop.id} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-30px" }} transition={{ delay: Math.min(i * 0.05, 0.3), duration: 0.5 }} className={featured ? "lg:col-span-2" : "h-full"}>
                  <Card tone={featured ? "dark" : "default"} className={`relative overflow-hidden ${featured ? "!p-6 sm:!p-8" : "h-full"}`}>
                    {featured && (
                      <>
                        <div className="pointer-events-none absolute -right-8 -top-8 w-64 h-64 rounded-full bg-lime-400/15 blur-2xl" />
                        <div className="pointer-events-none absolute right-4 bottom-0 hidden sm:flex items-end gap-1 opacity-35"><WheatStalk height={120} delay={0.2} /><WheatStalk height={160} delay={0.8} /><WheatStalk height={100} delay={1.3} /></div>
                      </>
                    )}
                    <div className="relative">
                      <div className="flex items-start gap-4">
                        <div className="relative shrink-0">
                          <motion.span animate={featured ? { y: [0, -7, 0] } : undefined} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }} className={`block ${featured ? "text-6xl sm:text-7xl" : "text-4xl"}`}>{crop.emoji}</motion.span>
                          <span className={`absolute -top-1 -left-2 w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center ${featured ? "bg-lime-300 text-forest-950" : "bg-slate-100 text-slate-600 border border-slate-200"}`}>{i + 1}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className={`font-display font-bold ${featured ? "text-3xl sm:text-4xl" : "text-xl"} ${value}`}>{td(crop.name)}</h3>
                            <Chip tone={featured ? "dark" : "forest"}>{crop.matchLabel.emoji} {td(crop.matchLabel.label)}</Chip>
                          </div>
                          <p className={`text-xs font-semibold mt-1 flex items-center gap-1 ${featured ? "text-lime-300" : "text-clay-600"}`}>
                            {featured && <Trophy size={12} />}
                            {t(i === 0 ? "Best Overall Choice" : crop.isPopularInRegion ? "Popular in your area" : "Alternative option")}
                          </p>
                          <p className={`text-sm mt-3 leading-relaxed ${featured ? "text-white/75 max-w-2xl" : "text-slate-600"}`}>{td(crop.why)}</p>
                        </div>
                      </div>

                      <div className={`grid gap-3 mt-5 ${featured ? "grid-cols-2 lg:grid-cols-4" : "grid-cols-2"}`}>
                        {/* profit range against the best crop */}
                        <div className={`rounded-2xl p-3 ${dark ? "glass-dark" : "bg-slate-50 border border-slate-100"}`}>
                          <p className={`text-[11px] flex items-center gap-1 ${label}`}><Wallet size={11} /> {t("Expected profit")}</p>
                          <p className={`text-sm font-bold mt-1 ${value}`}>{crop.profitInfo.emoji} ₹{profitLow.toLocaleString("en-IN")}–{profitHigh.toLocaleString("en-IN")}/{t("acre")}</p>
                          <div className={`mt-2 h-2 rounded-full overflow-hidden relative ${dark ? "bg-white/10" : "bg-slate-200"}`}>
                            <motion.div className={`absolute inset-y-0 left-0 rounded-full ${dark ? "bg-lime-300/40" : "bg-emerald-200"}`} initial={{ width: 0 }} whileInView={{ width: `${(profitHigh / maxProfit) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.9 }} />
                            <motion.div className={`absolute inset-y-0 left-0 rounded-full ${dark ? "bg-lime-300" : "bg-emerald-500"}`} initial={{ width: 0 }} whileInView={{ width: `${(profitLow / maxProfit) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.9, delay: 0.1 }} />
                          </div>
                        </div>
                        {/* water need as a droplet meter */}
                        <div className={`rounded-2xl p-3 ${dark ? "glass-dark" : "bg-slate-50 border border-slate-100"}`}>
                          <p className={`text-[11px] flex items-center gap-1 ${label}`}><Droplet size={11} /> {t("Water needed")}</p>
                          <p className={`text-sm font-bold mt-1 ${value}`}>{crop.waterLabel.dots} {td(crop.waterLabel.label)}</p>
                          <div className="mt-2 flex gap-1.5">
                            {[1, 2, 3].map((n) => (
                              <motion.span key={n} initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.15 * n, type: "spring" }}>
                                <Droplet size={17} className={n <= drops ? (dark ? "text-sky-300 fill-sky-300" : "text-sky-500 fill-sky-400") : dark ? "text-white/20" : "text-slate-300"} />
                              </motion.span>
                            ))}
                          </div>
                        </div>
                        {/* harvest window on a 0-200 day track */}
                        <div className={`rounded-2xl p-3 ${dark ? "glass-dark" : "bg-slate-50 border border-slate-100"}`}>
                          <p className={`text-[11px] flex items-center gap-1 ${label}`}><Timer size={11} /> {t("Harvest time")}</p>
                          <p className={`text-sm font-bold mt-1 ${value}`}>⏱️ {t("{{from}}–{{to}} days", { from: d0, to: d1 })}</p>
                          <div className={`mt-2 h-2 rounded-full relative overflow-hidden ${dark ? "bg-white/10" : "bg-slate-200"}`}>
                            <motion.div className={`absolute inset-y-0 rounded-full ${dark ? "bg-amber-300" : "bg-amber-400"}`} style={{ left: `${Math.min(95, (d0 / 200) * 100)}%` }} initial={{ width: 0 }} whileInView={{ width: `${Math.max(4, ((d1 - d0) / 200) * 100)}%` }} viewport={{ once: true }} transition={{ duration: 0.9 }} />
                          </div>
                        </div>
                        <div className={`rounded-2xl p-3 ${dark ? "glass-dark" : "bg-slate-50 border border-slate-100"}`}>
                          {fp ? (
                            <>
                              <p className={`text-[11px] flex items-center gap-1 ${label}`}><MapPin size={11} /> {t("Sold to sugar mill")}</p>
                              <p className={`text-sm font-bold mt-1 ${value}`}>₹{fp.value.toLocaleString("en-IN")}/{t("qtl")}</p>
                              <p className={`text-xs mt-1 ${dark ? "text-lime-300" : "text-emerald-700"} font-semibold`}>
                                {fp.isState ? t("{{state}} SAP, general variety", { state: td(user.location.state) }) : t("FRP, all India")}
                              </p>
                            </>
                          ) : (
                            <>
                              <p className={`text-[11px] flex items-center gap-1 ${label}`}><MapPin size={11} /> {t("dashboard.nearest_mandi")}</p>
                              <p className={`text-sm font-bold mt-1 ${value}`}>
                                {mandi ? (mandi.distanceKm != null ? `~${mandi.distanceKm} ${t("km")} · ${mandi.mandiName}` : mandi.mandiName) : mandiByCrop[crop.name] === null ? t("No quote today") : "…"}
                              </p>
                              {mandi?.priceQtl != null && <p className={`text-xs mt-1 ${dark ? "text-lime-300" : "text-emerald-700"} font-semibold`}>₹{Math.round(mandi.priceQtl).toLocaleString("en-IN")}/{t("qtl")}</p>}
                            </>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => navigate(`/seeds?crop=${encodeURIComponent(crop.name)}`)}
                        className={`w-full mt-4 flex items-center justify-center gap-1.5 text-sm font-semibold rounded-2xl py-3 min-h-[46px] active:scale-[0.98] transition-all touch-manipulation ${
                          featured ? "bg-lime-300 text-forest-950 hover:bg-lime-200" : "text-emerald-800 bg-emerald-50 hover:bg-emerald-100"
                        }`}
                      >
                        <Leaf size={15} /> {t("View seed options for {{crop}}", { crop: td(crop.name) })} <ChevronRight size={16} />
                      </button>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      <Notice tone="neutral">{t("These are estimates based on typical yields and current mandi prices — actual results depend on weather and input costs.")}</Notice>
    </div>
  );
}