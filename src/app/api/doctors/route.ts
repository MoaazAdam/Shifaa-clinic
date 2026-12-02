import { NextRequest, NextResponse } from "next/server";
import { AppointmentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { clinicConfig } from "@/lib/clinic-config";
import { addDaysToDateStr, findNextAvailableSlot, getClinicNow } from "@/lib/slots";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const specialty = searchParams.get("specialty")?.trim() || "";
    const search = searchParams.get("search")?.trim() || "";

    const clinicNow = getClinicNow(clinicConfig.timezone);
    const horizonEnd = addDaysToDateStr(clinicNow.todayStr, 14);

    const doctors = await prisma.doctor.findMany({
      where: {
        isActive: true,
        specialty: {
          isActive: true,
          ...(specialty ? { slug: specialty } : {}),
        },
        ...(search
          ? {
              OR: [
                { nameAr: { contains: search, mode: "insensitive" } },
                { nameEn: { contains: search, mode: "insensitive" } },
                { titleAr: { contains: search, mode: "insensitive" } },
                { titleEn: { contains: search, mode: "insensitive" } },
                { specialty: { nameAr: { contains: search, mode: "insensitive" } } },
                { specialty: { nameEn: { contains: search, mode: "insensitive" } } },
              ],
            }
          : {}),
      },
      include: {
        specialty: true,
        schedules: true,
        blockedDates: {
          where: {
            date: { gte: clinicNow.todayStr, lte: horizonEnd },
          },
        },
        appointments: {
          where: {
            appointmentDate: { gte: clinicNow.todayStr, lte: horizonEnd },
            status: { notIn: [AppointmentStatus.CANCELLED, AppointmentStatus.NO_SHOW] },
          },
          select: {
            appointmentDate: true,
            startTime: true,
          },
        },
      },
      orderBy: [{ yearsExperience: "desc" }, { nameEn: "asc" }],
    });

    const payload = doctors.map((doc) => {
      const blockedSet = new Set(doc.blockedDates.map((b) => b.date));
      const bookedByDate = new Map<string, Set<string>>();
      for (const appt of doc.appointments) {
        const set = bookedByDate.get(appt.appointmentDate) ?? new Set<string>();
        set.add(appt.startTime);
        bookedByDate.set(appt.appointmentDate, set);
      }

      const nextAvailable = findNextAvailableSlot({
        schedules: doc.schedules,
        blockedDates: blockedSet,
        bookedByDate,
        clinicNow,
      });

      return {
        id: doc.id,
        slug: doc.slug,
        nameAr: doc.nameAr,
        nameEn: doc.nameEn,
        titleAr: doc.titleAr,
        titleEn: doc.titleEn,
        qualificationsAr: doc.qualificationsAr,
        qualificationsEn: doc.qualificationsEn,
        languages: doc.languages,
        yearsExperience: doc.yearsExperience,
        newVisitFee: doc.newVisitFee,
        followUpFee: doc.followUpFee,
        avatarUrl: doc.avatarUrl,
        specialty: {
          id: doc.specialty.id,
          slug: doc.specialty.slug,
          nameAr: doc.specialty.nameAr,
          nameEn: doc.specialty.nameEn,
        },
        workingDays: doc.schedules.filter((s) => s.isWorkingDay).map((s) => s.dayOfWeek),
        nextAvailable,
      };
    });

    return NextResponse.json({ doctors: payload });
  } catch (error) {
    console.error("GET /api/doctors error:", error);
    return NextResponse.json({ error: "Failed to load doctors" }, { status: 500 });
  }
}
