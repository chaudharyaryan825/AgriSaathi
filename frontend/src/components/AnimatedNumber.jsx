import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "framer-motion";

/**
 * Shows `value`, animating only when it CHANGES after the first render.
 * It never starts from 0: the first render shows the real number. (Counting up from 0 relied on the browser running
 * animation frames; in a background tab, battery saver or on a slow laptop those pause and the number stayed at 0.)
 * A timer also snaps to the final value in case animation frames never arrive.
 */
export default function AnimatedNumber({ value, prefix = "", suffix = "", decimals = 0, duration = 0.9, className = "" }) {
  const reduce = useReducedMotion();
  const target = value == null || Number.isNaN(Number(value)) ? null : Number(value);
  const [shown, setShown] = useState(target ?? 0);
  const current = useRef(target ?? 0);

  useEffect(() => {
    if (target == null) return undefined;
    if (reduce || current.current === target) {
      current.current = target;
      setShown(target);
      return undefined;
    }
    const controls = animate(current.current, target, {
      duration,
      ease: "easeOut",
      onUpdate: (v) => { current.current = v; setShown(v); },
    });
    const snap = setTimeout(() => { controls.stop(); current.current = target; setShown(target); }, duration * 1000 + 150);
    return () => { controls.stop(); clearTimeout(snap); current.current = target; };
  }, [target, duration, reduce]);

  const text = Number(shown).toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return <span className={className}>{prefix}{text}{suffix}</span>;
}
