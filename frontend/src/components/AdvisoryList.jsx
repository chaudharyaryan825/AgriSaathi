import { motion } from "framer-motion";
import { CloudRain, Snowflake, Flame, Droplets, CheckCircle2, Wind, Sprout } from "lucide-react";
import { Eyebrow } from "./ui";
import { useT } from "../i18n";

const ICONS = { rain: CloudRain, cold: Snowflake, heat: Flame, humid: Droplets, ok: CheckCircle2, wind: Wind, sow: Sprout };
const TONES = {
  warn: { box: "bg-gradient-to-br from-amber-50 to-paper border-amber-200", bar: "bg-amber-400", icon: "bg-amber-100 text-amber-700", title: "text-amber-950" },
  info: { box: "bg-gradient-to-br from-sky-50 to-paper border-sky-200", bar: "bg-sky-400", icon: "bg-sky-100 text-sky-700", title: "text-sky-950" },
  good: { box: "bg-gradient-to-br from-emerald-50 to-paper border-emerald-200", bar: "bg-emerald-500", icon: "bg-emerald-100 text-emerald-700", title: "text-emerald-950" },
};

/** Weather-driven farm advice cards, built from the live forecast. */
export default function AdvisoryList({ items }) {
  const { t } = useT();
  if (!items?.length) return null;
  return (
    <section>
      <Eyebrow className="mb-3">{t("Smart advisories · from your live forecast")}</Eyebrow>
      <div className="grid sm:grid-cols-2 gap-3">
        {items.map((a, i) => {
          const Icon = ICONS[a.icon] || CheckCircle2;
          const tone = TONES[a.tone] || TONES.info;
          return (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, x: -18 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
              transition={{ delay: 0.08 * i, duration: 0.45 }} whileHover={{ y: -3 }}
              className={`relative overflow-hidden rounded-3xl border pl-5 pr-4 py-4 flex gap-3 shadow-soft ${tone.box} ${items.length === 1 ? "sm:col-span-2" : ""}`}
            >
              <span className={`absolute left-0 inset-y-0 w-1.5 ${tone.bar}`} />
              <motion.div
                animate={a.tone === "warn" ? { scale: [1, 1.1, 1] } : undefined}
                transition={{ repeat: Infinity, duration: 2.4 }}
                className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${tone.icon}`}
              >
                <Icon size={20} />
              </motion.div>
              <div className="min-w-0">
                <p className={`text-sm font-bold ${tone.title}`}>{a.title}</p>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{a.body}</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
