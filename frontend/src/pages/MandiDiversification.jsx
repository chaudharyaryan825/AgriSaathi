import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useT } from "../i18n";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, MapPin, Trophy, Info, Landmark, AlertTriangle, CheckCircle2, X } from "lucide-react";
import AnimatedNumber from "../components/AnimatedNumber";
import ProfitSimulator from "../components/ProfitSimulator";
import CropLeaderboard from "../components/CropLeaderboard";
import MarketBoard from "../components/MarketBoard";
import PriceTrend from "../components/PriceTrend";
import { mergeBoardRows } from "../lib/cropMatch";
import { getMarketBoard } from "../api/services/boardService";
import PlaceSearch from "../components/PlaceSearch";
import PriceCard from "../components/PriceCard";
import DiversifyCard from "../components/DiversifyCard";
import FixedPriceCard from "../components/FixedPriceCard";
import { fixedPriceFor } from "../data/fixedPrices";
import PageHeader from "../components/PageHeader";
import { Button, Notice, PillRow, Segmented } from "../components/ui";
import FieldScene from "../components/art/FieldScene";
import Card from "../components/Card";
import { SkeletonCard } from "../components/Skeleton";
import { getMandiPrices, getStateAverage } from "../api/services/mandiService";
import { getDiversificationOptions } from "../api/services/diversificationService";
import { getCropRecommendations } from "../api/services/cropService";
import { useUser } from "../context/UserContext";

