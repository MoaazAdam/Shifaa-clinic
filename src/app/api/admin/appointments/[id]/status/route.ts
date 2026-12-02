import { NextRequest, NextResponse } from "next/server";
import { AppointmentStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { updateAppointmentStatusSchema } from "@/lib/validation";
import { buildActiveSlotKey, isSlotOccupyingStatus } from "@/lib/slots";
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
    const parsed = updateAppointmentStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const existing = await prisma.appointment.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
    }

    const nextStatus = parsed.data.status as AppointmentStatus;
    const nextActiveSlotKey = isSlotOccupyingStatus(nextStatus)
      ? buildActiveSlotKey(existing.doctorId, existing.appointmentDate, existing.startTime)
      : null;

    const updated = await prisma.appointment.update({
      where: { id },
      data: {
        status: nextStatus,
        activeSlotKey: nextActiveSlotKey,
      },
      include: {
        doctor: { include: { specialty: true } },
      },
    });

    return NextResponse.json({ appointment: updated });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json(
        { error: "Cannot reactivate appointment because this slot was already booked by another patient." },
        { status: 409 }
      );
    }
    console.error("Update status error:", error);
    return NextResponse.json({ error: "Failed to update status" }, { status: 500 });
  }
}
