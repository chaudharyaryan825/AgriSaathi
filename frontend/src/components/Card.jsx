import { motion } from "framer-motion";

const TONES = {
  default: "bg-paper border-slate-200/80 shadow-soft",
  green: "bg-gradient-to-br from-emerald-50 via-paper to-lime-50 border-emerald-200/80 shadow-soft",
  accent: "bg-gradient-to-br from-amber-50 to-paper border-amber-200 shadow-soft",
  dark: "bg-forest-deep text-white border-forest-700 shadow-lift",
  glass: "glass-light shadow-soft",
  flat: "bg-slate-100/70 border-slate-200/70",
};

/** Base surface. `onClick` makes it a lifting, tappable card; it reveals itself once scrolled into view. */
export default function Card({ children, className = "", tone = "default", onClick, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-30px" }}
      transition={{ duration: 0.45, delay: Math.min(delay, 0.5), ease: [0.22, 1, 0.36, 1] }}
      whileHover={onClick ? { y: -4 } : undefined}
      whileTap={onClick ? { scale: 0.985 } : undefined}
      onClick={onClick}
      className={`rounded-3xl border p-4 sm:p-5 transition-shadow ${onClick ? "cursor-pointer hover:shadow-lift" : ""} ${TONES[tone] || TONES.default} ${className}`}
    >
      {children}
    </motion.div>
  );
}
