import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useT } from "../../i18n";

function Tip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return <TipBody row={row} label={label} />;
}

function TipBody({ row, label }) {
  const { t } = useT();
  return (
    <div className="rounded-xl bg-forest-950 text-white text-xs px-3 py-2 shadow-lift">
      <p className="font-semibold">{label}</p>
      <p className="text-amber-200">{t("High")} {row.max}°C</p>
      <p className="text-sky-200">{t("Low")} {row.min}°C</p>
      <p className="text-lime-200">{t("Rain chance {{pct}}%", { pct: row.rain })}</p>
    </div>
  );
}

/** 7-day high/low temperature curves (real forecast values). Loaded lazily so the first paint stays light. */
export default function TempChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={150}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
        <defs>
          <linearGradient id="tc-max" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f2a33a" stopOpacity="0.55" /><stop offset="1" stopColor="#f2a33a" stopOpacity="0.02" /></linearGradient>
          <linearGradient id="tc-min" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5aa9d6" stopOpacity="0.45" /><stop offset="1" stopColor="#5aa9d6" stopOpacity="0.02" /></linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="#e9e3d3" strokeDasharray="3 4" />
        <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#7b7567" }} />
        <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#7b7567" }} unit="°" width={44} />
        <Tooltip content={<Tip />} cursor={{ stroke: "#96c223", strokeWidth: 1, strokeDasharray: "4 4" }} />
        <Area type="monotone" dataKey="max" stroke="#d98a1c" strokeWidth={2.5} fill="url(#tc-max)" animationDuration={1100} dot={{ r: 3, fill: "#d98a1c", strokeWidth: 0 }} />
        <Area type="monotone" dataKey="min" stroke="#3f8fc0" strokeWidth={2.5} fill="url(#tc-min)" animationDuration={1300} dot={{ r: 3, fill: "#3f8fc0", strokeWidth: 0 }} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
