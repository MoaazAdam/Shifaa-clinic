import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { blockedDateSchema } from "@/lib/validation";
import { csrfGuard, requireAdminApi } from "@/lib/api-helpers";

export async function POST(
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
    const parsed = blockedDateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid blocked date" },
        { status: 400 }
      );
    }

    const blockedDate = await prisma.doctorBlockedDate.upsert({
      where: {
        doctorId_date: {
          doctorId: id,
          date: parsed.data.date,
        },
      },
      update: {
        reasonAr: parsed.data.reasonAr,
        reasonEn: parsed.data.reasonEn,
      },
      create: {
        doctorId: id,
        date: parsed.data.date,
        reasonAr: parsed.data.reasonAr,
        reasonEn: parsed.data.reasonEn,
      },
    });

    return NextResponse.json({ blockedDate }, { status: 201 });
  } catch (error) {
    console.error("Add blocked date error:", error);
    return NextResponse.json({ error: "Failed to add blocked date" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;

  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  const { id } = await context.params;
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date");

  if (!date) {
    return NextResponse.json({ error: "date query param required" }, { status: 400 });
  }

  await prisma.doctorBlockedDate.deleteMany({
    where: { doctorId: id, date },
  });

  return NextResponse.json({ ok: true });
}
