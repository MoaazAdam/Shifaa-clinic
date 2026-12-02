import { prisma } from "@/lib/prisma";
import { clinicConfig } from "@/lib/clinic-config";
import { getClinicNow } from "@/lib/slots";
import { AdminOverviewClient } from "@/components/admin/AdminOverviewClient";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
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

  return (
    <AdminOverviewClient
      today={todayStr}
      initialAppointments={todaysAppointments}
      activeDoctorsCount={activeDoctorsCount}
      doctors={doctors}
    />
  );
}
