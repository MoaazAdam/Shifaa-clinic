import { NextRequest, NextResponse } from "next/server";
import { AppointmentStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { clinicConfig } from "@/lib/clinic-config";
import { getClinicNow } from "@/lib/slots";
import { adminCreateAppointmentSchema } from "@/lib/validation";
import { createBookedAppointment } from "@/lib/appointments";
import { csrfGuard, handleApiError, requireAdminApi } from "@/lib/api-helpers";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  const { searchParams } = new URL(request.url);
  const dateFilter = searchParams.get("dateFilter") || "upcoming";
  const customDate = searchParams.get("date") || "";
  const doctorId = searchParams.get("doctorId") || "";
  const status = searchParams.get("status") || "";
  const search = searchParams.get("search")?.trim() || "";

  const { todayStr } = getClinicNow(clinicConfig.timezone);

  const where: Prisma.AppointmentWhereInput = {};

  if (dateFilter === "today") {
    where.appointmentDate = todayStr;
  } else if (dateFilter === "upcoming") {
    where.appointmentDate = { gte: todayStr };
  } else if (dateFilter === "custom" && /^\d{4}-\d{2}-\d{2}$/.test(customDate)) {
    where.appointmentDate = customDate;
  }

  if (doctorId) {
    where.doctorId = doctorId;
  }

  if (
    status &&
    Object.values(AppointmentStatus).includes(status as AppointmentStatus)
  ) {
    where.status = status as AppointmentStatus;
  }

  if (search) {
    where.OR = [
      { patientName: { contains: search, mode: "insensitive" } },
      { patientPhone: { contains: search } },
      { bookingCode: { contains: search, mode: "insensitive" } },
    ];
  }

  const appointments = await prisma.appointment.findMany({
    where,
    include: {
      doctor: {
        include: { specialty: true },
      },
    },
    orderBy: [{ appointmentDate: "asc" }, { startTime: "asc" }],
    take: 200,
  });

  return NextResponse.json(
    { today: todayStr, appointments },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: NextRequest) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;

  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  try {
    const body = await request.json();
    const parsed = adminCreateAppointmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid appointment data" },
        { status: 400 }
      );
    }

    const appointment = await createBookedAppointment({
      ...parsed.data,
      allowPastToday: parsed.data.source === "WALK_IN",
    });

    return NextResponse.json({ appointment }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
