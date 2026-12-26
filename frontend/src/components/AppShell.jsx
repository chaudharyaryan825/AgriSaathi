import { Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { Mic } from "lucide-react";
import { useT } from "../i18n";
import VoiceAssistant from "./VoiceAssistant";
import { Suspense, useEffect, useRef, useState } from "react";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import BottomNav from "./BottomNav";
import { getWeather, searchLocations } from "../api/services/weatherService";
import { useUser } from "../context/UserContext";

export default function AppShell() {
  const { user } = useUser();
  const { t } = useT();
  const [weather, setWeather] = useState(null);
  const location = useLocation();
  const [assistantOpen, setAssistantOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });

  // Weather depends only on the farm's location: a language switch or other profile save must not reload (and blank) it.
  const loc = user?.location;
  const locKey = user ? [loc?.lat, loc?.lng, loc?.city, loc?.district, loc?.state].join("|") : "";
  const [refresh, setRefresh] = useState(0);
  const loadedAt = useRef(0);
  const failed = useRef(false);

  // Coming back to the tab: reload if the last attempt failed or the data is older than 30 minutes (no manual reload needed).
  // Fetch every page's code in the background so switching pages never waits on the network.
  useEffect(() => {
    const id = setTimeout(() => {
      [() => import("../pages/Dashboard"), () => import("../pages/CropAdvisor"), () => import("../pages/MandiDiversification"),
       () => import("../pages/SeedAdvisor"), () => import("../pages/Profile"), () => import("../pages/Schemes")]
        .forEach((load) => load().catch(() => {}));
    }, 1500);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState !== "visible" || !locKey) return;
      if (failed.current || Date.now() - loadedAt.current > 30 * 60 * 1000) setRefresh((n) => n + 1);
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", onVisible);
    return () => { document.removeEventListener("visibilitychange", onVisible); window.removeEventListener("online", onVisible); };
  }, [locKey]);

  useEffect(() => {
    let active = true;
    async function loadWeather(attempt = 1) {
      if (attempt === 1 && !loadedAt.current) setWeather(null);
      try {
        let lat = user?.location?.lat;
        let lng = user?.location?.lng;
        const place = user?.location?.city || user?.location?.district || user?.location?.state;
        if (lat == null || lng == null) {
          // The geocoder matches place names only ("Bareilly"), so search the name and pick the match in the farmer's state.
          const district = user?.location?.district;
          let matches = place ? await searchLocations(place) : [];
          if (!matches.length && district && district !== place) matches = await searchLocations(district);
          // Same village name can exist in two districts, so prefer the farmer's own district.
          const best = matches.find((m) => m.state === user?.location?.state && m.district === district)
            || matches.find((m) => m.state === user?.location?.state) || matches[0];
          if (best) { lat = best.lat; lng = best.lng; }
        }
        if (lat == null || lng == null) {
          if (place) { if (active) setWeather({ error: "Could not find weather for {{place}}. Update your city or district in your farm profile.", errorVars: { place } }); return; }
          lat = 28.6139; lng = 77.2090;
        }
        const result = await getWeather(lat, lng);
        if (!active) return;
        if (result?.tempC == null) throw new Error("no temperature in the weather response");
        failed.current = false;
        loadedAt.current = Date.now();
        setWeather({ ...result, location: place ? `${place}${user?.location?.state ? `, ${user.location.state}` : ""}` : "New Delhi", source: "Open-Meteo" });
      } catch {
        if (!active) return;
        // one quiet retry before showing an error (a slow first request is common on a cold server)
        if (attempt === 1) { setTimeout(() => { if (active) loadWeather(2); }, 3000); return; }
        failed.current = true;
        setWeather((w) => (w && !w.error ? w : { error: "Weather data is temporarily unavailable" }));
      }
    }
    if (locKey) loadWeather();
    return () => { active = false; };
  }, [locKey, refresh]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="min-h-screen bg-mesh flex relative">
      <motion.div style={{ scaleX: progress }} className="fixed top-0 left-0 right-0 h-[3px] z-[60] origin-left bg-gradient-to-r from-emerald-500 via-lime-400 to-lime-300" />
      <div className="pointer-events-none fixed -top-24 right-[-80px] w-96 h-96 rounded-full bg-lime-300/25 blur-3xl animate-blob" />
      <div className="pointer-events-none fixed bottom-[-120px] left-1/3 w-96 h-96 rounded-full bg-clay-200/30 blur-3xl animate-blob" style={{ animationDelay: "-8s" }} />
      <Sidebar />
      <div className="flex-1 min-w-0 flex flex-col relative z-10">
        <TopBar weather={weather} />
        <main className="flex-1 pb-28 sm:pb-12 px-4 sm:px-8 lg:px-10 pt-5 sm:pt-9 max-w-6xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <Suspense fallback={<div className="py-24 flex justify-center gap-1.5" role="status">{[0, 1, 2].map((i) => <span key={i} className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />)}</div>}>
                <Outlet context={{ weather, openAssistant: () => setAssistantOpen(true) }} />
              </Suspense>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <BottomNav />
      <AnimatePresence>
        {!assistantOpen && (
          <motion.button
            initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }} whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }}
            onClick={() => setAssistantOpen(true)} aria-label={t("Ask AgriSaathi")}
            className="fixed z-40 right-4 bottom-24 sm:right-8 sm:bottom-8 w-14 h-14 rounded-full bg-gradient-to-br from-lime-300 to-emerald-500 text-forest-950 shadow-[0_14px_34px_-8px_rgb(23_92_60/0.75)] flex items-center justify-center animate-pulse-ring"
          >
            <Mic size={23} />
          </motion.button>
        )}
      </AnimatePresence>
      <VoiceAssistant open={assistantOpen} onClose={() => setAssistantOpen(false)} user={user} weather={weather} />
    </div>
  );
}
