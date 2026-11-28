import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Phone, Lock, User, Eye, EyeOff } from "lucide-react";
import AuthLayout from "../components/AuthLayout";
import { Button, Eyebrow, inputCls } from "../components/ui";
import { useUser } from "../context/UserContext";
import { normalizePhone } from "../api/client";
import { useT } from "../i18n";

export default function Signup() {
  const { registerAccount } = useUser();
  const navigate = useNavigate();
  const { t } = useT();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const cleanPhone = normalizePhone(phone);
    if (!cleanPhone) {
      setError(t("Enter a 10-digit mobile number, for example 98765 43210."));
      return;
    }
    setLoading(true);
    try {
      await registerAccount(cleanPhone, password, name.trim());
      navigate("/onboarding");
    } catch (err) {
      setError(err.message ? t(err.message) : t("Something went wrong. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <Eyebrow>{t("Get started")}</Eyebrow>
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 mt-1">{t("app_name")}</h1>
      <p className="text-sm text-slate-500 mt-2 mb-7">{t("Create your account to get started")}</p>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="relative">
          <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder={t("Full name")} className={`${inputCls} min-h-[52px] pl-10`} />
        </div>
        <div className="relative">
          <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input required type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t("Mobile number (10 digits)")} className={`${inputCls} min-h-[52px] pl-10`} />
        </div>
        <div className="relative">
          <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            required
            type={show ? "text" : "password"}
            autoComplete="new-password"
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t("Password (at least 8 characters)")}
            className={`${inputCls} min-h-[52px] pl-10 pr-11`}
          />
          <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? t("Hide password") : t("Show password")} className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-slate-400 hover:text-slate-700">
            {show ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>

        {error && <p className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-2xl px-4 py-3">{error}</p>}

        <p className="text-[11px] text-slate-500">
          {t("By creating an account you agree that we store the details you enter to give you farm advice. Read the")}{" "}
          <Link to="/privacy" className="text-emerald-700 font-semibold underline">{t("privacy notice")}</Link>.
        </p>

        <Button type="submit" variant="lime" disabled={loading} className="w-full !min-h-[54px] !text-base" iconRight={loading ? undefined : ArrowRight}>
          {loading ? t("Creating account...") : t("Create Account")}
        </Button>
      </form>

      <p className="text-center text-sm text-slate-500 mt-6">
        {t("Already have an account?")}{" "}
        <Link to="/login" className="text-emerald-700 font-bold hover:underline">{t("Log in")}</Link>
      </p>
    </AuthLayout>
  );
}
