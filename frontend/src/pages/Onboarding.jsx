import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useT } from "../i18n";
import { canRecognise, listen, MIC_ERRORS } from "../lib/speech";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mic, MapPin, ArrowRight, ArrowLeft, Ruler, Droplets, Sprout, Check, Languages,
} from "lucide-react";
import LanguagePicker from "../components/LanguagePicker";
import AuthLayout from "../components/AuthLayout";
import { Button, Eyebrow, inputCls } from "../components/ui";
import PlaceSearch from "../components/PlaceSearch";
import { STATES, DISTRICTS_BY_STATE, INCOME_BANDS } from "../data/locations";
import { useUser } from "../context/UserContext";
import {
  SOIL_TYPES, WATER_LEVELS, IRRIGATION_SOURCES, LAND_UNITS, toAcres,
} from "../mocks/cropDatabase";

const STEPS = ["language", "location", "land", "soil", "water"];

export default function Onboarding() {
  const { t, td, hi, lang } = useT();
  const navigate = useNavigate();
  const [listening, setListening] = useState(false);
  const [micNote, setMicNote] = useState("");
  const recRef = useRef(null);
  const { saveProfile, user } = useUser();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [placeNote, setPlaceNote] = useState("");
  const [saveError, setSaveError] = useState("");
  const [form, setForm] = useState({
    name: user?.name || "",
    state: "Uttar Pradesh",
    district: "Bareilly",
    city: "",
    landAreaRaw: "2",
    landUnit: "acre",
    fullLandAvailable: true,
    soilType: "",
    soilUnknown: false,
    waterLevel: "moderate",
    irrigationSource: "",
    pastCrops: "",
    incomeBand: "1-3 LPA",
    lat: null,
    lng: null,
  });

  const update = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target?.value ?? e }));

  const detectLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setForm((f) => ({ ...f, lat: pos.coords.latitude, lng: pos.coords.longitude, city: f.city || `${f.district} (location saved)` })),
      () => {}
    );
  };

  // "Speak instead of type": fills the name field from the microphone, in the chosen language.
  const speakName = () => {
    if (listening) { recRef.current?.stop(); return; }
    setMicNote("");
    setListening(true);
    recRef.current = listen({
      lang: hi ? "hi-IN" : "en-IN",
      onText: (text) => setForm((f) => ({ ...f, name: text })),
      onError: (code) => setMicNote(t(MIC_ERRORS[code] || MIC_ERRORS.generic)),
      onEnd: () => setListening(false),
    });
  };

  const next = () => setStep((s) => Math.min(s + 1, STEPS.length - 1));
  const back = () => setStep((s) => Math.max(s - 1, 0));

  const handleSubmit = async () => {
    setSaving(true);
    setSaveError("");
    const landAcres = toAcres(form.landAreaRaw, form.landUnit);
    if (!(landAcres > 0)) {
      setSaving(false);
      setSaveError(t("Enter your land area (more than 0)."));
      setStep(STEPS.indexOf("land"));
      return;
    }
    try {
      await saveProfile({
        name: form.name.trim() || user?.name || "Farmer",
        language: lang,
        location: { state: form.state, district: form.district, city: form.city || form.district, lat: form.lat, lng: form.lng },
        incomeBand: form.incomeBand,
        landAcres,
        landAreaRaw: form.landAreaRaw,
        landUnit: form.landUnit,
        soilType: form.soilUnknown ? "I don't know" : form.soilType,
        waterLevel: form.waterLevel,
        irrigationSource: form.irrigationSource,
        pastCrops: form.pastCrops.split(",").map((s) => s.trim()).filter(Boolean),
      });
      navigate("/dashboard");
    } catch (err) {
      setSaveError(err?.message || t("Could not save your farm profile. Please try again."));
      setSaving(false);
    }
  };

  const STEP_META = [
    { icon: Languages, label: "Language" },
    { icon: MapPin, label: "Location" },
    { icon: Ruler, label: "Land" },
    { icon: Sprout, label: "Soil" },
    { icon: Droplets, label: "Water" },
  ];
  const slide = { initial: { opacity: 0, x: 24 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -24 }, transition: { duration: 0.3 } };

  return (
    <AuthLayout wide>
      <Eyebrow>{t("Step {{n}} of {{total}}", { n: step + 1, total: STEPS.length })}</Eyebrow>
      <h1 className="font-display text-3xl font-bold text-slate-900 mt-1">{t("app_name")}</h1>

      {/* animated step tracker */}
      <div className="mt-5 mb-7">
        <div className="relative h-1.5 rounded-full bg-slate-200 overflow-hidden">
          <motion.div className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-emerald-500 to-lime-400" animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }} transition={{ type: "spring", stiffness: 140, damping: 20 }} />
        </div>
        <div className="mt-3 flex justify-between">
          {STEP_META.map(({ icon: Icon, label }, i) => (
            <div key={label} className="flex flex-col items-center gap-1">
              <motion.div animate={{ scale: i === step ? 1.12 : 1 }} className={`w-9 h-9 rounded-full flex items-center justify-center border transition-colors ${i < step ? "bg-emerald-600 border-emerald-600 text-white" : i === step ? "bg-lime-300 border-lime-300 text-forest-950 shadow-glow" : "bg-paper border-slate-200 text-slate-400"}`}>
                {i < step ? <Check size={15} /> : <Icon size={15} />}
              </motion.div>
              <span className={`text-[10px] font-semibold hidden sm:block ${i === step ? "text-slate-800" : "text-slate-400"}`}>{t(label)}</span>
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div key="lang" {...slide} className="space-y-4">
            <label className="block text-sm font-bold text-slate-800">{t("onboarding.choose_language")}</label>
            <LanguagePicker />
            <input required value={form.name} onChange={update("name")} placeholder={t("onboarding.name")} className={`${inputCls} min-h-[52px]`} />
            {canRecognise && (
              <button type="button" onClick={speakName} className={`w-full flex items-center justify-center gap-2 rounded-2xl border font-semibold py-3 min-h-[50px] active:scale-[0.98] transition-all touch-manipulation ${listening ? "bg-rose-500 border-rose-500 text-white animate-pulse" : "bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100"}`}>
                <Mic size={18} /> {listening ? t("Listening… say your name") : t("Say your name instead of typing")}
              </button>
            )}
            {micNote && <p className="text-xs text-amber-700">{micNote}</p>}
          </motion.div>
        )}

        {step === 1 && (
          <motion.div key="loc" {...slide} className="space-y-3">
            <p className="text-sm font-bold text-slate-800 flex items-center gap-1.5"><MapPin size={15} className="text-emerald-600" /> {t("Where is your farm?")}</p>
            <div className="grid grid-cols-2 gap-3">
              <select value={form.state} onChange={(e) => setForm((f) => ({ ...f, state: e.target.value, district: DISTRICTS_BY_STATE[e.target.value][0] }))} className={inputCls}>
                {STATES.map((s) => <option key={s} value={s}>{td(s)}</option>)}
              </select>
              <select value={form.district} onChange={update("district")} className={inputCls}>
                {(DISTRICTS_BY_STATE[form.state] || []).map((d) => <option key={d} value={d}>{td(d)}</option>)}
              </select>
            </div>
            <PlaceSearch
              state={form.state}
              districts={DISTRICTS_BY_STATE[form.state] || []}
              value={form.city}
              onPick={(p) => {
                setForm((f) => ({ ...f, city: p.name, lat: p.lat, lng: p.lng, district: p.district || f.district }));
                setPlaceNote(p.district
                  ? t("{{place}} is in {{district}} district. Your district was set automatically.", { place: p.name, district: td(p.district) })
                  : t("Saved the location of {{place}}. We could not match its district automatically, so please confirm the district above.", { place: p.name }));
              }}
            />
            {placeNote && <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-100 rounded-xl px-3 py-2">{placeNote}</p>}
            <button type="button" onClick={detectLocation} className="w-full min-h-[46px] rounded-2xl bg-sage-100 text-sage-700 hover:bg-sage-200 text-sm font-semibold flex items-center justify-center gap-1.5 active:scale-95 transition touch-manipulation">
              <MapPin size={14} /> {t("onboarding.auto_detect")}{form.lat != null ? " ✓" : ""}
            </button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div key="land" {...slide} className="space-y-3">
            <p className="text-sm font-bold text-slate-800 flex items-center gap-1.5"><Ruler size={15} className="text-emerald-600" /> {t("Land information")}</p>
            <div className="flex gap-2">
              <input type="number" min="0" step="0.1" value={form.landAreaRaw} onChange={update("landAreaRaw")} placeholder={t("Area")} className={`${inputCls} flex-1`} />
              <select value={form.landUnit} onChange={update("landUnit")} className={`${inputCls} !w-28`}>
                {LAND_UNITS.map((u) => <option key={u} value={u}>{td(u)}</option>)}
              </select>
            </div>
            <p className="text-xs text-slate-400">≈ {toAcres(form.landAreaRaw, form.landUnit).toFixed(2)} {t("common.acres")}</p>
            <label className="flex items-center gap-2.5 text-sm text-slate-600 py-1.5">
              <input type="checkbox" checked={form.fullLandAvailable} onChange={(e) => setForm((f) => ({ ...f, fullLandAvailable: e.target.checked }))} className="w-4 h-4 accent-emerald-600" />
              {t("Entire land is available for cultivation")}
            </label>
            <input value={form.pastCrops} onChange={update("pastCrops")} placeholder={t("onboarding.past_crops")} className={inputCls} />
            <label className="block text-xs font-semibold text-slate-500 pt-1">{t("Approx. yearly household income (used to size alternative-income options)")}</label>
            <select value={form.incomeBand} onChange={update("incomeBand")} className={inputCls}>
              {INCOME_BANDS.map((b) => <option key={b} value={b}>{t(b)}</option>)}
            </select>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div key="soil" {...slide} className="space-y-3">
            <p className="text-sm font-bold text-slate-800 flex items-center gap-1.5"><Sprout size={15} className="text-emerald-600" /> {t("Soil type (optional)")}</p>
            <div className="grid grid-cols-2 gap-2.5">
              {SOIL_TYPES.filter((s) => s !== "I don't know").map((s) => {
                const on = form.soilType === s && !form.soilUnknown;
                return (
                  <motion.button
                    key={s}
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setForm((f) => ({ ...f, soilType: s, soilUnknown: false }))}
                    className={`min-h-[50px] rounded-2xl border text-sm font-semibold px-3 transition-colors touch-manipulation ${on ? "bg-forest-800 border-forest-800 text-white shadow-[0_8px_20px_-8px_rgb(15_28_20/0.6)]" : "bg-paper border-slate-200 text-slate-600 hover:border-emerald-300"}`}
                  >
                    {td(s)}
                  </motion.button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setForm((f) => ({ ...f, soilUnknown: true, soilType: "" }))}
              className={`w-full min-h-[48px] rounded-2xl border text-sm font-semibold transition-all active:scale-95 touch-manipulation ${form.soilUnknown ? "bg-amber-500 border-amber-500 text-white" : "bg-amber-50 border-amber-300 text-amber-800"}`}
            >
              {t("I don't know my soil type")}
            </button>
            {form.soilUnknown && (
              <p className="text-xs text-slate-600 bg-slate-50 border border-slate-100 rounded-2xl p-3.5">
                {t("No problem — we'll use your location and water availability instead. Tip: your nearest Krishi Vigyan Kendra can test your soil for free.")}
              </p>
            )}
          </motion.div>
        )}

        {step === 4 && (
          <motion.div key="water" {...slide} className="space-y-3">
            <p className="text-sm font-bold text-slate-800 flex items-center gap-1.5"><Droplets size={15} className="text-emerald-600" /> {t("Water availability")}</p>
            <div className="space-y-2">
              {WATER_LEVELS.map((w) => (
                <motion.button
                  key={w.value}
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setForm((f) => ({ ...f, waterLevel: w.value }))}
                  className={`w-full text-left min-h-[52px] rounded-2xl border px-4 py-2.5 text-sm font-semibold transition-colors touch-manipulation flex items-center justify-between ${form.waterLevel === w.value ? "bg-emerald-50 border-emerald-500 text-emerald-900 shadow-soft" : "bg-paper border-slate-200 text-slate-600 hover:border-emerald-300"}`}
                >
                  {td(w.label)}
                  {form.waterLevel === w.value && <Check size={17} className="text-emerald-600 shrink-0" />}
                </motion.button>
              ))}
            </div>
            <select value={form.irrigationSource} onChange={update("irrigationSource")} className={inputCls}>
              <option value="">{t("Irrigation source (optional)")}</option>
              {IRRIGATION_SOURCES.map((s) => <option key={s} value={s}>{td(s)}</option>)}
            </select>
          </motion.div>
        )}
      </AnimatePresence>

      {saveError && (
        <p role="alert" className="mt-6 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-2xl px-4 py-3">{saveError}</p>
      )}

      <div className="flex gap-2.5 mt-8">
        {step > 0 && <Button variant="secondary" onClick={back} aria-label={t("Back")} className="!px-4"><ArrowLeft size={17} /></Button>}
        {step < STEPS.length - 1 ? (
          <Button variant="lime" onClick={next} className="flex-1 !min-h-[54px]" iconRight={ArrowRight}>{t("onboarding.continue")}</Button>
        ) : (
          <Button onClick={handleSubmit} disabled={saving} className="flex-1 !min-h-[54px]" iconRight={saving ? undefined : ArrowRight}>
            {saving ? t("common.loading") : t("Get My Recommendations")}
          </Button>
        )}
      </div>
    </AuthLayout>
  );
}
