import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Phone, Lock, Eye, EyeOff } from "lucide-react";
import AuthLayout from "../components/AuthLayout";
import { Button, Eyebrow, inputCls } from "../components/ui";
import { useUser } from "../context/UserContext";
import { normalizePhone } from "../api/client";
import { useT } from "../i18n";

export default function Login() {
  const { login } = useUser();
  const navigate = useNavigate();
  const { t } = useT();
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
      await login(cleanPhone, password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message ? t(err.message) : t("Something went wrong. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <Eyebrow>{t("Welcome back")}</Eyebrow>
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 mt-1">{t("app_name")}</h1>
      <p className="text-sm text-slate-500 mt-2 mb-7">{t("Log in to see your farm dashboard")}</p>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="relative">
          <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input required type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t("Mobile number (10 digits)")} className={`${inputCls} min-h-[52px] pl-10`} />
        </div>
        <div className="relative">
          <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input required type={show ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t("Password")} className={`${inputCls} min-h-[52px] pl-10 pr-11`} />
          <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? t("Hide password") : t("Show password")} className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-slate-400 hover:text-slate-700">
            {show ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>

        {error && <p className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-2xl px-4 py-3">{error}</p>}

        <Button type="submit" disabled={loading} className="w-full !min-h-[54px] !text-base" iconRight={loading ? undefined : ArrowRight}>
          {loading ? t("Logging in...") : t("Log In")}
        </Button>
      </form>

      <p className="text-center text-sm text-slate-500 mt-6">
        {t("New here?")}{" "}
        <Link to="/signup" className="text-emerald-700 font-bold hover:underline">{t("Create an account")}</Link>
      </p>
      <p className="text-center text-[11px] text-slate-400 mt-4"><Link to="/privacy" className="hover:underline">{t("Privacy notice")}</Link></p>
    </AuthLayout>
  );
}
