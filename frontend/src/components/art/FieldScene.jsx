import { useRef } from "react";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";

/**
 * Layered farmland landscape drawn in SVG (original artwork, no external images).
 * parallax="mouse": layers shift gently with the pointer; "scroll": layers drift as the page scrolls; "none": static.
 * tone: "day" (warm sunrise) | "dusk" (deep forest, for dark hero panels).
 */
export default function FieldScene({ parallax = "none", tone = "day", className = "" }) {
  const ref = useRef(null);
  const mx = useMotionValue(0);
  const smooth = useSpring(mx, { stiffness: 60, damping: 18 });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });

  const far = useTransform(parallax === "scroll" ? scrollYProgress : smooth, parallax === "scroll" ? [0, 1] : [-1, 1], parallax === "scroll" ? [10, -10] : [-6, 6]);
  const mid = useTransform(parallax === "scroll" ? scrollYProgress : smooth, parallax === "scroll" ? [0, 1] : [-1, 1], parallax === "scroll" ? [20, -20] : [-14, 14]);
  const near = useTransform(parallax === "scroll" ? scrollYProgress : smooth, parallax === "scroll" ? [0, 1] : [-1, 1], parallax === "scroll" ? [34, -34] : [-26, 26]);
  const useAxis = parallax === "scroll" ? "y" : "x";

  const dusk = tone === "dusk";
  const sky = dusk ? ["#0f1c14", "#1f4a34"] : ["#fff4d6", "#f6e3b0"];
  const sun = dusk ? "#cbec66" : "#f6b93b";
  const hill1 = dusk ? "#1d4a34" : "#cfe3c2";
  const hill2 = dusk ? "#17432e" : "#a9cf9a";
  const hill3 = dusk ? "#123c2a" : "#7fb67e";
  const field = dusk ? "#0f3322" : "#4f9a62";
  const row = dusk ? "#2f7a55" : "#9fd18f";

  const rows = Array.from({ length: 15 }, (_, i) => i);

  return (
    <div ref={ref} className={className} onMouseMove={parallax === "mouse" ? (e) => { const r = e.currentTarget.getBoundingClientRect(); mx.set(((e.clientX - r.left) / r.width - 0.5) * 2); } : undefined}>
      <svg viewBox="0 0 800 320" preserveAspectRatio="xMidYMax slice" className="w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id="fs-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky[0]} /><stop offset="1" stopColor={sky[1]} /></linearGradient>
          <radialGradient id="fs-sun" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor={sun} stopOpacity="0.95" /><stop offset="1" stopColor={sun} stopOpacity="0" /></radialGradient>
          <linearGradient id="fs-field" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={field} /><stop offset="1" stopColor={dusk ? "#0b2a1b" : "#2f7a4a"} /></linearGradient>
        </defs>
        <rect width="800" height="320" fill="url(#fs-sky)" />
        <motion.g style={{ [useAxis]: far }}>
          <circle cx="600" cy="92" r="92" fill="url(#fs-sun)" className="animate-pulse" />
          <circle cx="600" cy="92" r="34" fill={sun} />
          <g stroke={dusk ? "#cbec66" : "#7b7567"} strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.55">
            <path d="M120 70 q8 -9 16 0 q8 -9 16 0" /><path d="M170 52 q6 -7 12 0 q6 -7 12 0" />
          </g>
        </motion.g>
        <motion.g style={{ [useAxis]: far }}>
          <path d="M0 200 C120 150 220 175 340 160 C470 145 560 185 800 150 L800 320 L0 320Z" fill={hill1} />
        </motion.g>
        <motion.g style={{ [useAxis]: mid }}>
          <path d="M0 232 C110 190 240 218 360 200 C500 182 620 224 800 196 L800 320 L0 320Z" fill={hill2} />
          <g fill={hill3} opacity="0.55">
            <rect x="468" y="170" width="38" height="24" rx="2" /><path d="M464 170 L487 154 L510 170Z" />
          </g>
        </motion.g>
        <motion.g style={{ [useAxis]: near }}>
          <path d="M0 262 C140 232 260 252 400 240 C540 228 680 258 800 236 L800 320 L0 320Z" fill="url(#fs-field)" />
          {rows.map((i) => {
            const x = -200 + i * 85;
            return <path key={i} d={`M${x} 320 L${400 + (x - 400) * 0.22} 244`} stroke={row} strokeWidth={2.2} opacity="0.5" strokeLinecap="round" />;
          })}
        </motion.g>
      </svg>
    </div>
  );
}
