"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarCheck2, LogOut, Menu, MessageCircle, Phone, X } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { usePatientAuth } from "@/components/PatientAuthProvider";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { GoogleLogo } from "@/components/GoogleLogo";
import { clinicConfig } from "@/lib/clinic-config";

export function SiteHeader() {
  const { lang, t } = useLanguage();
  const { patient, signInWithGoogle, signOutPatient } = usePatientAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: "/", label: t.nav.home },
    { href: "/doctors", label: t.nav.doctors },
    { href: "/appointments", label: t.nav.manageBooking },
    { href: "/#contact", label: t.nav.contact },
  ];

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      {/* Top utility strip */}
      <div className="bg-slate-900 text-slate-100 text-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 sm:px-6">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-slate-200">
              <Phone className="h-3.5 w-3.5 text-teal-400" />
              <span dir="ltr">{clinicConfig.hotline}</span>
            </span>
            <span className="hidden md:inline text-slate-400">|</span>
            <span className="hidden md:inline text-slate-300">
              {lang === "ar" ? clinicConfig.hoursAr : clinicConfig.hoursEn}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <a
              href={clinicConfig.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-emerald-300 hover:text-emerald-200 transition font-medium"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>{t.common.whatsapp}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main navbar */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3 min-w-0">
          <img
            src="/logo.svg"
            alt={t.common.clinicName}
            className="h-10 w-10 shrink-0 rounded-xl shadow-xs"
          />
          <div className="min-w-0">
            <p className="truncate text-base font-bold text-slate-900 sm:text-lg">
              {t.common.clinicName}
            </p>
            <p className="truncate text-xs text-slate-500">
              {lang === "ar" ? clinicConfig.nameEn : clinicConfig.nameAr}
            </p>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-700">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hover:text-teal-700 transition whitespace-nowrap"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />

          {patient ? (
            <div className="hidden sm:inline-flex items-center gap-1.5">
              <Link
                href="/appointments"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition"
              >
                <CalendarCheck2 className="h-3.5 w-3.5 text-teal-600" />
                <span className="max-w-24 truncate">{patient.name.split(" ")[0]}</span>
              </Link>
              <button
                type="button"
                onClick={() => void signOutPatient()}
                title={
                  lang === "ar"
                    ? `تسجيل الخروج (${patient.email})`
                    : `Sign out (${patient.email})`
                }
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
                aria-label="Sign out"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition cursor-pointer"
            >
              <GoogleLogo className="h-3.5 w-3.5" />
              <span>{lang === "ar" ? "دخول جوجل" : "Sign in"}</span>
            </button>
          )}

          <Link
            href="/doctors"
            className="hidden sm:inline-flex items-center rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-700"
          >
            {t.common.bookNow}
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex lg:hidden items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-teal-700"
            >
              {item.label}
            </Link>
          ))}
          {patient ? (
            <button
              type="button"
              onClick={() => {
                void signOutPatient();
                setMobileOpen(false);
              }}
              className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
            >
              <span>
                {lang === "ar" ? "تسجيل الخروج" : "Sign out"} ({patient.name.split(" ")[0]})
              </span>
              <LogOut className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                void signInWithGoogle();
                setMobileOpen(false);
              }}
              className="flex w-full items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              <GoogleLogo className="h-4 w-4" />
              <span>{lang === "ar" ? "المتابعة بحساب Google" : "Continue with Google"}</span>
            </button>
          )}
          <Link
            href="/doctors"
            onClick={() => setMobileOpen(false)}
            className="block rounded-xl bg-teal-600 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-teal-700"
          >
            {t.common.bookNow}
          </Link>
        </div>
      )}
    </header>
  );
}
