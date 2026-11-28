import { motion } from "framer-motion";
import { Droplets, Wind, Thermometer, MapPin } from "lucide-react";
import AnimatedNumber from "./AnimatedNumber";
import FieldScene from "./art/FieldScene";
import { useT } from "../i18n";

function sceneFor(weather) {
  const cond = (weather?.condition || "").toLowerCase();
  const hour = Number((weather?.observedAt || "").slice(11, 13));
  const night = !Number.isNaN(hour) && (hour >= 19 || hour < 6);
  if (cond.includes("thunder")) return { kind: "storm", night, grad: "from-slate-800 via-forest-900 to-indigo-950" };
  if (cond.includes("rain") || cond.includes("drizzle")) return { kind: "rain", night, grad: "from-slate-700 via-teal-800 to-forest-950" };
  if (cond.includes("fog")) return { kind: "fog", night, grad: "from-slate-500 via-teal-700 to-forest-900" };
  if (cond.includes("cloud")) return { kind: "cloud", night, grad: night ? "from-slate-800 via-indigo-950 to-forest-950" : "from-teal-600 via-emerald-700 to-forest-900" };
  return { kind: "clear", night, grad: night ? "from-indigo-950 via-forest-900 to-forest-950" : "from-amber-400 via-emerald-600 to-forest-800" };
}

function Sky({ kind, night }) {
  const stars = [[8, 14], [22, 40], [64, 12], [80, 34], [46, 24], [92, 10], [34, 8]];
  return (
    <div className="absolute right-3 top-2 w-44 h-36 pointer-events-none select-none" aria-hidden="true">
      {night && kind === "clear" && stars.map(([x, y], i) => (
        <span key={i} className="absolute w-1.5 h-1.5 rounded-full bg-white animate-twinkle" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * 0.4}s` }} />
      ))}
      {kind === "clear" && !night && (
        <div className="absolute right-4 top-4 animate-spin-slow">
          <svg width="92" height="92" viewBox="0 0 84 84">
            <circle cx="42" cy="42" r="19" fill="#fff3a8" />
            {Array.from({ length: 12 }).map((_, i) => <line key={i} x1="42" y1="7" x2="42" y2="18" stroke="#fff3a8" strokeWidth="4" strokeLinecap="round" transform={`rotate(${i * 30} 42 42)`} />)}
          </svg>
        </div>
      )}
      {kind === "clear" && night && (
        <div className="absolute right-6 top-5 animate-float"><svg width="68" height="68" viewBox="0 0 64 64"><path d="M44 8a26 26 0 1 0 12 40A22 22 0 0 1 44 8z" fill="#fde68a" /></svg></div>
      )}
      {(kind === "cloud" || kind === "rain" || kind === "storm" || kind === "fog") && (
        <>
          <div className="absolute right-2 top-5 animate-drift"><svg width="124" height="66" viewBox="0 0 120 64"><path d="M30 54a18 18 0 0 1 2-36 24 24 0 0 1 46-4 20 20 0 0 1 12 40z" fill="rgba(255,255,255,.85)" /></svg></div>
          <div className="absolute right-20 top-1 animate-drift" style={{ animationDelay: "-4s" }}><svg width="72" height="42" viewBox="0 0 120 64"><path d="M30 54a18 18 0 0 1 2-36 24 24 0 0 1 46-4 20 20 0 0 1 12 40z" fill="rgba(255,255,255,.5)" /></svg></div>
        </>
      )}
      {(kind === "rain" || kind === "storm") && [24, 44, 64, 84].map((x, i) => (
        <span key={i} className="absolute w-0.5 h-4 rounded bg-sky-200" style={{ left: `${x + 22}px`, top: "64px", animation: `fall 1s linear ${i * 0.22}s infinite` }} />
      ))}
    </div>
  );
}

/** The dashboard's top card: live conditions over an animated sky and a layered field illustration. */
export default function WeatherHero({ weather, name, greeting }) {
  const { t, td } = useT();
  const loading = !weather;
  const ok = weather && !weather.error && weather.tempC != null;
  const scene = sceneFor(weather);

  return (
    <motion.section
      initial={{ opacity: 0, scale: 0.985 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={`relative overflow-hidden rounded-[2rem] p-5 sm:p-8 text-white shadow-lift bg-gradient-to-br ${ok ? scene.grad : "from-emerald-800 via-emerald-700 to-forest-900"} bg-flow min-h-[260px] sm:min-h-[300px]`}
    >
      <div className="absolute inset-x-0 bottom-0 h-36 sm:h-44 opacity-90 [mask-image:linear-gradient(to_top,black_55%,transparent)]">
        <FieldScene parallax="mouse" tone="dusk" className="w-full h-full" />
      </div>
      {ok && <Sky kind={scene.kind} night={scene.night} />}

      <div className="relative">
        <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="text-sm text-white/75 font-medium">{greeting}</motion.p>
        <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }} className="font-display text-3xl sm:text-5xl font-bold mt-0.5 tracking-tight">
          {name || t("Farmer")}
        </motion.h1>

        {loading && <div className="mt-6 h-20 w-44 shimmer rounded-2xl opacity-30" />}
        {weather?.error && <p className="mt-4 text-sm text-white/90 max-w-md">{t(weather.error, weather.errorVars)}</p>}

        {ok && (
          <>
            <div className="mt-5 flex items-end gap-4">
              <p className="font-display text-7xl sm:text-8xl font-bold leading-none tracking-tighter">
                <AnimatedNumber value={Math.round(weather.tempC)} suffix="°" />
              </p>
              <div className="pb-2">
                <p className="text-lg font-semibold">{td(weather.condition)}</p>
                <p className="text-xs text-white/70 flex items-center gap-1"><MapPin size={11} /> {weather.location}</p>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-2 text-xs font-medium">
              <span className="glass-dark rounded-full px-3 py-1.5 flex items-center gap-1.5"><Droplets size={13} /> {t("{{pct}}% humidity", { pct: weather.humidityPct ?? "—" })}</span>
              <span className="glass-dark rounded-full px-3 py-1.5 flex items-center gap-1.5"><Wind size={13} /> {weather.windKph ?? "—"} {t("km/h")}</span>
              {weather.feelsLikeC != null && <span className="glass-dark rounded-full px-3 py-1.5 flex items-center gap-1.5"><Thermometer size={13} /> {t("feels {{deg}}°", { deg: Math.round(weather.feelsLikeC) })}</span>}
            </div>
          </>
        )}
      </div>
    </motion.section>
  );
}
