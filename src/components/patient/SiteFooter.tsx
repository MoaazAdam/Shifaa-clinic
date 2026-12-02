"use client";

import Link from "next/link";
import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { clinicConfig } from "@/lib/clinic-config";

export function SiteFooter() {
  const { lang, t } = useLanguage();

  return (
    <footer className="no-print border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <img src="/logo.svg" alt={t.common.clinicName} className="h-10 w-10 rounded-xl" />
              <div>
                <h3 className="font-bold text-slate-900">{t.common.clinicName}</h3>
                <p className="text-xs text-slate-500">
                  {lang === "ar" ? clinicConfig.nameEn : clinicConfig.nameAr}
                </p>
              </div>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">{t.common.clinicTagline}</p>
            <div className="flex items-center gap-3 pt-1 text-xs font-medium text-slate-600">
              <span>{t.home.followUs}:</span>
              <a
                href={clinicConfig.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-slate-200 px-2.5 py-1 hover:border-teal-300 hover:text-teal-700 transition"
              >
                Facebook
              </a>
              <a
                href={clinicConfig.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-slate-200 px-2.5 py-1 hover:border-teal-300 hover:text-teal-700 transition"
              >
                Instagram
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-900">{t.nav.home}</h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/doctors" className="hover:text-teal-700 transition">
                  {t.nav.doctors}
                </Link>
              </li>
              <li>
                <Link href="/appointments" className="hover:text-teal-700 transition">
                  {t.nav.manageBooking}
                </Link>
              </li>
              <li>
                <Link href="/#contact" className="hover:text-teal-700 transition">
                  {t.nav.contact}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-900">{t.nav.contact}</h4>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-teal-600" />
                <span dir="ltr">{clinicConfig.hotline}</span>
              </li>
              <li className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4 shrink-0 text-emerald-600" />
                <a
                  href={clinicConfig.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-teal-700"
                >
                  {t.common.whatsapp}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-teal-600" />
                <a href={`mailto:${clinicConfig.email}`} className="hover:text-teal-700">
                  {clinicConfig.email}
                </a>
              </li>
            </ul>
          </div>

          {/* Location & Hours */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-900">{t.common.address}</h4>
            <div className="space-y-2 text-sm text-slate-600">
              <p className="flex items-start gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-teal-600 mt-0.5" />
                <span>{lang === "ar" ? clinicConfig.addressAr : clinicConfig.addressEn}</span>
              </p>
              <p className="flex items-start gap-2">
                <Clock className="h-4 w-4 shrink-0 text-teal-600 mt-0.5" />
                <span>{lang === "ar" ? clinicConfig.hoursAr : clinicConfig.hoursEn}</span>
              </p>
              <a
                href={clinicConfig.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:underline pt-1"
              >
                <span>{t.common.openMaps}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-100 pt-6 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} {t.common.clinicName} — Demo Healthcare Appointment System
        </div>
      </div>
    </footer>
  );
}
