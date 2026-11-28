import { lazy, Suspense, useEffect, useState } from "react";

import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import Card from "./Card";
import Skeleton from "./Skeleton";
import { Eyebrow } from "./ui";
import { getPriceHistory } from "../api/services/mandiService";
import { useT } from "../i18n";

const TrendChart = lazy(() => import("./charts/TrendChart"));
const inr = (n) => `₹${Math.round(n).toLocaleString("en-IN")}`;

/** Average modal price per day for the crop in the farmer's district, from the app's saved snapshots. */
export default function PriceTrend({ crop, loc }) {
  const [data, setData] = useState(undefined); // undefined = loading, null = unavailable
  const { t, td, hi: hiOn } = useT();
  const dayLabel = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString(hiOn ? "hi-IN" : "en-IN", { day: "numeric", month: "short" });

  useEffect(() => {
    if (!crop || !loc?.district) return;
    let on = true;
    setData(undefined);
    getPriceHistory(crop, loc.district, loc.state, 10)
      .then((d) => { if (on) setData(d); })
      .catch(() => { if (on) setData(null); });
    return () => { on = false; };
  }, [crop, loc?.district, loc?.state]);

  if (data === undefined || data === null) return null;
  const pts = data.points || [];

  if (pts.length < 2) {
    return (
      <Card>
        <Eyebrow>{t("Price trend · {{crop}} in {{district}}", { crop: td(crop), district: data.district })}</Eyebrow>
        <p className="text-sm text-slate-600 mt-2">{td(data.note)}</p>
        {pts.length === 1 && <p className="text-xs text-slate-500 mt-1">{t("Saved so far: {{day}}, average {{price}} per quintal.", { day: dayLabel(pts[0].date), price: inr(pts[0].avgModal) })}</p>}
      </Card>
    );
  }

  const vals = pts.map((p) => p.avgModal);
  const lo = Math.min(...vals), hi = Math.max(...vals);
  const first = pts[0].avgModal, last = pts[pts.length - 1].avgModal;
  const change = first ? ((last - first) / first) * 100 : 0;
  const up = change > 0.5, down = change < -0.5;
  const Icon = up ? TrendingUp : down ? TrendingDown : Minus;

  return (
    <Card>
      <div className="flex items-start justify-between gap-2">
        <div>
          <Eyebrow>{t("Price trend · {{crop}} in {{district}}", { crop: td(crop), district: data.district })}</Eyebrow>
          <p className="text-[11px] text-slate-400 mt-0.5">{t("Average of the district's markets, {{n}} days saved ({{from}} to {{to}})", { n: pts.length, from: dayLabel(pts[0].date), to: dayLabel(pts[pts.length - 1].date) })}</p>
        </div>
        <span className={`shrink-0 flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full ${up ? "bg-emerald-100 text-emerald-700" : down ? "bg-rose-100 text-rose-700" : "bg-slate-100 text-slate-600"}`}>
          <Icon size={12} /> {change > 0 ? "+" : ""}{change.toFixed(1)}%
        </span>
      </div>
      <div className="mt-3 -mx-1"><Suspense fallback={<Skeleton className="h-[170px] w-full" />}><TrendChart points={pts} /></Suspense></div>
      <div className="flex justify-between text-[11px] text-slate-500 mt-1">
        <span>{dayLabel(pts[0].date)}: {inr(first)}</span>
        <span>{t("Low {{lo}} · High {{hi}}", { lo: inr(lo), hi: inr(hi) })}</span>
        <span>{dayLabel(pts[pts.length - 1].date)}: {inr(last)}</span>
      </div>
    </Card>
  );
}
