import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { Home, Sprout, LineChart, User, Leaf, Landmark, MapPin } from "lucide-react";
import { useT } from "../i18n";
import LanguagePicker from "./LanguagePicker";
import { useUser } from "../context/UserContext";

/** Desktop (lg+): full sidebar. Tablet (sm-lg): icon rail. Phones use TopBar + BottomNav instead. */
export default function Sidebar() {
  const { t, td } = useT();
  const { user } = useUser();

  const items = [
    { to: "/dashboard", icon: Home, label: t("nav.home") },
    { to: "/crops", icon: Sprout, label: t("nav.crops") },
    { to: "/mandi", icon: LineChart, label: t("nav.mandi") },
    { to: "/schemes", icon: Landmark, label: t("Schemes") },
    { to: "/profile", icon: User, label: t("nav.profile") },
  ];

  const district = user?.location?.district;

  return (
    <aside className="hidden sm:flex flex-col w-[84px] lg:w-72 shrink-0 h-screen sticky top-0 bg-forest-deep text-white px-3 lg:px-4 py-6 relative overflow-hidden">
      <div className="pointer-events-none absolute -top-20 -left-20 w-64 h-64 rounded-full bg-lime-400/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-10 -right-24 w-64 h-64 rounded-full bg-emerald-400/10 blur-3xl" />

      <motion.div className="relative flex items-center justify-center lg:justify-start gap-3 lg:px-2 mb-9" initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}>
        <motion.div whileHover={{ rotate: 360 }} transition={{ duration: 0.8 }} className="w-11 h-11 rounded-2xl bg-gradient-to-br from-lime-300 to-lime-500 flex items-center justify-center shadow-[0_8px_24px_-6px_rgb(150_194_35/0.7)]">
          <Leaf className="text-forest-950" size={22} />
        </motion.div>
        <div className="hidden lg:block">
          <p className="font-display text-xl font-bold leading-none">{t("app_name")}</p>
          <p className="text-[10px] uppercase tracking-[0.16em] text-lime-200/80 mt-1">{t("Farm intelligence")}</p>
        </div>
      </motion.div>

      <nav className="relative flex-1 space-y-1.5">
        {items.map(({ to, icon: Icon, label }, i) => (
          <motion.div key={to} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.07 * i + 0.1 }}>
            <NavLink to={to} className="block" title={label}>
              {({ isActive }) => (
                <div className={`relative flex items-center justify-center lg:justify-start gap-3 px-3 py-3 rounded-2xl text-sm font-semibold transition-colors ${isActive ? "text-forest-950" : "text-white/70 hover:text-white hover:bg-white/5"}`}>
                  {isActive && (
                    <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-2xl bg-gradient-to-r from-lime-300 to-lime-200 shadow-[0_10px_26px_-10px_rgb(203_236_102/0.8)]" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                  )}
                  <motion.span className="relative" whileHover={{ scale: 1.15, rotate: -6 }}><Icon size={20} /></motion.span>
                  <span className="relative hidden lg:inline">{label}</span>
                </div>
              )}
            </NavLink>
          </motion.div>
        ))}
      </nav>

      <div className="relative space-y-3 pt-4">
        {user?.name && (
          <NavLink to="/profile" className="hidden lg:flex items-center gap-3 rounded-2xl glass-dark p-3 hover:bg-white/10 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-lime-300 to-emerald-400 text-forest-950 font-bold flex items-center justify-center">{user.name[0]}</div>
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">{user.name}</p>
              {district && <p className="text-[11px] text-white/60 flex items-center gap-1 truncate"><MapPin size={10} /> {td(district)}</p>}
            </div>
          </NavLink>
        )}
        <div className="hidden lg:block"><LanguagePicker variant="dark" /></div>
        <div className="lg:hidden flex justify-center"><LanguagePicker variant="compact" /></div>
      </div>
    </aside>
  );
}
