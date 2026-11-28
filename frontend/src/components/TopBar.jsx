import { MapPin, Leaf, Cloud } from "lucide-react";
import LanguagePicker from "./LanguagePicker";
import { useT } from "../i18n";

/** Phone-only sticky header: brand, language toggle and a live weather chip. */
export default function TopBar({ weather }) {
  const { t, td } = useT();
  return (
    <header className="sm:hidden sticky top-0 z-30 bg-forest-deep text-white px-4 pt-[env(safe-area-inset-top)] shadow-lift">
      <div className="flex items-center justify-between py-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-lime-300 to-lime-500 flex items-center justify-center"><Leaf size={17} className="text-forest-950" /></div>
          <span className="font-display font-bold text-lg tracking-tight">{t("app_name")}</span>
        </div>
        <LanguagePicker variant="compact" />
      </div>
      {weather && !weather.error && (
        <div className="flex items-center gap-2 text-xs text-white/80 pb-3 overflow-x-auto no-scrollbar">
          <span className="glass-dark rounded-full px-2.5 py-1 flex items-center gap-1 shrink-0"><MapPin size={12} /> {weather.location}</span>
          {weather.tempC != null && <span className="glass-dark rounded-full px-2.5 py-1 flex items-center gap-1 shrink-0"><Cloud size={12} /> {Math.round(weather.tempC)}°C {td(weather.condition)}</span>}
        </div>
      )}
    </header>
  );
}
