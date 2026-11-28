import { useNavigate, Link } from "react-router-dom";
import { useState } from "react";
import { useT } from "../i18n";
import { motion } from "framer-motion";
import { MapPin, Ruler, Wallet, Languages, Wheat, Pencil, Layers, Droplets, LogOut, Waves, Trash2, ShieldCheck, CheckCircle2 } from "lucide-react";
import Card from "../components/Card";
import AnimatedNumber from "../components/AnimatedNumber";
import LanguagePicker from "../components/LanguagePicker";
import FarmProfileForm from "../components/FarmProfileForm";
import FieldScene from "../components/art/FieldScene";
import { Button, Chip, Eyebrow, IconBadge, Notice } from "../components/ui";
import { Stagger, StaggerItem } from "../components/Reveal";
import { useUser } from "../context/UserContext";
import { deleteAccount } from "../api/services/userService";

export default function Profile() {
  const { t, td } = useT();
  const { user, saveProfile, logout } = useUser();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  if (!user) return null;

  const loc = user.location || {};
  const village = loc.city && loc.city !== loc.district ? loc.city : null;
  const rows = [
    { icon: MapPin, tone: "forest", label: t("onboarding.location"), value: [village, loc.district && t("{{district}} district", { district: td(loc.district) }), td(loc.state)].filter(Boolean).join(", ") },
    { icon: Ruler, tone: "lime", label: t("profile.land_size"), value: `${user.landAcres} ${t("common.acres")}` },
    { icon: Layers, tone: "clay", label: t("Soil type"), value: user.soilType ? td(user.soilType) : t("Not specified") },
    { icon: Droplets, tone: "sky", label: t("Water availability"), value: user.waterLevel ? td(user.waterLevel) : t("Not specified"), cap: true },
    { icon: Waves, tone: "sky", label: t("Irrigation source"), value: user.irrigationSource ? td(user.irrigationSource) : t("Not set") },
    { icon: Wallet, tone: "amber", label: t("profile.income_band"), value: user.incomeBand ? t(user.incomeBand) : t("Not set. Tap Edit to add it.") },
    { icon: Wheat, tone: "lime", label: t("profile.past_crops"), value: user.pastCrops?.map((c) => td(c)).join(", ") || "—" },
  ];

  const handleSave = async (profile) => {
    await saveProfile(profile);
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3500);
  };

  const handleDelete = async () => {
    setDeleting(true); setDeleteError("");
    try {
      await deleteAccount();
      logout();
      navigate("/login");
    } catch (e) {
      setDeleteError(e?.message || t("Could not delete the account. Please try again."));
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-7 pb-4">
      {/* identity hero */}
      <motion.section initial={{ opacity: 0, scale: 0.985 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }} className="relative overflow-hidden rounded-[2rem] bg-hero-green text-white shadow-lift p-6 sm:p-8 min-h-[210px]">
        <div className="absolute inset-x-0 bottom-0 h-28 opacity-80 [mask-image:linear-gradient(to_top,black_50%,transparent)]"><FieldScene parallax="mouse" tone="dusk" className="w-full h-full" /></div>
        <div className="relative flex items-center gap-4 sm:gap-6">
          <motion.div initial={{ scale: 0.6, rotate: -10 }} animate={{ scale: 1, rotate: 0 }} className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-br from-lime-300 to-emerald-400 text-forest-950 flex items-center justify-center font-display text-4xl font-bold shrink-0 shadow-[0_14px_34px_-8px_rgb(0_0_0/0.5)] ring-4 ring-white/20">
            {user.name?.[0] || "F"}
          </motion.div>
          <div className="min-w-0">
            <Eyebrow className="!text-lime-200">{t("Farmer profile")}</Eyebrow>
            <h1 className="font-display text-3xl sm:text-4xl font-bold truncate">{user.name}</h1>
            <p className="text-sm text-white/70">{user.phone}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {loc.district && <Chip tone="dark" icon={MapPin}>{td(loc.district)}</Chip>}
              <Chip tone="dark" icon={Ruler}><AnimatedNumber value={Number(user.landAcres) || 0} decimals={2} suffix={` ${t("common.acres")}`} /></Chip>
            </div>
          </div>
        </div>
      </motion.section>

      {saved && (
        <Notice tone="good" icon={CheckCircle2}>{t("Profile saved. Crop advice, mandi prices and weather now use your new details.")}</Notice>
      )}

      {editing ? (
        <FarmProfileForm user={user} onSave={handleSave} onCancel={() => setEditing(false)} />
      ) : (
        <>
          <div>
            <div className="flex items-center justify-between mb-3">
              <Eyebrow>{t("Your farm")}</Eyebrow>
              <Button variant="soft" icon={Pencil} onClick={() => setEditing(true)} className="!min-h-[40px] !text-xs !px-4">{t("profile.edit")}</Button>
            </div>
            <Stagger className="grid sm:grid-cols-2 gap-3 sm:gap-4">
              {rows.map(({ icon, tone, label, value, cap }) => (
                <StaggerItem key={label}>
                  <Card className="!p-4 flex items-center gap-3.5 h-full">
                    <IconBadge icon={icon} tone={tone} size={46} />
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">{label}</p>
                      <p className={`text-sm font-bold text-slate-900 mt-0.5 ${cap ? "capitalize" : ""}`}>{value}</p>
                    </div>
                  </Card>
                </StaggerItem>
              ))}
            </Stagger>
          </div>

          <Card>
            <div className="flex items-center gap-3 mb-3">
              <IconBadge icon={Languages} tone="sky" size={40} />
              <div><p className="font-display text-lg font-bold text-slate-900">{t("profile.language")}</p><p className="text-xs text-slate-500">{t("The app and the voice assistant follow this setting.")}</p></div>
            </div>
            <LanguagePicker />
          </Card>

          <div className="grid sm:grid-cols-2 gap-3">
            <Button icon={Pencil} onClick={() => setEditing(true)}>{t("profile.edit")}</Button>
            <Button variant="outlineDanger" icon={LogOut} onClick={() => { logout(); navigate("/login"); }}>{t("Log out")}</Button>
          </div>

          <Card tone="flat" className="space-y-3">
            <p className="text-xs text-slate-600 flex items-center gap-1.5"><ShieldCheck size={14} className="text-emerald-600" /> {t("Your data is used only to give you farm advice.")} <Link to="/privacy" className="text-emerald-700 font-semibold underline">{t("Privacy notice")}</Link></p>
            {!confirmDelete ? (
              <button onClick={() => setConfirmDelete(true)} className="flex items-center gap-1.5 text-sm font-semibold text-rose-700 hover:underline">
                <Trash2 size={15} /> {t("Delete my account")}
              </button>
            ) : (
              <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 space-y-3">
                <p className="text-sm text-rose-900">{t("This permanently deletes your account and farm details. It cannot be undone.")}</p>
                {deleteError && <p className="text-xs text-rose-700">{deleteError}</p>}
                <div className="flex gap-2">
                  <Button variant="secondary" onClick={() => setConfirmDelete(false)} className="!min-h-[42px]">{t("Keep my account")}</Button>
                  <Button variant="danger" onClick={handleDelete} disabled={deleting} className="!min-h-[42px]">{deleting ? t("Deleting…") : t("Yes, delete everything")}</Button>
                </div>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
