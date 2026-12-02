import { prisma } from "@/lib/prisma";
import { AdminSpecialtiesClient } from "@/components/admin/AdminSpecialtiesClient";

export const dynamic = "force-dynamic";

export default async function AdminSpecialtiesPage() {
  const [specialties, services] = await Promise.all([
    prisma.specialty.findMany({
      include: { _count: { select: { doctors: true } } },
      orderBy: [{ displayOrder: "asc" }, { nameEn: "asc" }],
    }),
    prisma.clinicService.findMany({
      orderBy: [{ displayOrder: "asc" }],
    }),
  ]);

  return (
    <AdminSpecialtiesClient
      initialSpecialties={specialties}
      initialServices={services}
    />
  );
}
