import { motion } from "framer-motion";

/** A single swaying wheat ear (original illustration). */
export default function WheatStalk({ height = 120, color = "#cbec66", stem = "#96c223", delay = 0, className = "" }) {
  const grains = [0, 1, 2, 3, 4, 5];
  return (
    <motion.svg
      viewBox="0 0 40 120" height={height} className={className} aria-hidden="true" style={{ transformOrigin: "50% 100%" }}
      animate={{ rotate: [-3, 3, -3] }} transition={{ duration: 5 + delay, repeat: Infinity, ease: "easeInOut", delay }}
    >
      <path d="M20 120 C20 90 21 60 20 30" stroke={stem} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      {grains.map((i) => (
        <g key={i}>
          <ellipse cx="14" cy={32 + i * 9} rx="4.2" ry="8" fill={color} transform={`rotate(-28 14 ${32 + i * 9})`} />
          <ellipse cx="26" cy={36 + i * 9} rx="4.2" ry="8" fill={color} transform={`rotate(28 26 ${36 + i * 9})`} />
        </g>
      ))}
      <ellipse cx="20" cy="18" rx="4" ry="9" fill={color} />
      <path d="M20 8 L20 -2" stroke={stem} strokeWidth="1.4" strokeLinecap="round" />
    </motion.svg>
  );
}
