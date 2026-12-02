import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { weeklyScheduleSchema } from "@/lib/validation";
import { csrfGuard, requireAdminApi } from "@/lib/api-helpers";

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;

  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = weeklyScheduleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid schedule" },
        { status: 400 }
      );
    }

    await prisma.$transaction(
      parsed.data.schedules.map((item) =>
        prisma.doctorSchedule.upsert({
          where: {
            doctorId_dayOfWeek: {
              doctorId: id,
              dayOfWeek: item.dayOfWeek,
            },
          },
          update: item,
          create: {
            doctorId: id,
            ...item,
          },
        })
      )
    );

    const schedules = await prisma.doctorSchedule.findMany({
      where: { doctorId: id },
      orderBy: { dayOfWeek: "asc" },
    });

    return NextResponse.json({ schedules });
  } catch (error) {
    console.error("Update schedule error:", error);
    return NextResponse.json({ error: "Failed to save schedule" }, { status: 500 });
  }
}
