import { motion } from "framer-motion";

/** A small sprouting sprig: stem with leaves (original illustration). */
export default function LeafSprig({ size = 90, color = "#43a977", accent = "#cbec66", className = "" }) {
  const leaf = (x, y, r, fill) => (
    <path d="M0 0 C10 -6 22 -4 28 6 C20 14 8 12 0 0Z" transform={`translate(${x} ${y}) rotate(${r})`} fill={fill} />
  );
  return (
    <motion.svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-hidden="true"
      initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.8, ease: "easeOut" }}>
      <path d="M50 96 C50 70 52 50 50 22" stroke={color} strokeWidth="3" fill="none" strokeLinecap="round" />
      {leaf(50, 70, -30, color)}
      {leaf(50, 56, 205, accent)}
      {leaf(50, 42, -35, accent)}
      {leaf(50, 30, 200, color)}
      <circle cx="50" cy="18" r="5" fill={accent} />
    </motion.svg>
  );
}
