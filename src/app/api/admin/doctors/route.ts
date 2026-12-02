import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { doctorUpsertSchema } from "@/lib/validation";
import { csrfGuard, requireAdminApi } from "@/lib/api-helpers";

const DEFAULT_SCHEDULES = [0, 1, 2, 3, 4, 5, 6].map((dayOfWeek) => ({
  dayOfWeek,
  startTime: "10:00",
  endTime: "16:00",
  slotDurationMin: 30,
  isWorkingDay: dayOfWeek !== 5, // Friday off by default
}));

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  const doctors = await prisma.doctor.findMany({
    include: {
      specialty: true,
      schedules: { orderBy: { dayOfWeek: "asc" } },
      blockedDates: { orderBy: { date: "asc" } },
    },
    orderBy: [{ isActive: "desc" }, { nameEn: "asc" }],
  });

  return NextResponse.json({ doctors });
}

export async function POST(request: NextRequest) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;

  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  try {
    const body = await request.json();
    const parsed = doctorUpsertSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid doctor details" },
        { status: 400 }
      );
    }

    const doctor = await prisma.doctor.create({
      data: {
        ...parsed.data,
        schedules: {
          create: DEFAULT_SCHEDULES,
        },
      },
      include: {
        specialty: true,
        schedules: { orderBy: { dayOfWeek: "asc" } },
        blockedDates: true,
      },
    });

    return NextResponse.json({ doctor }, { status: 201 });
  } catch (error) {
    console.error("Create doctor error:", error);
    return NextResponse.json({ error: "Failed to create doctor (check unique slug)" }, { status: 400 });
  }
}
