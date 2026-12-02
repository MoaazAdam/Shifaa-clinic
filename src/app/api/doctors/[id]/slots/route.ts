import { NextRequest, NextResponse } from "next/server";
import { getDoctorSlotsForDate } from "@/lib/appointments";
import { dateStringSchema } from "@/lib/validation";
import { handleApiError } from "@/lib/api-helpers";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const dateParam = searchParams.get("date");

    const parsedDate = dateStringSchema.safeParse(dateParam);
    if (!parsedDate.success) {
      return NextResponse.json(
        { error: "Valid date query parameter (YYYY-MM-DD) is required" },
        { status: 400 }
      );
    }

    const result = await getDoctorSlotsForDate(id, parsedDate.data);
    return NextResponse.json({
      doctorId: result.doctor.id,
      date: result.date,
      dayOfWeek: result.dayOfWeek,
      isWorkingDay: result.isWorkingDay,
      isBlockedDate: result.isBlockedDate,
      blockedReasonAr: result.blockedReasonAr,
      blockedReasonEn: result.blockedReasonEn,
      slots: result.slots,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
