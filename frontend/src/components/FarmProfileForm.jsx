import { useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Check, X, User, Sprout, Wallet } from "lucide-react";
import PlaceSearch from "./PlaceSearch";
import { Button, inputCls } from "./ui";
import { STATES, DISTRICTS_BY_STATE, INCOME_BANDS } from "../data/locations";
import { SOIL_TYPES, WATER_LEVELS, IRRIGATION_SOURCES, LAND_UNITS, toAcres } from "../mocks/cropDatabase";
import { useT } from "../i18n";

const Field = ({ label, children }) => (
  <label className="block text-xs font-semibold text-slate-500 space-y-1.5"><span>{label}</span>{children}</label>
);

/** Full farm-profile editor (everything onboarding collects, plus income band and village). */
export default function FarmProfileForm({ user, onSave, onCancel }) {
  const { t, td, lang } = useT();
  const loc = user.location || {};
  const [f, setF] = useState({
    name: user.name || "",
    state: loc.state || "Uttar Pradesh",
    district: loc.district || "",
    city: loc.city && loc.city !== loc.district ? loc.city : "",
    lat: loc.lat ?? null,
    lng: loc.lng ?? null,
    landAreaRaw: user.landAreaRaw || String(user.landAcres ?? ""),
    landUnit: user.landUnit || "acre",
    soilType: user.soilType || "",
    waterLevel: user.waterLevel || "moderate",
    irrigationSource: user.irrigationSource || "",
    incomeBand: user.incomeBand || "",
    pastCrops: (user.pastCrops || []).join(", "),
  });
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));

  const districts = [...new Set([...(DISTRICTS_BY_STATE[f.state] || []), ...(f.district ? [f.district] : [])])].sort();
  const acres = toAcres(f.landAreaRaw, f.landUnit);

  const gps = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => { setF((x) => ({ ...x, lat: pos.coords.latitude, lng: pos.coords.longitude })); setNote(t("Your device location was saved.")); },
      () => setNote(t("Could not read your device location. Allow location access in the browser, or search your village instead.")),
    );
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!f.name.trim()) { setError(t("Please enter your name.")); return; }
    if (!f.district) { setError(t("Please choose your district.")); return; }
    if (!(acres > 0)) { setError(t("Please enter your land area.")); return; }
    setSaving(true); setError("");
    try {
      await onSave({
        name: f.name.trim(),
        language: lang,
        location: { state: f.state, district: f.district, city: f.city.trim() || f.district, lat: f.lat, lng: f.lng },
        landAcres: acres, landAreaRaw: f.landAreaRaw, landUnit: f.landUnit,
        soilType: f.soilType, waterLevel: f.waterLevel, irrigationSource: f.irrigationSource,
        incomeBand: f.incomeBand || undefined,
        pastCrops: f.pastCrops.split(",").map((s) => s.trim()).filter(Boolean),
      });
    } catch (err) {
      setError(err?.message || t("Could not save your profile. Please try again."));
      setSaving(false);
    }
  };

  return (
    <motion.form onSubmit={submit} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div className="rounded-3xl border border-slate-200/80 bg-paper shadow-soft p-5 sm:p-6 space-y-4">
        <p className="font-display text-lg font-bold text-slate-900 flex items-center gap-2"><User size={17} className="text-emerald-600" /> {t("About you")}</p>
        <Field label={t("onboarding.name")}><input value={f.name} onChange={set("name")} className={inputCls} /></Field>
      </div>

      <div className="rounded-3xl border border-slate-200/80 bg-paper shadow-soft p-5 sm:p-6 space-y-4">
        <p className="font-display text-lg font-bold text-slate-900 flex items-center gap-2"><MapPin size={17} className="text-emerald-600" /> {t("Farm location")}</p>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t("State")}>
            <select value={f.state} onChange={(e) => setF((x) => ({ ...x, state: e.target.value, district: "" }))} className={inputCls}>
              {STATES.map((s) => <option key={s} value={s}>{td(s)}</option>)}
            </select>
          </Field>
          <Field label={t("District")}>
            <select value={f.district} onChange={set("district")} className={inputCls}>
              <option value="">{t("Choose district")}</option>
              {districts.map((d) => <option key={d} value={d}>{td(d)}</option>)}
            </select>
          </Field>
        </div>
        <Field label={t("Village / town (search, or type it)")}>
          <PlaceSearch
            state={f.state}
            districts={DISTRICTS_BY_STATE[f.state] || []}
            value={f.city}
            onTextChange={(v) => setF((x) => ({ ...x, city: v }))}
            onPick={(p) => {
              setF((x) => ({ ...x, city: p.name, lat: p.lat, lng: p.lng, district: p.district || x.district }));
              setNote(p.district ? t("{{place}} is in {{district}} district. District updated.", { place: p.name, district: td(p.district) }) : t("Saved the location of {{place}}. Please confirm the district above.", { place: p.name }));
            }}
          />
        </Field>
        <button type="button" onClick={gps} className="w-full min-h-[44px] rounded-xl bg-sage-100 text-sage-700 hover:bg-sage-200 text-sm font-semibold flex items-center justify-center gap-1.5 active:scale-95 transition">
          <MapPin size={14} /> {t("Use my device location")}{f.lat != null ? " ✓" : ""}
        </button>
        {note && <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-100 rounded-xl px-3 py-2">{note}</p>}
        <p className="text-[11px] text-slate-400">{t("Your village and coordinates help us find the nearest mandi and your local weather.")}</p>
      </div>

      <div className="rounded-3xl border border-slate-200/80 bg-paper shadow-soft p-5 sm:p-6 space-y-4">
        <p className="font-display text-lg font-bold text-slate-900 flex items-center gap-2"><Sprout size={17} className="text-emerald-600" /> {t("Land and water")}</p>
        <div className="flex gap-2">
          <div className="flex-1"><Field label={t("Land area")}><input type="number" min="0" step="0.1" value={f.landAreaRaw} onChange={set("landAreaRaw")} className={inputCls} /></Field></div>
          <div className="w-28"><Field label={t("Unit")}><select value={f.landUnit} onChange={set("landUnit")} className={inputCls}>{LAND_UNITS.map((u) => <option key={u} value={u}>{td(u)}</option>)}</select></Field></div>
        </div>
        <p className="text-[11px] text-slate-400">≈ {acres.toFixed(2)} {t("common.acres")}</p>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t("Soil type")}><select value={f.soilType} onChange={set("soilType")} className={inputCls}><option value="">{t("Not sure")}</option>{SOIL_TYPES.map((s) => <option key={s} value={s}>{td(s)}</option>)}</select></Field>
          <Field label={t("Irrigation source")}><select value={f.irrigationSource} onChange={set("irrigationSource")} className={inputCls}><option value="">{t("Not set")}</option>{IRRIGATION_SOURCES.map((s) => <option key={s} value={s}>{td(s)}</option>)}</select></Field>
        </div>
        <Field label={t("Water availability")}>
          <select value={f.waterLevel} onChange={set("waterLevel")} className={inputCls}>{WATER_LEVELS.map((w) => <option key={w.value} value={w.value}>{td(w.label)}</option>)}</select>
        </Field>
      </div>

      <div className="rounded-3xl border border-slate-200/80 bg-paper shadow-soft p-5 sm:p-6 space-y-4">
        <p className="font-display text-lg font-bold text-slate-900 flex items-center gap-2"><Wallet size={17} className="text-emerald-600" /> {t("Money and history")}</p>
        <Field label={t("Yearly household income (used to size alternative-income options)")}>
          <select value={f.incomeBand} onChange={set("incomeBand")} className={inputCls}><option value="">{t("Prefer not to say")}</option>{INCOME_BANDS.map((b) => <option key={b} value={b}>{t(b)}</option>)}</select>
        </Field>
        <Field label={t("Crops you grew before (comma separated)")}><input value={f.pastCrops} onChange={set("pastCrops")} placeholder={t("e.g. sugarcane, wheat")} className={inputCls} /></Field>
      </div>

      {error && <p className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-2xl px-4 py-3">{error}</p>}
      <div className="flex gap-3">
        <Button type="button" variant="secondary" onClick={onCancel} icon={X}>{t("common.cancel")}</Button>
        <Button disabled={saving} icon={Check} className="flex-1">{saving ? t("Saving…") : t("Save changes")}</Button>
      </div>
    </motion.form>
  );
}
