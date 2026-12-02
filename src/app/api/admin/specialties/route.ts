import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { specialtyUpsertSchema } from "@/lib/validation";
import { csrfGuard, requireAdminApi } from "@/lib/api-helpers";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  const specialties = await prisma.specialty.findMany({
    include: { _count: { select: { doctors: true } } },
    orderBy: [{ displayOrder: "asc" }, { nameEn: "asc" }],
  });

  return NextResponse.json({ specialties });
}

export async function POST(request: NextRequest) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;

  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  try {
    const body = await request.json();
    const parsed = specialtyUpsertSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid specialty data" },
        { status: 400 }
      );
    }

    const specialty = await prisma.specialty.create({
      data: parsed.data,
      include: { _count: { select: { doctors: true } } },
    });

    return NextResponse.json({ specialty }, { status: 201 });
  } catch (error) {
    console.error("Create specialty error:", error);
    return NextResponse.json({ error: "Failed to create specialty (check slug)" }, { status: 400 });
  }
}

export async function PATCH(request: NextRequest) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;

  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  try {
    const body = await request.json();
    const { id, ...rest } = body as { id?: string } & Record<string, unknown>;
    if (!id) {
      return NextResponse.json({ error: "Specialty id is required" }, { status: 400 });
    }

    const parsed = specialtyUpsertSchema.partial().safeParse(rest);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input" }, { status: 400 });
    }

    const specialty = await prisma.specialty.update({
      where: { id },
      data: parsed.data,
      include: { _count: { select: { doctors: true } } },
    });

    return NextResponse.json({ specialty });
  } catch (error) {
    console.error("Update specialty error:", error);
    return NextResponse.json({ error: "Failed to update specialty" }, { status: 400 });
  }
}
