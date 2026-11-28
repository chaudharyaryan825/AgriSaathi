import { motion } from "framer-motion";
import { Eyebrow } from "./ui";
import WheatStalk from "./art/WheatStalk";

/** Consistent page title block: eyebrow, serif title, subtitle, optional right-hand action, small wheat motif. */
export default function PageHeader({ eyebrow, title, subtitle, action, children }) {
  return (
    <header className="relative">
      <div className="pointer-events-none absolute right-0 -top-2 hidden sm:flex items-end gap-1 opacity-70" aria-hidden="true">
        <WheatStalk height={64} delay={0.2} color="#dff59c" stem="#b4dd3c" />
        <WheatStalk height={88} delay={0.6} color="#cbec66" stem="#96c223" />
        <WheatStalk height={52} delay={1.1} color="#dff59c" stem="#b4dd3c" />
      </div>
      {eyebrow && <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}><Eyebrow>{eyebrow}</Eyebrow></motion.div>}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 sm:max-w-[75%]">
          <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="font-display text-2xl sm:text-4xl font-bold text-slate-900 leading-tight">
            {title}
          </motion.h1>
          {subtitle && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }} className="text-sm text-slate-500 mt-1.5">{subtitle}</motion.p>}
        </div>
        {action}
      </div>
      {children}
    </header>
  );
}
