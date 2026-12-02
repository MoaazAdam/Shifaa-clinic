import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { doctorUpsertSchema } from "@/lib/validation";
import { csrfGuard, requireAdminApi } from "@/lib/api-helpers";

export async function PATCH(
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
    const parsed = doctorUpsertSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid doctor update" },
        { status: 400 }
      );
    }

    const doctor = await prisma.doctor.update({
      where: { id },
      data: parsed.data,
      include: {
        specialty: true,
        schedules: { orderBy: { dayOfWeek: "asc" } },
        blockedDates: { orderBy: { date: "asc" } },
      },
    });

    return NextResponse.json({ doctor });
  } catch (error) {
    console.error("Update doctor error:", error);
    return NextResponse.json({ error: "Failed to update doctor" }, { status: 400 });
  }
}
