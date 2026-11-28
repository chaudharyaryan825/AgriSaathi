import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useT } from "../../i18n";

const fmt = (n) => `₹${Math.round(n).toLocaleString("en-IN")}`;

function Tip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return <TipBody p={p} />;
}

function TipBody({ p }) {
  const { t } = useT();
  return (
    <div className="rounded-xl bg-forest-950 text-white text-xs px-3 py-2 shadow-lift">
      <p className="font-semibold">{p.label}</p>
      <p className="text-lime-200">{t("Average {{price}}/qtl", { price: fmt(p.avgModal) })}</p>
    </div>
  );
}

/** Daily average mandi price for a crop in a district (saved snapshots). Lazy loaded. */
export default function TrendChart({ points }) {
  const { hi: hiOn } = useT();
  const data = points.map((p) => ({ ...p, label: new Date(`${p.date}T00:00:00`).toLocaleDateString(hiOn ? "hi-IN" : "en-IN", { day: "numeric", month: "short" }) }));
  const vals = data.map((d) => d.avgModal);
  const lo = Math.min(...vals), hi = Math.max(...vals);
  const pad = Math.max(1, (hi - lo) * 0.25);
  return (
    <ResponsiveContainer width="100%" height={170}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
        <defs>
          <linearGradient id="tr-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#43a977" stopOpacity="0.5" /><stop offset="1" stopColor="#cbec66" stopOpacity="0.04" /></linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="#e9e3d3" strokeDasharray="3 4" />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#7b7567" }} />
        <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#7b7567" }} width={56} domain={[Math.floor(lo - pad), Math.ceil(hi + pad)]} tickFormatter={fmt} />
        <Tooltip content={<Tip />} cursor={{ stroke: "#96c223", strokeWidth: 1, strokeDasharray: "4 4" }} />
        <Area type="monotone" dataKey="avgModal" stroke="#1a7349" strokeWidth={2.8} fill="url(#tr-fill)" animationDuration={1200} dot={{ r: 3.5, fill: "#1a7349", strokeWidth: 0 }} activeDot={{ r: 6, fill: "#96c223", stroke: "#fff", strokeWidth: 2 }} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
