import { motion } from "framer-motion";

/** Shared form-control classes so every input in the app looks the same. */
export const inputCls =
  "w-full min-h-[46px] rounded-xl border border-slate-200 bg-paper px-3.5 text-sm text-slate-800 placeholder:text-slate-400 " +
  "shadow-[inset_0_1px_2px_rgb(28_27_24/0.04)] transition focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15";

export function Eyebrow({ children, className = "" }) {
  return <p className={`text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-700 ${className}`}>{children}</p>;
}

const CHIP_TONES = {
  forest: "bg-emerald-50 text-emerald-800 border-emerald-200",
  lime: "bg-lime-100 text-lime-800 border-lime-200",
  sage: "bg-sage-100 text-sage-700 border-sage-200",
  amber: "bg-amber-50 text-amber-800 border-amber-200",
  clay: "bg-clay-50 text-clay-700 border-clay-200",
  sky: "bg-sky-50 text-sky-800 border-sky-200",
  rose: "bg-rose-50 text-rose-700 border-rose-200",
  violet: "bg-violet-50 text-violet-700 border-violet-200",
  neutral: "bg-slate-100 text-slate-600 border-slate-200",
  dark: "bg-white/10 text-white border-white/20",
};

export function Chip({ tone = "forest", icon: Icon, children, className = "" }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${CHIP_TONES[tone] || CHIP_TONES.forest} ${className}`}>
      {Icon && <Icon size={11} />}
      {children}
    </span>
  );
}

const BTN = {
  primary: "bg-gradient-to-b from-emerald-600 to-emerald-700 text-white shadow-[0_8px_20px_-8px_rgb(23_92_60/0.7)] hover:from-emerald-500 hover:to-emerald-700 btn-shine",
  lime: "bg-gradient-to-b from-lime-300 to-lime-400 text-forest-950 shadow-[0_8px_20px_-8px_rgb(150_194_35/0.7)] hover:from-lime-200 hover:to-lime-400 btn-shine",
  secondary: "bg-paper text-slate-700 border border-slate-200 hover:border-emerald-300 hover:text-emerald-800 shadow-soft",
  soft: "bg-emerald-50 text-emerald-800 border border-emerald-100 hover:bg-emerald-100",
  ghost: "bg-transparent text-slate-600 hover:bg-slate-100",
  danger: "bg-rose-600 text-white hover:bg-rose-700",
  outlineDanger: "bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100",
};

export function Button({ variant = "primary", icon: Icon, iconRight: IconRight, className = "", children, ...props }) {
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 min-h-[48px] text-sm font-semibold transition-colors touch-manipulation disabled:opacity-60 disabled:pointer-events-none ${BTN[variant] || BTN.primary} ${className}`}
      {...props}
    >
      {Icon && <Icon size={17} />}
      {children}
      {IconRight && <IconRight size={17} />}
    </motion.button>
  );
}

const NOTICE = {
  info: { box: "bg-sky-50/80 border-sky-200", bar: "bg-sky-400", icon: "text-sky-600", title: "text-sky-900" },
  warn: { box: "bg-amber-50/80 border-amber-200", bar: "bg-amber-400", icon: "text-amber-600", title: "text-amber-900" },
  good: { box: "bg-emerald-50/80 border-emerald-200", bar: "bg-emerald-500", icon: "text-emerald-600", title: "text-emerald-900" },
  neutral: { box: "bg-slate-100/80 border-slate-200", bar: "bg-slate-400", icon: "text-slate-500", title: "text-slate-800" },
};

/** Banner with a coloured spine: used for explanations ("not reported today", "state average"...). */
export function Notice({ tone = "info", icon: Icon, title, children, className = "" }) {
  const n = NOTICE[tone] || NOTICE.info;
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`relative overflow-hidden rounded-2xl border pl-5 pr-4 py-3 ${n.box} ${className}`}>
      <span className={`absolute left-0 inset-y-0 w-1.5 ${n.bar}`} />
      <div className="flex gap-2.5">
        {Icon && <Icon size={18} className={`mt-0.5 shrink-0 ${n.icon}`} />}
        <div className="min-w-0 text-sm text-slate-700">
          {title && <p className={`font-semibold ${n.title}`}>{title}</p>}
          <div className={title ? "text-xs mt-1 text-slate-600" : ""}>{children}</div>
        </div>
      </div>
    </motion.div>
  );
}

/** Sliding-pill segmented control (used for tabs and sort toggles). */
export function Segmented({ value, onChange, options, layoutId, size = "md", className = "" }) {
  return (
    <div className={`flex gap-1 rounded-2xl bg-slate-100/90 border border-slate-200/70 p-1 ${className}`} role="tablist">
      {options.map(([key, label]) => {
        const active = value === key;
        return (
          <button
            key={key}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(key)}
            className={`relative flex-1 sm:flex-none whitespace-nowrap rounded-xl font-semibold transition-colors touch-manipulation ${
              size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 sm:px-5 py-2.5 min-h-[44px] text-sm"
            } ${active ? "text-emerald-800" : "text-slate-500 hover:text-slate-700"}`}
          >
            {active && (
              <motion.span layoutId={layoutId} className="absolute inset-0 rounded-xl bg-paper shadow-soft border border-slate-200/60" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
            )}
            <span className="relative">{label}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Horizontally scrolling selectable pills (crop pickers). */
/** `format` turns an item value into its label (e.g. a translation); the value passed to onChange stays the same. */
export function PillRow({ items, value, onChange, className = "", format }) {
  return (
    <div className={`flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 no-scrollbar ${className}`}>
      {items.map((c) => {
        const active = value === c;
        return (
          <motion.button
            key={c}
            whileTap={{ scale: 0.95 }}
            onClick={() => onChange(c)}
            className={`shrink-0 px-4 py-2 min-h-[40px] rounded-full text-sm font-semibold border transition-colors touch-manipulation ${
              active ? "bg-forest-800 border-forest-800 text-white shadow-[0_6px_16px_-6px_rgb(15_28_20/0.6)]" : "bg-paper border-slate-200 text-slate-600 hover:border-emerald-300 hover:text-emerald-800"
            }`}
          >
            {format ? format(c) : c}
          </motion.button>
        );
      })}
    </div>
  );
}

export function IconBadge({ icon: Icon, tone = "forest", size = 44, className = "" }) {
  const tones = {
    forest: "from-emerald-50 to-emerald-100 text-emerald-700",
    lime: "from-lime-100 to-lime-200 text-lime-800",
    clay: "from-clay-50 to-clay-100 text-clay-600",
    sky: "from-sky-50 to-sky-100 text-sky-700",
    amber: "from-amber-50 to-amber-100 text-amber-700",
    dark: "from-forest-700 to-forest-800 text-lime-300",
  };
  return (
    <div style={{ width: size, height: size }} className={`shrink-0 rounded-2xl bg-gradient-to-br flex items-center justify-center shadow-sm ${tones[tone] || tones.forest} ${className}`}>
      <Icon size={Math.round(size * 0.45)} />
    </div>
  );
}