export default function MandiDiversification() {
  const { t, td } = useT();
  const { user } = useUser();
  const [params, setParams] = useSearchParams();
  const tabParam = params.get("tab");
  const activeTab = ["diversify", "profit", "board"].includes(tabParam) ? tabParam : "mandi";
  const [transport, setTransport] = useState(0.5); // Rs per quintal per km (adjustable assumption)
  const [sortBy, setSortBy] = useState("near");
  const [openId, setOpenId] = useState(null);
  const [place, setPlace] = useState(null); // a city the farmer typed, instead of their own location
  const stripDistrict = (d) => (d || "").replace(/\s+district$/i, "").trim();
  const loc = place
    ? { district: stripDistrict(place.reportedDistrict) || place.name, state: place.state, lat: place.lat, lng: place.lng }
    : user?.location;

  const [allCrops, setAllCrops] = useState([]);
  const [crop, setCrop] = useState("");
  const [rawPrices, setRawPrices] = useState(null);
  const [areaBoard, setAreaBoard] = useState(null);
  const [options, setOptions] = useState(null);
  const [subscribed, setSubscribed] = useState(false);
  const [stateAvg, setStateAvg] = useState(null);

  useEffect(() => {
    if (!user) return;
    let active = true;
    getCropRecommendations(user).then((crops) => {
      if (!active) return;
      const list = Array.isArray(crops) ? crops : [];
      setAllCrops(list.map((c) => c.name));
      setCrop((prev) => prev || list[0]?.name || "");
      if (list.length === 0) setRawPrices([]);
    }).catch(() => { if (active) setAllCrops([]); });
    getDiversificationOptions(user).then((data) => { if (active) setOptions(data); }).catch(() => { if (active) setOptions([]); });
    return () => { active = false; };
  }, [user]);

  useEffect(() => {
    if (!crop || !user) return;
    setRawPrices(null);
    let active = true;
    getMandiPrices(crop, loc?.district, loc?.state, loc?.lat, loc?.lng).then((data) => { if (active) setRawPrices(data); }).catch(() => { if (active) setRawPrices([]); });
    return () => { active = false; };
  }, [crop, user, place]);

  useEffect(() => {
    if (!loc?.district) return;
    let on = true;
    setAreaBoard(null);
    getMarketBoard(loc.district, loc.state, loc.lat, loc.lng).then((b) => { if (on) setAreaBoard(b); }).catch(() => { if (on) setAreaBoard(null); });
    return () => { on = false; };
  }, [loc?.district, loc?.state, loc?.lat, loc?.lng]); // eslint-disable-line react-hooks/exhaustive-deps

  // the area's own market list can contain this crop even when the per-crop query missed it
  const prices = rawPrices === null ? null : mergeBoardRows(rawPrices, areaBoard, crop);

  useEffect(() => {
    if (!crop || !loc?.state) return;
    let on = true;
    setStateAvg(null);
    getStateAverage(crop, loc.state).then((d) => { if (on) setStateAvg(d); }).catch(() => { if (on) setStateAvg(null); });
    return () => { on = false; };
  }, [crop, loc?.state, place]); // eslint-disable-line react-hooks/exhaustive-deps

  const livePrices = (prices || []).filter((p) => !(p.daysOld > 0)); // today's prices
  const oldPrices = (prices || []).filter((p) => p.daysOld > 0); // last saved prices of the area, with their age
  const notLocal = prices !== null && (oldPrices.length > 0 || prices.length === 0
    || (livePrices.length > 0 && loc?.district && !livePrices.some((p) => (p.district || "").toLowerCase() === loc.district.toLowerCase())));
  const stateAvgCard = notLocal && stateAvg?.avgModal ? (
    <Notice tone="info" icon={Landmark} title={t("{{state}} average for {{crop}} today: ₹{{price}}/qtl", { state: td(loc?.state), crop: td(crop), price: Math.round(stateAvg.avgModal).toLocaleString("en-IN") })}>
      {t("Across {{n}} market(s) that reported it (lowest ₹{{low}}, highest ₹{{high}}). This is a simple average of today's prices, not a yearly average, and not a price you can expect in your own mandi.", { n: stateAvg.markets, low: Math.round(stateAvg.lowestMarket).toLocaleString("en-IN"), high: Math.round(stateAvg.highestMarket).toLocaleString("en-IN") })}
    </Notice>
  ) : null;

  const withNet = livePrices.map((p) => ({ ...p, net: p.priceQtl - transport * (p.distanceKm ?? 0) }));
  const nearest = withNet.length ? [...withNet].sort((a, b) => (a.distanceKm ?? 1e9) - (b.distanceKm ?? 1e9))[0] : null;
  const BEST_MAX_KM = 150; // a market further away than this is not a sensible "best place to sell today"
  const sellable = withNet.filter((p) => p.distanceKm == null || p.distanceKm <= BEST_MAX_KM);
  const bestNet = sellable.length ? [...sellable].sort((a, b) => b.net - a.net)[0] : null;
  const sortedPrices = sortBy === "net" ? [...withNet].sort((a, b) => b.net - a.net) : [...withNet].sort((a, b) => (a.distanceKm ?? 1e9) - (b.distanceKm ?? 1e9));
  const maxNet = Math.max(1, ...withNet.map((p) => p.net));

  const areaName = place ? place.name : td(loc?.district);
  const fixed = fixedPriceFor(crop, loc?.state); // sugarcane: sold to mills at a government price, not at mandis
  const title = activeTab === "mandi" ? t("mandi.title") : activeTab === "profit" ? t("Profit Simulator") : activeTab === "board" ? t("Today in my mandi") : t("mandi.diversify_title");
  const eyebrow = t(activeTab === "mandi" ? "Market prices" : activeTab === "profit" ? "Plan your season" : activeTab === "board" ? "Local market" : "Beyond the crop");

  return (
    <div className="space-y-6 sm:space-y-7">
      <PageHeader eyebrow={eyebrow} title={title} />

      <div className="sm:sticky sm:top-3 z-20 -mx-1 px-1 overflow-x-auto no-scrollbar">
        <Segmented
          layoutId="mandi-tab"
          value={activeTab}
          onChange={(tab) => setParams({ tab })}
          className="w-full sm:w-fit shadow-soft backdrop-blur"
          options={[["mandi", t("mandi.title")], ["board", t("My mandi")], ["profit", t("Profit")], ["diversify", t("mandi.diversify_title")]]}
        />
      </div>

      <AnimatePresence mode="wait">
        {activeTab === "mandi" ? (
          <motion.div key="mandi" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} className="space-y-4">
            <p className="text-xs text-slate-500">{t("Nearest markets first. Distance is approximate (from your location to the market’s district). Prices are reported observations, not guaranteed sale offers.")}</p>
            <div className="space-y-2">
              <PlaceSearch anyState value="" placeholder={t("Check prices in any city (e.g. Meerut, Karnal, Jaipur)")} onPick={(p) => setPlace(p)} />
              {place && (
                <div className="flex items-center justify-between gap-2 rounded-2xl bg-sky-50 border border-sky-200 px-3.5 py-2.5 text-xs text-sky-900">
                  <span className="flex items-center gap-1.5"><MapPin size={13} /> {t("Showing markets near")} <b>{place.name}</b>{place.state ? `, ${td(place.state)}` : ""}</span>
                  <button onClick={() => setPlace(null)} className="font-semibold text-sky-700 hover:underline shrink-0 flex items-center gap-1"><X size={12} /> {t("Back to my location")}</button>
                </div>
              )}
            </div>
            <PillRow items={allCrops} value={crop} onChange={setCrop} format={td} />

            {fixed ? (
              <FixedPriceCard crop={crop} state={loc?.state} fixed={fixed} />
            ) : prices === null ? (
              Array.from({ length: 2 }).map((_, i) => <SkeletonCard key={i} />)
            ) : prices.length === 0 ? (
              <>
                {stateAvgCard}
                <Card className="text-center py-8">
                  <div className="mx-auto mb-3 w-44 h-20 rounded-2xl overflow-hidden opacity-90"><FieldScene tone="day" className="w-full h-full" /></div>
                  <p className="text-sm text-slate-600 max-w-xl mx-auto">
                    {t("No reported mandi prices were found for {{crop}} in {{place}}. No market near there has it today, so nothing can be listed for this crop. Try another crop; the list below shows what that area did report.", { crop: td(crop), place: place ? place.name : td(user?.location?.district) })}
                  </p>
                </Card>
              </>
            ) : (
              <>
                {oldPrices.length > 0 ? (
                  <Notice tone="warn" icon={AlertTriangle} title={t("{{crop}} was not reported in {{place}} today.", { crop: td(crop), place: place ? place.name : td(loc.district) })}>
                    {t("Its last saved prices in {{district}} are shown first, with their age.", { district: td(loc.district) })}{" "}
                    {nearest
                      ? t("Markets that do have today's price come after them (nearest: {{mandi}}, {{where}}).", { mandi: nearest.mandiName, where: nearest.distanceKm != null ? t("about {{km}} km away", { km: nearest.distanceKm }) : td(nearest.district) })
                      : t("No other nearby market has a price for it today.")}{" "}
                    {t("What {{district}} reported is further down the page.", { district: td(loc.district) })}
                  </Notice>
                ) : nearest && loc?.district && (nearest.district || "").toLowerCase() !== loc.district.toLowerCase() ? (
                  <Notice tone="warn" icon={AlertTriangle} title={t("{{crop}} was not reported in {{place}} today, and no earlier prices have been saved for it there yet.", { crop: td(crop), place: place ? place.name : td(loc.district) })}>
                    {t("It is available {{where}} at {{mandi}} ({{district}}), so those markets are listed first.", { where: nearest.distanceKm != null ? t("about {{km}} km away", { km: nearest.distanceKm }) : t("nearby"), mandi: nearest.mandiName, district: td(nearest.district) })}{" "}
                    {t("What {{district}} reported is further down the page.", { district: td(loc.district) })}
                  </Notice>
                ) : (
                  nearest && <Notice tone="good" icon={CheckCircle2}>{t("{{crop}} is being traded in {{district}} today. The full list of what {{district}} reported is further down.", { crop: td(crop), district: td(loc?.district) })}</Notice>
                )}

                {stateAvgCard}

                {oldPrices.map((p) => (
                  <div key={`old-${p.mandiName}`} className="rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 to-paper shadow-soft p-4 sm:p-5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-display text-lg font-bold text-slate-900">{p.mandiName}</p>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5"><MapPin size={11} /> {td(p.district)}</p>
                      <p className="text-[11px] font-semibold text-amber-800 mt-1.5">{t("Last reported {{n}} day(s) ago ({{date}}), not today's price", { n: p.daysOld, date: p.arrivalDate })}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-display text-2xl font-bold text-slate-900">₹{Math.round(p.priceQtl).toLocaleString("en-IN")}<span className="text-xs font-sans font-medium text-slate-500">/{t("qtl")}</span></p>
                      {p.minPriceQtl != null && p.maxPriceQtl != null && p.maxPriceQtl > 0 && <p className="text-[11px] text-slate-500">₹{Math.round(p.minPriceQtl)} – ₹{Math.round(p.maxPriceQtl)}</p>}
                    </div>
                  </div>
                ))}

                {withNet.length > 0 && !bestNet && (
                  <Notice tone="neutral" icon={Info}>{t("No market within {{km}} km has today's price for {{crop}}, so there is no \"best place to sell\" suggestion. The markets below are further away.", { km: BEST_MAX_KM, crop: td(crop) })}</Notice>
                )}
                {bestNet && (
                  <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden rounded-[1.75rem] p-5 sm:p-6 text-white bg-hero-green shadow-lift">
                    <div className="pointer-events-none absolute -right-10 -top-10 w-52 h-52 rounded-full bg-lime-300/20 blur-2xl" />
                    <p className="relative flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-lime-200"><Trophy size={14} /> {t("Best place to sell today")}</p>
                    <p className="relative font-display text-2xl sm:text-3xl font-bold mt-2">{bestNet.mandiName}</p>
                    <p className="relative font-display text-4xl sm:text-5xl font-bold mt-1"><AnimatedNumber value={bestNet.net} prefix="₹" /><span className="text-sm font-sans font-medium text-white/75"> /{t("qtl after transport")}</span></p>
                    <p className="relative text-xs text-white/70 mt-1">{bestNet.distanceKm != null ? t("about {{km}} km away", { km: bestNet.distanceKm }) : bestNet.district} · {t("quoted ₹{{price}}/qtl", { price: Number(bestNet.priceQtl).toLocaleString("en-IN") })}</p>
                  </motion.div>
                )}

                <div className="flex flex-wrap items-center gap-4 rounded-3xl bg-paper border border-slate-200/80 shadow-soft p-4">
                  <div className="flex-1 min-w-[190px]">
                    <p className="text-[11px] text-slate-500 flex justify-between"><span>{t("Transport cost (assumption)")}</span><span className="font-bold text-slate-800">₹{transport.toFixed(1)} / {t("qtl")} / {t("km")}</span></p>
                    <input type="range" min="0.2" max="2" step="0.1" value={transport} onChange={(e) => setTransport(parseFloat(e.target.value))} className="w-full accent-emerald-600 mt-1" />
                  </div>
                  <Segmented layoutId="sort-seg" size="sm" value={sortBy} onChange={setSortBy} options={[["near", t("Nearest")], ["net", t("Best net price")]]} />
                </div>

                <div className="grid lg:grid-cols-2 gap-3 sm:gap-4">
                  <AnimatePresence initial={false}>
                    {sortedPrices.map((p, i) => (
                      <motion.div key={`${p.mandiName}-${p.district}`} layout initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: i * 0.04, type: "spring", stiffness: 300, damping: 30 }}>
                        <PriceCard
                          p={p} index={i} crop={crop} maxNet={maxNet}
                          isNearest={p === nearest} isBest={p === bestNet}
                          inArea={!!(p.district && loc?.district && p.district.toLowerCase() === loc.district.toLowerCase())}
                          areaLabel={place ? t("In {{district}}", { district: td(loc.district) }) : t("In your district")}
                        />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
                <p className="text-[11px] text-slate-400">{t("Net = quoted price minus transport at the rate above x approximate distance. Use it to compare markets, not as an exact sale offer.")}</p>
              </>
            )}

            <PriceTrend crop={crop} loc={loc} />

            <Button variant="soft" onClick={() => setSubscribed(true)} disabled={subscribed} icon={Bell} className="w-full">
              {subscribed ? t("Subscribed ✓") : t("mandi.alert_me")}
            </Button>

            <div className="pt-2">
              <MarketBoard location={loc} myCrops={allCrops} heading={areaName ? t("Everything reported in {{area}}", { area: areaName }) : t("Everything reported in your area")} />
            </div>
          </motion.div>
        ) : activeTab === "board" ? (
          <motion.div key="board" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
            <MarketBoard location={user?.location} myCrops={allCrops} />
          </motion.div>
        ) : activeTab === "profit" ? (
          <motion.div key="profit" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-5">
            {allCrops.length > 0 && (
              <CropLeaderboard crops={allCrops} location={user?.location} acres={Number(user?.landAcres) || 1} onPick={setCrop} selected={crop} />
            )}
            <ProfitSimulator
              crops={allCrops}
              crop={crop}
              onCropChange={setCrop}
              defaultAcres={user?.landAcres}
              prices={prices}
              stateAvg={stateAvg}
              state={loc?.state}
              place={place}
              onPlace={setPlace}
              areaName={[user?.location?.city && user.location.city !== user.location.district ? user.location.city : null, user?.location?.district].filter(Boolean).join(", ")}
            />
          </motion.div>
        ) : (
          <motion.div key="diversify" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-4">
            <p className="text-xs text-slate-500">{t("mandi.based_on_profile")}. {t("Amounts are indicative planning estimates sized to your land and income band, not guaranteed earnings; confirm with your local KVK or bank before investing.")}</p>
            <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
              {options
                ? options.map((opt, idx) => <DiversifyCard key={opt.id} opt={opt} index={idx} open={openId === opt.id} onToggle={() => setOpenId(openId === opt.id ? null : opt.id)} />)
                : Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
