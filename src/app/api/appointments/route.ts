import { NextRequest, NextResponse } from "next/server";
import { createAppointmentSchema } from "@/lib/validation";
import { createBookedAppointment } from "@/lib/appointments";
import { getPatientSession } from "@/lib/patient-auth";
import { checkRateLimit, getClientIp } from "@/lib/security";
import { csrfGuard, handleApiError } from "@/lib/api-helpers";

export async function POST(request: NextRequest) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;

  const patientSession = await getPatientSession();
  if (!patientSession) {
    return NextResponse.json(
      { error: "Please sign in with Google to confirm your appointment.", code: "UNAUTHORIZED" },
      { status: 401 }
    );
  }

  const ip = getClientIp(request);
  const rate = checkRateLimit(`booking:${ip}`, 15, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many booking requests. Please wait a moment.", code: "RATE_LIMITED" },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  try {
    const body = await request.json();
    const parsed = createAppointmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid booking details",
          issues: parsed.error.issues,
          code: "VALIDATION_ERROR",
        },
        { status: 400 }
      );
    }

    const appointment = await createBookedAppointment({
      ...parsed.data,
      patientUserId: patientSession.userId,
      source: "ONLINE",
      status: "PENDING",
    });

    return NextResponse.json({ appointment }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
