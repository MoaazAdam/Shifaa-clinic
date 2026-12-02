import { AppointmentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { clinicConfig } from "@/lib/clinic-config";
import { getServerI18n } from "@/lib/i18n/server";
import { addDaysToDateStr, findNextAvailableSlot, getClinicNow } from "@/lib/slots";
import { SiteHeader } from "@/components/patient/SiteHeader";
import { SiteFooter } from "@/components/patient/SiteFooter";
import { DoctorsDirectoryClient } from "@/components/patient/DoctorsDirectoryClient";
import type { DoctorCardData } from "@/components/patient/DoctorCard";

export const dynamic = "force-dynamic";

export default async function DoctorsPage({
  searchParams,
}: {
  searchParams: Promise<{ specialty?: string }>;
}) {
  const { specialty = "" } = await searchParams;
  const { t } = await getServerI18n();
  const clinicNow = getClinicNow(clinicConfig.timezone);
  const horizonEnd = addDaysToDateStr(clinicNow.todayStr, 14);

  const [specialties, rawDoctors] = await Promise.all([
    prisma.specialty.findMany({
      where: { isActive: true },
      orderBy: [{ displayOrder: "asc" }, { nameEn: "asc" }],
      select: { id: true, slug: true, nameAr: true, nameEn: true },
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
      orderBy: [{ yearsExperience: "desc" }, { nameEn: "asc" }],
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

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <SiteHeader />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {t.doctors.directoryTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{t.doctors.directorySubtitle}</p>
        </div>

        <DoctorsDirectoryClient
          doctors={doctors}
          specialties={specialties}
          initialSpecialty={specialty}
        />
      </main>

      <SiteFooter />
    </div>
  );
}
