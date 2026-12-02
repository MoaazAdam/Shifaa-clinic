import { NextResponse } from "next/server";
import { AppointmentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { clinicConfig } from "@/lib/clinic-config";
import { getClinicNow } from "@/lib/slots";
import { requireAdminApi } from "@/lib/api-helpers";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  const { todayStr } = getClinicNow(clinicConfig.timezone);

  const [todaysAppointments, activeDoctorsCount, doctors] = await Promise.all([
    prisma.appointment.findMany({
      where: { appointmentDate: todayStr },
      include: {
        doctor: {
          include: { specialty: true },
        },
      },
      orderBy: [{ startTime: "asc" }],
    }),
    prisma.doctor.count({ where: { isActive: true } }),
    prisma.doctor.findMany({
      where: { isActive: true },
      select: { id: true, nameAr: true, nameEn: true },
      orderBy: { nameEn: "asc" },
    }),
  ]);

  const kpis = {
    todayTotal: todaysAppointments.filter((a) => a.status !== AppointmentStatus.CANCELLED).length,
    pendingCount: todaysAppointments.filter((a) => a.status === AppointmentStatus.PENDING).length,
    checkedInCount: todaysAppointments.filter((a) => a.status === AppointmentStatus.CHECKED_IN).length,
    completedCount: todaysAppointments.filter((a) => a.status === AppointmentStatus.COMPLETED).length,
    activeDoctorsCount,
  };

  return NextResponse.json(
    {
      today: todayStr,
      kpis,
      todaysAppointments,
      doctors,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
