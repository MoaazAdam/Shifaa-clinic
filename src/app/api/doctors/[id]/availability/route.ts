import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { clinicConfig } from "@/lib/clinic-config";
import { addDaysToDateStr, getClinicNow, getDayOfWeek } from "@/lib/slots";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const clinicNow = getClinicNow(clinicConfig.timezone);
  const horizonDays = 30;
  const endDate = addDaysToDateStr(clinicNow.todayStr, horizonDays);

  const doctor = await prisma.doctor.findUnique({
    where: { id },
    include: {
      schedules: true,
      blockedDates: {
        where: { date: { gte: clinicNow.todayStr, lte: endDate } },
      },
    },
  });

  if (!doctor || !doctor.isActive) {
    return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
  }

  const workingSet = new Set(
    doctor.schedules.filter((s) => s.isWorkingDay).map((s) => s.dayOfWeek)
  );
  const blockedMap = new Map(
    doctor.blockedDates.map((b) => [
      b.date,
      { reasonAr: b.reasonAr, reasonEn: b.reasonEn },
    ])
  );

  const days = [];
  for (let i = 0; i <= horizonDays; i++) {
    const date = addDaysToDateStr(clinicNow.todayStr, i);
    const dayOfWeek = getDayOfWeek(date);
    const blocked = blockedMap.get(date);
    days.push({
      date,
      dayOfWeek,
      isWorkingDay: workingSet.has(dayOfWeek),
      isBlocked: Boolean(blocked),
      blockedReasonAr: blocked?.reasonAr ?? null,
      blockedReasonEn: blocked?.reasonEn ?? null,
    });
  }

  return NextResponse.json({
    today: clinicNow.todayStr,
    days,
  });
}
