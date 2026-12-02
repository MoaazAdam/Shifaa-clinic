import Link from "next/link";
import { AppointmentStatus } from "@prisma/client";
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { clinicConfig } from "@/lib/clinic-config";
import { getServerI18n } from "@/lib/i18n/server";
import { addDaysToDateStr, findNextAvailableSlot, getClinicNow } from "@/lib/slots";
import { SiteHeader } from "@/components/patient/SiteHeader";
import { SiteFooter } from "@/components/patient/SiteFooter";
import { MedicalIcon } from "@/components/MedicalIcon";
import { DoctorCard, type DoctorCardData } from "@/components/patient/DoctorCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { lang, t } = await getServerI18n();
  const clinicNow = getClinicNow(clinicConfig.timezone);
  const horizonEnd = addDaysToDateStr(clinicNow.todayStr, 14);

  const [specialties, rawDoctors, services] = await Promise.all([
    prisma.specialty.findMany({
      where: { isActive: true },
      orderBy: [{ displayOrder: "asc" }, { nameEn: "asc" }],
      include: { _count: { select: { doctors: true } } },
    }),
    prisma.doctor.findMany({
      where: { isActive: true, specialty: { isActive: true } },
      include: {
        specialty: true,
        schedules: true,
        blockedDates: {
          where: { date: { gte: clinicNow.todayStr, lte: horizonEnd } },
        },
        appointments: {
          where: {
            appointmentDate: { gte: clinicNow.todayStr, lte: horizonEnd },
            status: { notIn: [AppointmentStatus.CANCELLED, AppointmentStatus.NO_SHOW] },
          },
          select: { appointmentDate: true, startTime: true },
        },
      },
      orderBy: { yearsExperience: "desc" },
      take: 6,
    }),
    prisma.clinicService.findMany({
      where: { isActive: true },
      orderBy: [{ displayOrder: "asc" }],
    }),
  ]);

  const doctors: DoctorCardData[] = rawDoctors.map((doc) => {
    const blockedSet = new Set(doc.blockedDates.map((b) => b.date));
    const bookedByDate = new Map<string, Set<string>>();
    for (const appt of doc.appointments) {
      const set = bookedByDate.get(appt.appointmentDate) ?? new Set<string>();
      set.add(appt.startTime);
      bookedByDate.set(appt.appointmentDate, set);
    }

    return {
      id: doc.id,
      slug: doc.slug,
      nameAr: doc.nameAr,
      nameEn: doc.nameEn,
      titleAr: doc.titleAr,
      titleEn: doc.titleEn,
      qualificationsAr: doc.qualificationsAr,
      qualificationsEn: doc.qualificationsEn,
      yearsExperience: doc.yearsExperience,
      newVisitFee: doc.newVisitFee,
      followUpFee: doc.followUpFee,
      avatarUrl: doc.avatarUrl,
      specialty: {
        slug: doc.specialty.slug,
        nameAr: doc.specialty.nameAr,
        nameEn: doc.specialty.nameEn,
      },
      workingDays: doc.schedules.filter((s) => s.isWorkingDay).map((s) => s.dayOfWeek),
      nextAvailable: findNextAvailableSlot({
        schedules: doc.schedules,
        blockedDates: blockedSet,
        bookedByDate,
        clinicNow,
      }),
    };
  });

  const DirectionalArrow = lang === "ar" ? ArrowLeft : ArrowRight;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-teal-50/70 via-white to-white">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7 space-y-6">
                <span className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-teal-800 shadow-xs">
                  <ShieldCheck className="h-4 w-4 text-teal-600" />
                  {t.hero.badge}
                </span>

                <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl leading-tight">
                  {t.hero.title}
                </h1>

                <p className="max-w-2xl text-base text-slate-600 leading-relaxed sm:text-lg">
                  {t.hero.subtitle}
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/doctors"
                    className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-teal-700"
                  >
                    <CalendarCheck className="h-4 w-4" />
                    <span>{t.hero.primaryCta}</span>
                    <DirectionalArrow className="h-4 w-4" />
                  </Link>

                  <Link
                    href="/appointments"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-800 shadow-xs transition hover:border-teal-300 hover:bg-teal-50/50"
                  >
                    {t.hero.secondaryCta}
                  </Link>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 sm:grid-cols-4">
                  <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-2xs">
                    <p className="text-xl font-extrabold text-teal-700">{specialties.length}+</p>
                    <p className="text-xs font-medium text-slate-600">{t.hero.statSpecialties}</p>
                  </div>
                  <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-2xs">
                    <p className="text-xl font-extrabold text-teal-700">{doctors.length}</p>
                    <p className="text-xs font-medium text-slate-600">{t.hero.statDoctors}</p>
                  </div>
                  <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-2xs">
                    <p className="text-xl font-extrabold text-teal-700">10 {t.common.minutes}</p>
                    <p className="text-xs font-medium text-slate-600">{t.hero.statWait}</p>
                  </div>
                  <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-2xs">
                    <p className="text-xl font-extrabold text-teal-700">98%</p>
                    <p className="text-xs font-medium text-slate-600">{t.hero.statSatisfaction}</p>
                  </div>
                </div>
              </div>

              {/* Quick Hotline & How-it-works Card */}
              <div className="lg:col-span-5 space-y-4">
                <div className="rounded-2xl border border-teal-200 bg-white p-6 shadow-sm space-y-5">
                  <div className="flex items-start justify-between gap-3 rounded-xl bg-slate-900 p-4 text-white">
                    <div>
                      <p className="text-xs font-medium text-teal-300">{t.hero.emergencyLabel}</p>
                      <p className="mt-1 text-xl font-extrabold" dir="ltr">
                        {clinicConfig.hotline}
                      </p>
                      <p className="mt-1 text-xs text-slate-300">{t.hero.emergencyTitle}</p>
                    </div>
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-500 text-white"
                      aria-label={t.common.hotline}
                    >
                      <Phone className="h-5 w-5" />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h2 className="text-sm font-bold text-slate-900">{t.home.howItWorksTitle}</h2>
                    <div className="space-y-3 text-xs">
                      <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-600 font-bold text-white">
                          1
                        </span>
                        <div>
                          <p className="font-bold text-slate-900">{t.home.step1Title}</p>
                          <p className="mt-0.5 text-slate-600">{t.home.step1Desc}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-600 font-bold text-white">
                          2
                        </span>
                        <div>
                          <p className="font-bold text-slate-900">{t.home.step2Title}</p>
                          <p className="mt-0.5 text-slate-600">{t.home.step2Desc}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-600 font-bold text-white">
                          3
                        </span>
                        <div>
                          <p className="font-bold text-slate-900">{t.home.step3Title}</p>
                          <p className="mt-0.5 text-slate-600">{t.home.step3Desc}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Specialties */}
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">{t.home.specialtiesTitle}</h2>
              <p className="mt-1 text-sm text-slate-600">{t.home.specialtiesSubtitle}</p>
            </div>
            <Link
              href="/doctors"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:underline"
            >
              <span>{t.home.viewAllDoctors}</span>
              <DirectionalArrow className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {specialties.map((spec) => (
              <Link
                key={spec.id}
                href={`/doctors?specialty=${spec.slug}`}
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-teal-400 hover:shadow-md"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700 group-hover:bg-teal-600 group-hover:text-white transition">
                  <MedicalIcon name={spec.icon} className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">
                  {lang === "ar" ? spec.nameAr : spec.nameEn}
                </h3>
                <p className="mt-1 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                  {lang === "ar" ? spec.descriptionAr : spec.descriptionEn}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* Doctors Showcase */}
        <section className="border-y border-slate-200/80 bg-white py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900">{t.home.doctorsTitle}</h2>
                <p className="mt-1 text-sm text-slate-600">{t.home.doctorsSubtitle}</p>
              </div>
              <Link
                href="/doctors"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:underline"
              >
                <span>{t.home.viewAllDoctors}</span>
                <DirectionalArrow className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {doctors.map((doctor) => (
                <DoctorCard key={doctor.id} doctor={doctor} />
              ))}
            </div>
          </div>
        </section>

        {/* Clinic Services */}
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="mb-6">
            <h2 className="text-2xl font-extrabold text-slate-900">{t.home.servicesTitle}</h2>
            <p className="mt-1 text-sm text-slate-600">{t.home.servicesSubtitle}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <div
                key={service.id}
                className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <MedicalIcon name={service.icon} className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {lang === "ar" ? service.nameAr : service.nameEn}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    {lang === "ar" ? service.descriptionAr : service.descriptionEn}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Contact & Location Section */}
        <section id="contact" className="border-t border-slate-200 bg-white py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mb-8">
              <h2 className="text-2xl font-extrabold text-slate-900">{t.home.contactTitle}</h2>
              <p className="mt-1 text-sm text-slate-600">{t.home.contactSubtitle}</p>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">{t.common.hotline}</p>
                    <p className="text-base font-bold text-slate-900" dir="ltr">
                      {clinicConfig.hotline}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
                    <MessageCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">{t.common.whatsapp}</p>
                    <a
                      href={clinicConfig.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-bold text-emerald-700 hover:underline"
                    >
                      {t.common.whatsapp}
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-white">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">{t.common.email}</p>
                    <a
                      href={`mailto:${clinicConfig.email}`}
                      className="text-sm font-bold text-slate-900 hover:text-teal-700"
                    >
                      {clinicConfig.email}
                    </a>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 space-y-4 lg:col-span-2">
                <div className="grid gap-6 sm:grid-cols-2">
                  <div className="space-y-2">
                    <p className="flex items-center gap-2 text-sm font-bold text-slate-900">
                      <MapPin className="h-4 w-4 text-teal-600" />
                      {t.common.address}
                    </p>
                    <p className="text-sm text-slate-700">
                      {lang === "ar" ? clinicConfig.addressAr : clinicConfig.addressEn}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="flex items-center gap-2 text-sm font-bold text-slate-900">
                      <Clock className="h-4 w-4 text-teal-600" />
                      {t.common.workingHours}
                    </p>
                    <p className="text-sm text-slate-700">
                      {lang === "ar" ? clinicConfig.hoursAr : clinicConfig.hoursEn}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-200">
                  <a
                    href={clinicConfig.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-teal-700 transition"
                  >
                    <span>{t.common.openMaps}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href={clinicConfig.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>{t.common.whatsapp}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
