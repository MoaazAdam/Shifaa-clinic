import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { clinicServiceUpsertSchema } from "@/lib/validation";
import { csrfGuard, requireAdminApi } from "@/lib/api-helpers";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  const services = await prisma.clinicService.findMany({
    orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
  });

  return NextResponse.json({ services });
}

export async function POST(request: NextRequest) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;

  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  try {
    const body = await request.json();
    const parsed = clinicServiceUpsertSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid service data" },
        { status: 400 }
      );
    }

    const service = await prisma.clinicService.create({ data: parsed.data });
    return NextResponse.json({ service }, { status: 201 });
  } catch (error) {
    console.error("Create service error:", error);
    return NextResponse.json({ error: "Failed to create service" }, { status: 400 });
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
      return NextResponse.json({ error: "Service id is required" }, { status: 400 });
    }

    const parsed = clinicServiceUpsertSchema.partial().safeParse(rest);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid service data" }, { status: 400 });
    }

    const service = await prisma.clinicService.update({
      where: { id },
      data: parsed.data,
    });
    return NextResponse.json({ service });
  } catch (error) {
    console.error("Update service error:", error);
    return NextResponse.json({ error: "Failed to update service" }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;

  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Service id required" }, { status: 400 });
  }

  await prisma.clinicService.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
