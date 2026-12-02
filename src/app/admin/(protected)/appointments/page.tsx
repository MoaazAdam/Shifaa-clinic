import { prisma } from "@/lib/prisma";
import { clinicConfig } from "@/lib/clinic-config";
import { getClinicNow } from "@/lib/slots";
import { AdminAppointmentsClient } from "@/components/admin/AdminAppointmentsClient";

export const dynamic = "force-dynamic";

export default async function AdminAppointmentsPage() {
  const { todayStr } = getClinicNow(clinicConfig.timezone);

  const [appointments, doctors] = await Promise.all([
    prisma.appointment.findMany({
      where: { appointmentDate: { gte: todayStr } },
      include: {
        doctor: { include: { specialty: true } },
      },
      orderBy: [{ appointmentDate: "asc" }, { startTime: "asc" }],
      take: 200,
    }),
    prisma.doctor.findMany({
      where: { isActive: true },
      select: {
        id: true,
        nameAr: true,
        nameEn: true,
        newVisitFee: true,
        followUpFee: true,
      },
      orderBy: { nameEn: "asc" },
    }),
  ]);

  return (
    <AdminAppointmentsClient
      today={todayStr}
      initialAppointments={appointments}
      doctors={doctors}
    />
  );
}
