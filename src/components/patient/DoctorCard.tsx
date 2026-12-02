"use client";

import Link from "next/link";
import { CalendarCheck2, Clock, Sparkles } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { formatTimeDisplay } from "@/lib/slots";

export interface DoctorCardData {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  titleAr: string;
  titleEn: string;
  qualificationsAr: string;
  qualificationsEn: string;
  yearsExperience: number;
  newVisitFee: number;
  followUpFee: number;
  avatarUrl: string;
  specialty: {
    slug: string;
    nameAr: string;
    nameEn: string;
  };
  workingDays: number[];
  nextAvailable: {
    date: string;
    startTime: string;
    endTime: string;
  } | null;
}

export function DoctorCard({ doctor }: { doctor: DoctorCardData }) {
  const { lang, t } = useLanguage();

  const name = lang === "ar" ? doctor.nameAr : doctor.nameEn;
  const title = lang === "ar" ? doctor.titleAr : doctor.titleEn;
  const qualifications = lang === "ar" ? doctor.qualificationsAr : doctor.qualificationsEn;
  const specialtyName = lang === "ar" ? doctor.specialty.nameAr : doctor.specialty.nameEn;

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-teal-300 hover:shadow-md">
      <div>
        <div className="flex items-start gap-4">
          <img
            src={doctor.avatarUrl}
            alt={name}
            className="h-16 w-16 shrink-0 rounded-2xl border border-teal-100 bg-teal-50 object-cover"
          />
          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-700">
              {specialtyName}
            </span>
            <h3 className="mt-1.5 truncate text-lg font-bold text-slate-900 group-hover:text-teal-700 transition">
              {name}
            </h3>
            <p className="text-xs font-medium text-slate-600 line-clamp-1">{title}</p>
          </div>
        </div>

        <p className="mt-3 text-xs text-slate-500 line-clamp-2 leading-relaxed">
          {qualifications}
        </p>

        {/* Next Available Slot Badge */}
        <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-3">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
              <CalendarCheck2 className="h-3.5 w-3.5 text-teal-600" />
              {t.doctors.nextAvailable}
            </span>
            {doctor.nextAvailable ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700 border border-emerald-200">
                <Sparkles className="h-3 w-3" />
                <span dir="ltr">{doctor.nextAvailable.date}</span>
                <span>•</span>
                <span>{formatTimeDisplay(doctor.nextAvailable.startTime, lang)}</span>
              </span>
            ) : (
              <span className="text-slate-400 font-medium">{t.doctors.noSlotsSoon}</span>
            )}
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-1">
            {doctor.workingDays.map((dayIdx) => (
              <span
                key={dayIdx}
                className="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 border border-slate-200"
              >
                {t.weekdays[dayIdx]}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <div>
          <p className="text-[11px] font-medium text-slate-500">
            {t.doctors.newVisit} / {t.doctors.followUp}
          </p>
          <p className="text-sm font-bold text-slate-900">
            {doctor.newVisitFee} / {doctor.followUpFee} {t.common.currency}
          </p>
          <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-slate-500">
            <Clock className="h-3 w-3 text-teal-600" />
            {doctor.yearsExperience} {t.common.yearsExp}
          </p>
        </div>

        <Link
          href={`/doctors/${doctor.slug}`}
          className="inline-flex items-center justify-center rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-teal-700"
        >
          {t.common.viewProfile}
        </Link>
      </div>
    </article>
  );
}
