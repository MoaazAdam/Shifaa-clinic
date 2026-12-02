import { prisma } from "@/lib/prisma";
import { clinicConfig } from "@/lib/clinic-config";
import { getClinicNow } from "@/lib/slots";
import { AdminDoctorsClient } from "@/components/admin/AdminDoctorsClient";

export const dynamic = "force-dynamic";

export default async function AdminDoctorsPage() {
  const { todayStr } = getClinicNow(clinicConfig.timezone);

  const [doctors, specialties] = await Promise.all([
    prisma.doctor.findMany({
      include: {
        specialty: true,
        schedules: { orderBy: { dayOfWeek: "asc" } },
        blockedDates: { orderBy: { date: "asc" } },
      },
      orderBy: [{ isActive: "desc" }, { nameEn: "asc" }],
    }),
    prisma.specialty.findMany({
      where: { isActive: true },
      select: { id: true, nameAr: true, nameEn: true },
      orderBy: { displayOrder: "asc" },
    }),
  ]);

  return (
    <AdminDoctorsClient
      initialDoctors={doctors}
      specialties={specialties}
      today={todayStr}
    />
  );
}
