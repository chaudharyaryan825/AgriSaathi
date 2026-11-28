import { lazy, Suspense } from "react";
import { motion } from "framer-motion";
import { Droplets } from "lucide-react";
import Card from "./Card";
import Skeleton from "./Skeleton";
import { Eyebrow } from "./ui";
import { useT } from "../i18n";

const TempChart = lazy(() => import("./charts/TempChart"));

const codeIcon = (c) => c == null ? "•" : c === 0 ? "☀️" : c <= 3 ? "⛅" : c <= 48 ? "🌫️" : c <= 67 ? "🌧️" : c <= 77 ? "❄️" : c <= 82 ? "🌦️" : "⛈️";

/** 7-day outlook: temperature curves on top, one tile per day (icon, range bar, rain chance) below. */
export default function ForecastStrip({ forecast }) {
  const { t, hi: hiOn } = useT();
  const locale = hiOn ? "hi-IN" : "en-IN";
  const days = (forecast || []).slice(0, 7);
  if (!days.length) return null;
  const lo = Math.min(...days.map((d) => d.minC));
  const hi = Math.max(...days.map((d) => d.maxC));
  const span = Math.max(1, hi - lo);
  const chartData = days.map((d) => ({
    day: new Date(`${d.date}T00:00:00`).toLocaleDateString(locale, { weekday: "short" }),
    max: Math.round(d.maxC), min: Math.round(d.minC), rain: d.precipitationProbabilityPct ?? 0,
  }));

  return (
    <Card>
      <div className="flex items-center justify-between">
        <Eyebrow>{t("7-day forecast")}</Eyebrow>
        <div className="flex items-center gap-3 text-[11px] text-slate-500">
          <span className="flex items-center gap-1"><i className="w-2 h-2 rounded-full bg-amber-500" /> {t("High")}</span>
          <span className="flex items-center gap-1"><i className="w-2 h-2 rounded-full bg-sky-500" /> {t("Low")}</span>
        </div>
      </div>
      <div className="mt-2 -mx-1">
        <Suspense fallback={<Skeleton className="h-[150px] w-full" />}><TempChart data={chartData} /></Suspense>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1.5 sm:gap-2">
        {days.map((d, i) => {
          const top = ((hi - d.maxC) / span) * 100;
          const height = Math.max(14, ((d.maxC - d.minC) / span) * 100);
          const rain = d.precipitationProbabilityPct ?? 0;
          return (
            <motion.div
              key={d.date}
              initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              transition={{ delay: 0.05 * i }} whileHover={{ y: -4 }}
              className={`rounded-2xl p-1.5 sm:p-2 text-center border transition-colors ${rain >= 60 ? "bg-sky-50 border-sky-100" : "bg-slate-50 border-slate-100 hover:bg-emerald-50/60"}`}
            >
              <p className="text-[10px] font-semibold text-slate-500">{new Date(`${d.date}T00:00:00`).toLocaleDateString(locale, { weekday: "short" })}</p>
              <p className="text-base my-0.5">{codeIcon(d.weatherCode)}</p>
              <p className="text-xs font-bold text-slate-800">{Math.round(d.maxC)}°</p>
              <div className="relative mx-auto my-1 h-14 w-1.5 rounded-full bg-slate-200">
                <motion.div className="absolute w-full rounded-full bg-gradient-to-b from-amber-400 to-sky-400" initial={{ height: 0, top: "50%" }} whileInView={{ height: `${height}%`, top: `${top}%` }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.2 + i * 0.06, ease: "easeOut" }} />
              </div>
              <p className="text-[10px] text-slate-500">{Math.round(d.minC)}°</p>
              <p className="mt-1 flex items-center justify-center gap-0.5 text-[10px] font-semibold text-sky-700"><Droplets size={9} />{rain}%</p>
            </motion.div>
          );
        })}
      </div>
    </Card>
  );
}
