import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Leaf, CloudSun, LineChart, Landmark } from "lucide-react";
import FieldScene from "./art/FieldScene";
import WheatStalk from "./art/WheatStalk";
import LanguagePicker from "./LanguagePicker";
import { useT } from "../i18n";

const FEATURES = [
  { icon: LineChart, title: "Live mandi prices", text: "Government market data, nearest markets first." },
  { icon: CloudSun, title: "Weather-wise advice", text: "Spray, sow and irrigate at the right time." },
  { icon: Landmark, title: "Schemes and crop guidance", text: "In Hindi and English, built around your farm." },
];

/**
 * Split-screen shell for login, signup and onboarding: an immersive farmland panel on the left (desktop) or top (phones)
 * and the form on an ivory canvas. `wide` widens the form column for multi-step flows.
 */
export default function AuthLayout({ children, wide = false, hero = true }) {
  const { t } = useT();
  return (
    <div className="min-h-screen bg-mesh lg:grid lg:grid-cols-[1.05fr_1fr]">
      {hero && (
        <aside className="relative overflow-hidden bg-forest-deep text-white h-52 sm:h-64 lg:h-auto lg:min-h-screen">
          <div className="absolute inset-0 opacity-95"><FieldScene parallax="mouse" tone="dusk" className="w-full h-full" /></div>
          <div className="absolute inset-0 bg-gradient-to-t from-forest-950/80 via-forest-950/20 to-forest-950/50" />
          <div className="pointer-events-none absolute -left-24 top-10 w-72 h-72 rounded-full bg-lime-400/15 blur-3xl animate-blob" />

          <div className="relative h-full flex flex-col justify-between p-5 sm:p-8 lg:p-12">
            <div className="flex items-center justify-between">
              <Link to="/" className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-lime-300 to-lime-500 flex items-center justify-center shadow-[0_8px_24px_-6px_rgb(150_194_35/0.7)]"><Leaf className="text-forest-950" size={21} /></div>
                <span className="font-display text-2xl font-bold">{t("app_name")}</span>
              </Link>
              <div className="lg:hidden"><LanguagePicker variant="compact" /></div>
            </div>

            <div className="hidden lg:block max-w-lg">
              <motion.h2 initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.6 }} className="font-display text-5xl xl:text-6xl font-bold leading-[1.05]">
                {t("Know your land.")}<br /><span className="text-gradient-light">{t("Sell at the right price.")}</span>
              </motion.h2>
              <div className="mt-8 space-y-4">
                {FEATURES.map(({ icon: Icon, title, text }, i) => (
                  <motion.div key={title} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 + i * 0.12 }} className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-2xl glass-dark flex items-center justify-center shrink-0"><Icon size={19} className="text-lime-300" /></div>
                    <div><p className="font-semibold">{t(title)}</p><p className="text-sm text-white/65">{t(text)}</p></div>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="hidden lg:flex items-end justify-between">
              <p className="text-xs text-white/50">{t("Market data: AGMARKNET · data.gov.in")}</p>
              <div className="flex items-end gap-1 opacity-80"><WheatStalk height={70} delay={0.2} /><WheatStalk height={104} delay={0.7} /><WheatStalk height={80} delay={1.2} /></div>
            </div>
          </div>
        </aside>
      )}

      <main className="relative flex items-start lg:items-center justify-center px-4 py-6 sm:py-10 -mt-8 lg:mt-0">
        <div className="hidden lg:block absolute top-6 right-8"><LanguagePicker variant="row" /></div>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className={`w-full ${wide ? "max-w-xl" : "max-w-md"} rounded-[2rem] bg-paper border border-slate-200/80 shadow-lift p-6 sm:p-9 relative`}
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
