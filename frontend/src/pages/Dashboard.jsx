import { useEffect, useState } from "react";
import { useOutletContext, useNavigate } from "react-router-dom";
import { useT } from "../i18n";
import { motion } from "framer-motion";
import { Sprout, TrendingUp, Sparkles, Mic, ArrowRight, MapPin, Search, Calculator, Droplets, Timer, Ruler, Store } from "lucide-react";
import WeatherHero from "../components/WeatherHero";
import ForecastStrip from "../components/ForecastStrip";
import AdvisoryList from "../components/AdvisoryList";
import AnimatedNumber from "../components/AnimatedNumber";
import { buildAdvisories } from "../lib/advisory";
import Card from "../components/Card";
import { Chip, Eyebrow, IconBadge, Button, inputCls } from "../components/ui";
import { Stagger, StaggerItem } from "../components/Reveal";
import WheatStalk from "../components/art/WheatStalk";
import LeafSprig from "../components/art/LeafSprig";
import { SkeletonCard } from "../components/Skeleton";
import { getCropRecommendations } from "../api/services/cropService";
import { getMandiPrices } from "../api/services/mandiService";
import { searchLocations, getWeather } from "../api/services/weatherService";
import { useUser } from "../context/UserContext";

export default function Dashboard() {
  const { t, td, hi: hiOn } = useT();
  const { weather, openAssistant } = useOutletContext() || {};
  const { user, saveProfile } = useUser();
  const navigate = useNavigate();
  const [crops, setCrops] = useState(null);
  const [cropError, setCropError] = useState("");
  const [mandi, setMandi] = useState(null);
  const [cityQuery, setCityQuery] = useState("");
  const [cityResults, setCityResults] = useState([]);
  const [cityWeather, setCityWeather] = useState(null);
  const [selectedCity, setSelectedCity] = useState(null);
  const [cityError, setCityError] = useState("");
  const [citySaved, setCitySaved] = useState(false);
  const [savingCity, setSavingCity] = useState(false);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!user) return;
    let active = true; setCrops(null); setCropError("");
    getCropRecommendations(user).then((list) => { if (active) setCrops(Array.isArray(list) ? list : []); })
      .catch((error) => { if (active) { setCrops([]); setCropError(error?.response?.data?.message || "We couldn't load recommendations. Complete your farm profile and try again."); } });
    return () => { active = false; };
  }, [user]);

  useEffect(() => {
    if (!crops?.length || !user?.location?.district) { setMandi(null); return; }
    let active = true;
    getMandiPrices(crops[0].name, user.location.district, user.location.state, user.location.lat, user.location.lng).then((rows) => { if (active) setMandi(rows?.[0] || null); }).catch(() => { if (active) setMandi(null); });
    return () => { active = false; };
  }, [crops, user]);

  async function findCity(event) {
    event.preventDefault(); setSearching(true); setCityError(""); setCityWeather(null);
    try { const found = await searchLocations(cityQuery); setCityResults(found); if (!found.length) setCityError(t("No matching North Indian city found. Try just the city name, e.g. Meerut.")); }
    catch (e) { setCityError(e.message || t("Could not search locations")); } finally { setSearching(false); }
  }
  async function selectCity(city) {
    setCityQuery(city.label); setCityResults([]); setCityError(""); setCitySaved(false); setSelectedCity(city);
    try { setCityWeather({ ...(await getWeather(city.lat, city.lng)), location: city.label }); }
    catch (e) { setCityError(e.message || t("Weather unavailable for this location")); }
  }
  async function saveCityAsFarmLocation() {
    if (!selectedCity || !user) return;
    setSavingCity(true); setCityError("");
    try {
      await saveProfile({
        name: user.name, language: user.language || "en", incomeBand: user.incomeBand,
        location: { state: selectedCity.state, district: selectedCity.district, city: selectedCity.name, lat: selectedCity.lat, lng: selectedCity.lng },
        landAcres: user.landAcres ?? 1, landAreaRaw: user.landAreaRaw || String(user.landAcres ?? 1), landUnit: user.landUnit || "acre",
        soilType: user.soilType, waterLevel: user.waterLevel, irrigationSource: user.irrigationSource, pastCrops: user.pastCrops || [],
      });
      setCitySaved(true);
    } catch (e) { setCityError(e?.message || t("Could not update farm location")); }
    finally { setSavingCity(false); }
  }

  const topCrop = crops?.[0];
  const advisories = buildAdvisories(weather, { t, td, locale: hiOn ? "hi-IN" : "en-IN" });
  const greeting = t("Namaste");
  const rainyDays = (weather?.forecast || []).slice(0, 7).filter((d) => (d.precipitationProbabilityPct ?? 0) >= 50).length;
  const maxProfit = Math.max(1, ...(crops || []).slice(0, 5).map((c) => c.profitInfo?.profitPerAcre || 0));
  const shortcuts = [
    { label: t("nav.crops"), to: "/crops", icon: Sprout, tone: "forest" },
    { label: t("nav.mandi"), to: "/mandi", icon: TrendingUp, tone: "lime" },
    { label: t("Profit"), to: "/mandi?tab=profit", icon: Calculator, tone: "clay" },
    { label: t("Seeds"), to: "/seeds", icon: Sparkles, tone: "sky" },
  ];
  const farmFacts = [
    { label: t("Location"), value: td(user?.location?.district) || "—", icon: MapPin },
    { label: t("Soil type"), value: td(user?.soilType) || "—", icon: Ruler },
    { label: t("Water"), value: td(user?.waterLevel) || "—", icon: Droplets, cap: true },
  ];

  return (
    <div className="space-y-6 sm:space-y-8">
      <WeatherHero weather={weather} name={user?.name?.split(" ")[0]} greeting={greeting} />

      {/* headline numbers: all derived from the farmer's profile and live data */}
      <Stagger className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StaggerItem>
          <Card className="h-full">
            <Eyebrow>{t("Land size")}</Eyebrow>
            <p className="font-display text-3xl sm:text-4xl font-bold text-slate-900 mt-2"><AnimatedNumber value={Number(user?.landAcres) || 0} decimals={2} /></p>
            <p className="text-xs text-slate-500 mt-0.5">{t("common.acres")}</p>
          </Card>
        </StaggerItem>
        <StaggerItem>
          <Card className="h-full">
            <Eyebrow>{t("Viable crops")}</Eyebrow>
            <p className="font-display text-3xl sm:text-4xl font-bold text-slate-900 mt-2">{crops ? <AnimatedNumber value={crops.length} /> : "—"}</p>
            <p className="text-xs text-slate-500 mt-0.5">{t("for your soil and water")}</p>
          </Card>
        </StaggerItem>
        <StaggerItem>
          <Card className="h-full">
            <Eyebrow>{topCrop ? t("{{crop}} price", { crop: td(topCrop.name) }) : t("Mandi price")}</Eyebrow>
            <p className="font-display text-3xl sm:text-4xl font-bold text-slate-900 mt-2">{mandi?.priceQtl != null ? <AnimatedNumber value={Number(mandi.priceQtl)} prefix="₹" /> : "—"}</p>
            <p className="text-xs text-slate-500 mt-0.5">{mandi?.priceQtl != null ? t("per quintal, nearest market") : t("no quote today")}</p>
          </Card>
        </StaggerItem>
        <StaggerItem>
          <Card className="h-full">
            <Eyebrow>{t("Rainy days ahead")}</Eyebrow>
            <p className="font-display text-3xl sm:text-4xl font-bold text-slate-900 mt-2">{weather?.forecast ? <AnimatedNumber value={rainyDays} /> : "—"}</p>
            <p className="text-xs text-slate-500 mt-0.5">{t("of the next 7 (50%+ chance)")}</p>
          </Card>
        </StaggerItem>
      </Stagger>

      <AdvisoryList items={advisories} />

      <div className="grid lg:grid-cols-5 gap-4 sm:gap-5">
        <div className="lg:col-span-3">
          {topCrop ? (
            <Card tone="dark" onClick={() => navigate("/crops")} className="relative overflow-hidden h-full !p-6 sm:!p-7">
              <div className="pointer-events-none absolute -right-6 -bottom-6 flex items-end gap-1 opacity-40"><WheatStalk height={110} delay={0.3} /><WheatStalk height={140} delay={0.9} /></div>
              <div className="pointer-events-none absolute -right-10 -top-10 w-56 h-56 rounded-full bg-lime-400/15 blur-2xl" />
              <div className="relative">
                <div className="flex items-center gap-2"><Chip tone="dark" icon={Sprout}>{t("Top pick for your farm")}</Chip></div>
                <div className="mt-4 flex items-center gap-4">
                  <motion.span animate={{ y: [0, -8, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }} className="text-6xl sm:text-7xl drop-shadow-lg">{topCrop.emoji}</motion.span>
                  <div>
                    <h2 className="font-display text-3xl sm:text-4xl font-bold">{td(topCrop.name)}</h2>
                    <p className="text-sm text-lime-200 mt-1">{topCrop.matchLabel?.emoji} {td(topCrop.matchLabel?.label)} · {topCrop.profitInfo?.emoji} {td(topCrop.profitInfo?.label)}</p>
                  </div>
                </div>
                {topCrop.why && <p className="text-sm text-white/70 mt-4 max-w-lg leading-relaxed line-clamp-3">{td(topCrop.why)}</p>}
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <span className="glass-dark rounded-full px-3 py-1.5 text-xs flex items-center gap-1.5"><Droplets size={13} /> {t("Water")}: {td(topCrop.waterLabel?.label)}</span>
                  {topCrop.durationDays && <span className="glass-dark rounded-full px-3 py-1.5 text-xs flex items-center gap-1.5"><Timer size={13} /> {t("{{from}}–{{to}} days", { from: topCrop.durationDays[0], to: topCrop.durationDays[1] })}</span>}
                  <span className="ml-auto text-sm font-semibold text-lime-300 flex items-center gap-1">{t("See all")} <ArrowRight size={15} /></span>
                </div>
              </div>
            </Card>
          ) : crops === null ? (
            <SkeletonCard />
          ) : (
            <Card>
              <p className="font-display text-lg font-bold text-slate-900">{t("No crop recommendations yet")}</p>
              <p className="text-sm text-slate-500 mt-1">{cropError || t("Add your soil, water availability and land details to generate recommendations.")}</p>
              <Button variant="soft" className="mt-3" onClick={() => navigate("/profile")} iconRight={ArrowRight}>{t("Review farm profile")}</Button>
            </Card>
          )}
        </div>

        <div className="lg:col-span-2">
          {mandi ? (
            <Card onClick={() => navigate("/mandi")} className="h-full relative overflow-hidden">
              <div className="flex items-center justify-between"><Eyebrow>{t("dashboard.nearest_mandi")}</Eyebrow><IconBadge icon={Store} tone="lime" size={38} /></div>
              <p className="font-display text-3xl font-bold text-slate-900 mt-3 flex items-center gap-1.5">
                <MapPin size={20} className="text-emerald-600" />
                {mandi.distanceKm != null ? <AnimatedNumber value={mandi.distanceKm} prefix="~" suffix={` ${t("km")}`} /> : td(mandi.district)}
              </p>
              <p className="text-sm text-slate-600 mt-1">{mandi.mandiName}</p>
              {mandi.priceQtl != null && <p className="mt-3 text-xl font-bold text-emerald-700"><AnimatedNumber value={Number(mandi.priceQtl)} prefix="₹" /><span className="text-xs font-medium text-slate-500"> /{t("quintal")}</span></p>}
              {user?.location?.district && mandi.district && mandi.district.toLowerCase() !== user.location.district.toLowerCase() && (
                <p className="text-[11px] text-amber-700 mt-2">{t("No {{district}} market reported this crop today", { district: td(user.location.district) })}</p>
              )}
              {mandi.source && <p className="text-[10px] text-slate-400 mt-3">{td(mandi.source)}</p>}
            </Card>
          ) : (
            <Card className="h-full">
              <Eyebrow>{t("Mandi price")}</Eyebrow>
              <p className="text-sm text-slate-600 mt-2">{crops === null ? t("Loading market information…") : t("No verified price available for this crop and district.")}</p>
              <Button variant="soft" className="mt-3" onClick={() => navigate("/mandi")} iconRight={ArrowRight}>{t("Explore markets")}</Button>
            </Card>
          )}
        </div>
      </div>

      <ForecastStrip forecast={weather?.forecast} />

      {crops && crops.length > 0 && (
        <Card>
          <div className="flex items-center justify-between gap-3">
            <div><Eyebrow>{t("Profit potential per acre")}</Eyebrow><p className="text-xs text-slate-500 mt-1">{t("Typical yield x recent prices, your top {{n}} crops", { n: Math.min(5, crops.length) })}</p></div>
            <button onClick={() => navigate("/crops")} className="text-xs font-semibold text-emerald-700 hover:underline shrink-0">{t("All {{n}} crops", { n: crops.length })}</button>
          </div>
          <div className="mt-4 space-y-3">
            {crops.slice(0, 5).map((c, i) => {
              const v = c.profitInfo?.profitPerAcre || 0;
              return (
                <div key={c.id} className="flex items-center gap-3">
                  <span className="text-xl w-7 text-center">{c.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between text-xs mb-1"><span className="font-semibold text-slate-700 truncate">{td(c.name)}</span><span className="font-bold text-emerald-700">₹{Math.round(v).toLocaleString("en-IN")}</span></div>
                    <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                      <motion.div className={`h-full rounded-full ${i === 0 ? "bg-gradient-to-r from-emerald-500 to-lime-400" : "bg-gradient-to-r from-emerald-300 to-emerald-400"}`} initial={{ width: 0 }} whileInView={{ width: `${(v / maxProfit) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.9, delay: 0.1 + i * 0.08, ease: "easeOut" }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      <div className="grid sm:grid-cols-5 gap-4 sm:gap-5">
        <Card className="sm:col-span-2">
          <Eyebrow>{t("Your farm")}</Eyebrow>
          <div className="mt-3 space-y-2.5">
            {farmFacts.map(({ label, value, icon: Icon, cap }) => (
              <div key={label} className="flex items-center gap-3">
                <IconBadge icon={Icon} tone="forest" size={36} />
                <div className="min-w-0"><p className="text-[11px] text-slate-400">{label}</p><p className={`text-sm font-semibold text-slate-800 truncate ${cap ? "capitalize" : ""}`}>{value}</p></div>
              </div>
            ))}
          </div>
        </Card>
        <Card className="sm:col-span-3">
          <Eyebrow>{t("dashboard.quick_actions")}</Eyebrow>
          <div className="mt-3 grid grid-cols-4 gap-2 text-center">
            {shortcuts.map(({ label, to, icon, tone }, i) => (
              <motion.button key={to} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.06 * i }} whileHover={{ y: -4 }} whileTap={{ scale: 0.92 }} onClick={() => navigate(to)} className="flex flex-col items-center gap-2 py-2 rounded-2xl hover:bg-slate-50 touch-manipulation">
                <IconBadge icon={icon} tone={tone} size={52} />
                <span className="text-[11px] text-slate-600 font-semibold">{label}</span>
              </motion.button>
            ))}
          </div>
        </Card>
      </div>

      {crops && crops.length > 1 && (
        <Card onClick={() => navigate("/crops")} className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-800">{t(crops.length - 1 > 1 ? "+{{n}} more viable crops for your farm" : "+{{n}} more viable crop for your farm", { n: crops.length - 1 })}</p>
            <p className="text-xs text-slate-500 mt-0.5 truncate">{crops.slice(1, 4).map((c) => td(c.name)).join(", ")}</p>
          </div>
          <motion.div animate={{ x: [0, 5, 0] }} transition={{ repeat: Infinity, duration: 1.6 }}><ArrowRight size={18} className="text-emerald-600 shrink-0" /></motion.div>
        </Card>
      )}

      <Card tone="green" onClick={() => navigate("/mandi?tab=diversify")} className="relative overflow-hidden flex items-center justify-between gap-3">
        <div className="pointer-events-none absolute right-2 -bottom-3 opacity-70"><LeafSprig size={96} /></div>
        <div className="relative">
          <p className="font-display text-lg font-bold text-slate-900">{t("dashboard.diversify_prompt")}</p>
          <p className="text-xs text-emerald-800 mt-0.5 font-semibold">{t("dashboard.diversify_cta")} →</p>
        </div>
      </Card>

      <Card>
        <Eyebrow>{t("Check weather elsewhere")}</Eyebrow>
        <form onSubmit={findCity} className="mt-3 flex gap-2">
          <div className="relative flex-1 min-w-0">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={cityQuery} onChange={(e) => setCityQuery(e.target.value)} placeholder={t("Search a North Indian city (e.g. Karnal)")} className={`${inputCls} pl-9`} />
          </div>
          <Button disabled={searching || cityQuery.trim().length < 2} aria-label={t("Search")}><Search size={16} /></Button>
        </form>
        {searching && <p className="text-xs text-slate-500 mt-2">{t("Searching locations…")}</p>}
        {cityError && <p className="text-xs text-amber-700 mt-2">{cityError}</p>}
        {cityResults.length > 0 && <div className="mt-2 divide-y divide-slate-100 rounded-2xl border border-slate-100 overflow-hidden">{cityResults.slice(0, 8).map((city, i) => <button key={`${city.label}-${i}`} onClick={() => selectCity(city)} className="block w-full text-left px-3 py-2.5 text-sm hover:bg-emerald-50 hover:text-emerald-800">{city.label}</button>)}</div>}
        {cityWeather?.tempC != null && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-3 rounded-2xl bg-gradient-to-br from-emerald-50 to-lime-50 border border-emerald-100 p-4">
            <p className="text-sm font-bold text-emerald-950">{cityWeather.location}: {Math.round(cityWeather.tempC)}°C · {td(cityWeather.condition)}</p>
            <p className="text-xs text-emerald-800 mt-1">{t("Humidity {{h}}% · Rain probability {{r}}%", { h: cityWeather.humidityPct ?? "—", r: cityWeather.precipitationProbabilityPct ?? "—" })}</p>
            <Button type="button" variant="primary" className="mt-3 !min-h-[40px] !text-xs" onClick={saveCityAsFarmLocation} disabled={savingCity || citySaved}>{citySaved ? t("Farm location updated ✓") : savingCity ? t("Updating…") : t("Use as my farm location")}</Button>
          </motion.div>
        )}
      </Card>

      <button onClick={() => openAssistant?.()} className="w-full flex items-center justify-center gap-2 rounded-3xl border border-lime-300 bg-gradient-to-r from-lime-100 via-paper to-lime-100 py-4 min-h-[56px] text-forest-900 text-sm font-bold shadow-soft hover:shadow-lift active:scale-[0.99] transition-all touch-manipulation">
        <Mic size={18} /> {t("dashboard.ask_anything")}
      </button>
    </div>
  );
}
