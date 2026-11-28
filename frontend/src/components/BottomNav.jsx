import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { Home, Sprout, LineChart, User, Landmark } from "lucide-react";
import { useTranslation } from "react-i18next";

/** Phone navigation: a floating, blurred pill with a sliding highlight. */
export default function BottomNav() {
  const { t } = useTranslation();

  const items = [
    { to: "/dashboard", icon: Home, label: t("nav.home") },
    { to: "/crops", icon: Sprout, label: t("nav.crops") },
    { to: "/mandi", icon: LineChart, label: t("nav.mandi") },
    { to: "/schemes", icon: Landmark, label: t("Schemes") },
    { to: "/profile", icon: User, label: t("nav.profile") },
  ];

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 px-3 pb-[max(0.6rem,env(safe-area-inset-bottom))] sm:hidden pointer-events-none">
      <ul className="pointer-events-auto flex justify-around rounded-3xl glass-light shadow-lift p-1.5">
        {items.map(({ to, icon: Icon, label }) => (
          <li key={to} className="flex-1">
            <NavLink to={to} className="block">
              {({ isActive }) => (
                <div className={`relative flex flex-col items-center gap-0.5 py-2 min-h-[54px] justify-center touch-manipulation transition-colors ${isActive ? "text-forest-950" : "text-slate-400"}`}>
                  {isActive && <motion.span layoutId="bnav-pill" className="absolute inset-0 rounded-2xl bg-gradient-to-b from-lime-200 to-lime-300" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                  <Icon className="relative" size={21} strokeWidth={isActive ? 2.4 : 1.8} />
                  <span className="relative text-[10px] font-semibold leading-none">{label}</span>
                </div>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
