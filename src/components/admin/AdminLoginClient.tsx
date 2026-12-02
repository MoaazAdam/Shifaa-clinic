"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, KeyRound, Lock, Mail, ShieldCheck, Sparkles } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

export function AdminLoginClient({ demoMode }: { demoMode: boolean }) {
  const router = useRouter();
  const { t } = useLanguage();

  const [step, setStep] = useState<"credentials" | "otp">("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [demoOtp, setDemoOtp] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function fillDemoCredentials() {
    setEmail("admin@shifaa-clinic.demo");
    setPassword("ShifaaAdmin@2026");
    setErrorMsg(null);
  }

  async function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Sign in failed");
        return;
      }
      if (data.demoOtp) {
        setDemoOtp(data.demoOtp);
      }
      setStep("otp");
    } catch {
      setErrorMsg("Network error");
    } finally {
      setLoading(false);
    }
  }

  async function handleOtpSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otp }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Verification failed");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setErrorMsg("Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col justify-center bg-slate-50 px-4 py-12">
      <div className="mx-auto w-full max-w-md space-y-5">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <img src="/logo.svg" alt={t.common.clinicName} className="h-9 w-9 rounded-xl" />
            <span className="text-sm font-bold text-slate-900">{t.common.clinicName}</span>
          </Link>
          <LanguageSwitcher compact />
        </div>

        {demoMode && (
          <div className="rounded-2xl border border-teal-200 bg-teal-50 p-4 text-xs text-teal-900 space-y-2">
            <div className="flex items-start gap-2">
              <Sparkles className="h-4 w-4 shrink-0 text-teal-700 mt-0.5" />
              <p className="leading-relaxed font-medium">{t.admin.demoModeBanner}</p>
            </div>
            {step === "credentials" && (
              <button
                type="button"
                onClick={fillDemoCredentials}
                className="w-full rounded-xl bg-teal-700 px-3 py-2 text-xs font-bold text-white hover:bg-teal-800 transition cursor-pointer"
              >
                {t.admin.fillDemoBtn}
              </button>
            )}
          </div>
        )}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 space-y-5">
          <div className="space-y-1">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700 mb-3">
              {step === "credentials" ? (
                <ShieldCheck className="h-6 w-6" />
              ) : (
                <KeyRound className="h-6 w-6" />
              )}
            </div>
            <h1 className="text-xl font-extrabold text-slate-900">
              {step === "credentials" ? t.admin.loginTitle : t.admin.otpTitle}
            </h1>
            <p className="text-xs text-slate-500">
              {step === "credentials" ? t.admin.loginSubtitle : t.admin.otpSubtitle}
            </p>
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {step === "credentials" ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  {t.admin.emailLabel}
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 -translate-y-1/2 start-3 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    dir="ltr"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@shifaa-clinic.demo"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 ps-9 pe-3 text-sm text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  {t.admin.passwordLabel}
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 -translate-y-1/2 start-3 h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    dir="ltr"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 ps-9 pe-3 text-sm text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-teal-600 px-4 py-3 text-sm font-bold text-white shadow-xs hover:bg-teal-700 disabled:bg-slate-300 cursor-pointer"
              >
                {loading ? t.common.loading : t.admin.continueBtn}
              </button>
            </form>
          ) : (
            <form onSubmit={handleOtpSubmit} className="space-y-4">
              {demoOtp && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs space-y-2">
                  <p className="font-semibold text-emerald-900">{t.admin.demoOtpToastTitle}</p>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="rounded-lg bg-white px-3 py-1.5 text-lg font-extrabold tracking-[0.25em] text-emerald-700 border border-emerald-200"
                      dir="ltr"
                    >
                      {demoOtp}
                    </span>
                    <button
                      type="button"
                      onClick={() => setOtp(demoOtp)}
                      className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800 cursor-pointer"
                    >
                      {t.admin.demoOtpAutoFill}
                    </button>
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  {t.admin.otpLabel}
                </label>
                <input
                  type="text"
                  required
                  dir="ltr"
                  inputMode="numeric"
                  maxLength={6}
                  pattern="\d{6}"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="123456"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center text-xl font-extrabold tracking-[0.4em] text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="w-full rounded-xl bg-teal-600 px-4 py-3 text-sm font-bold text-white shadow-xs hover:bg-teal-700 disabled:bg-slate-300 cursor-pointer"
              >
                {loading ? t.common.loading : t.admin.verifyOtpBtn}
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep("credentials");
                  setOtp("");
                  setDemoOtp(null);
                  setErrorMsg(null);
                }}
                className="w-full text-center text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                {t.admin.backToLogin}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
