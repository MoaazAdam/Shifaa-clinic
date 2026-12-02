import Link from "next/link";
import { notFound } from "next/navigation";
import { Award, CalendarDays, ChevronLeft, ChevronRight, Globe2, Stethoscope } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getServerI18n } from "@/lib/i18n/server";
import { formatTimeDisplay } from "@/lib/slots";
import { SiteHeader } from "@/components/patient/SiteHeader";
import { SiteFooter } from "@/components/patient/SiteFooter";
import { DoctorBookingFlow } from "@/components/patient/DoctorBookingFlow";

export const dynamic = "force-dynamic";

export default async function DoctorProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { lang, t } = await getServerI18n();

  const doctor = await prisma.doctor.findUnique({
    where: { slug },
    include: {
      specialty: true,
      schedules: { orderBy: { dayOfWeek: "asc" } },
    },
  });

  if (!doctor || !doctor.isActive) {
    notFound();
  }

  const name = lang === "ar" ? doctor.nameAr : doctor.nameEn;
  const title = lang === "ar" ? doctor.titleAr : doctor.titleEn;
  const specName = lang === "ar" ? doctor.specialty.nameAr : doctor.specialty.nameEn;
  const qualifications = lang === "ar" ? doctor.qualificationsAr : doctor.qualificationsEn;
  const bio = lang === "ar" ? doctor.bioAr : doctor.bioEn;

  const BackIcon = lang === "ar" ? ChevronRight : ChevronLeft;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <SiteHeader />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 space-y-6">
        <div className="no-print">
          <Link
            href="/doctors"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:underline"
          >
            <BackIcon className="h-4 w-4" />
            <span>{t.home.viewAllDoctors}</span>
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* Left Column: Doctor Bio & Schedule */}
          <div className="no-print lg:col-span-5 space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
              <div className="flex items-start gap-4">
                <img
                  src={doctor.avatarUrl}
                  alt={name}
                  className="h-20 w-20 shrink-0 rounded-2xl border border-teal-100 bg-teal-50 object-cover"
                />
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-700">
                    <Stethoscope className="h-3.5 w-3.5" />
                    {specName}
                  </span>
                  <h1 className="mt-1.5 text-xl font-extrabold text-slate-900">{name}</h1>
                  <p className="text-sm font-medium text-slate-600">{title}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3.5 border border-slate-100">
                <div>
                  <p className="text-xs text-slate-500">{t.doctors.newVisit}</p>
                  <p className="text-base font-extrabold text-teal-700">
                    {doctor.newVisitFee} {t.common.currency}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">{t.doctors.followUp}</p>
                  <p className="text-base font-extrabold text-slate-900">
                    {doctor.followUpFee} {t.common.currency}
                  </p>
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                    <Award className="h-4 w-4 text-teal-600" />
                    {t.doctors.qualificationsLabel}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">{qualifications}</p>
                </div>

                <div>
                  <p className="text-xs font-bold text-slate-700">{t.doctors.bioLabel}</p>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">{bio}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-700">
                    <Globe2 className="h-4 w-4 text-teal-600" />
                    {t.doctors.languagesLabel}:
                  </span>
                  {doctor.languages.map((l) => (
                    <span
                      key={l}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-semibold uppercase text-slate-700"
                    >
                      {l}
                    </span>
                  ))}
                  <span className="ms-auto text-xs font-semibold text-slate-500">
                    {doctor.yearsExperience} {t.common.yearsExp}
                  </span>
                </div>
              </div>
            </div>

            {/* Weekly Schedule */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
              <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <CalendarDays className="h-4 w-4 text-teal-600" />
                {t.doctors.scheduleLabel}
              </h2>
              <div className="divide-y divide-slate-100 text-xs">
                {doctor.schedules.map((s) => (
                  <div key={s.id} className="flex items-center justify-between py-2">
                    <span className="font-semibold text-slate-700">
                      {t.weekdays[s.dayOfWeek]}
                    </span>
                    {s.isWorkingDay ? (
                      <span className="font-medium text-teal-700">
                        {formatTimeDisplay(s.startTime, lang)} – {formatTimeDisplay(s.endTime, lang)}
                      </span>
                    ) : (
                      <span className="text-slate-400">{t.doctors.offDay}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Real-Time Booking Widget */}
          <div className="lg:col-span-7">
            <DoctorBookingFlow
              doctorId={doctor.id}
              doctorNameAr={doctor.nameAr}
              doctorNameEn={doctor.nameEn}
              newVisitFee={doctor.newVisitFee}
              followUpFee={doctor.followUpFee}
            />
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
