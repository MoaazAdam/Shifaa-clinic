import { NextRequest, NextResponse } from "next/server";
import { AppointmentStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getPatientSession } from "@/lib/patient-auth";
import { rescheduleMyAppointmentById } from "@/lib/appointments";
import { dateStringSchema, timeStringSchema } from "@/lib/validation";
import { csrfGuard, handleApiError } from "@/lib/api-helpers";

const myAppointmentPatchSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("CANCEL"),
    appointmentId: z.string().min(1),
  }),
  z.object({
    action: z.literal("RESCHEDULE"),
    appointmentId: z.string().min(1),
    appointmentDate: dateStringSchema,
    startTime: timeStringSchema,
  }),
]);

export async function GET() {
  const patient = await getPatientSession();
  if (!patient) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const appointments = await prisma.appointment.findMany({
    where: { patientUserId: patient.userId },
    include: {
      doctor: {
        include: { specialty: true },
      },
    },
    orderBy: [{ appointmentDate: "desc" }, { startTime: "desc" }],
  });

  return NextResponse.json(
    { appointments },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(request: NextRequest) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;

  const patient = await getPatientSession();
  if (!patient) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = myAppointmentPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid request" },
        { status: 400 }
      );
    }

    const data = parsed.data;

    if (data.action === "RESCHEDULE") {
      const updated = await rescheduleMyAppointmentById({
        appointmentId: data.appointmentId,
        patientUserId: patient.userId,
        appointmentDate: data.appointmentDate,
        startTime: data.startTime,
      });
      return NextResponse.json({ appointment: updated });
    }

    const existing = await prisma.appointment.findFirst({
      where: {
        id: data.appointmentId,
        patientUserId: patient.userId,
      },
    });

    if (!existing) {
      return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
    }

    if (
      existing.status !== AppointmentStatus.PENDING &&
      existing.status !== AppointmentStatus.CONFIRMED
    ) {
      return NextResponse.json(
        { error: "Only pending or confirmed appointments can be cancelled" },
        { status: 400 }
      );
    }

    const cancelled = await prisma.appointment.update({
      where: { id: existing.id },
      data: {
        status: AppointmentStatus.CANCELLED,
        activeSlotKey: null,
      },
      include: {
        doctor: { include: { specialty: true } },
      },
    });

    return NextResponse.json({ appointment: cancelled });
  } catch (error) {
    return handleApiError(error);
  }
}
