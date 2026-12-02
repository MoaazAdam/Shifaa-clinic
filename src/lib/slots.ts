export interface ScheduleRule {
  dayOfWeek: number; // 0 (Sunday) .. 6 (Saturday)
  startTime: string; // "HH:mm"
  endTime: string; // "HH:mm"
  slotDurationMin: number;
  isWorkingDay: boolean;
}

export interface GeneratedSlot {
  startTime: string;
  endTime: string;
  status: "available" | "booked" | "past";
}

export interface ClinicNow {
  todayStr: string; // "YYYY-MM-DD"
  minutesNow: number; // 0..1439
}

export function timeToMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(":").map(Number);
  return h * 60 + m;
}

export function minutesToTime(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function parseDateOnly(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function getDayOfWeek(dateStr: string): number {
  return parseDateOnly(dateStr).getUTCDay();
}

export function addDaysToDateStr(dateStr: string, days: number): string {
  const d = parseDateOnly(dateStr);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function getClinicNow(timezone = "Africa/Cairo", referenceDate = new Date()): ClinicNow {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(referenceDate);

  const map = new Map(parts.map((p) => [p.type, p.value]));
  const todayStr = `${map.get("year")}-${map.get("month")}-${map.get("day")}`;
  const hour = Number(map.get("hour") ?? "0");
  const minute = Number(map.get("minute") ?? "0");
  return {
    todayStr,
    minutesNow: hour * 60 + minute,
  };
}

export function formatTimeDisplay(timeStr: string, lang: "ar" | "en"): string {
  const [hRaw, mRaw] = timeStr.split(":").map(Number);
  const period = hRaw >= 12 ? (lang === "ar" ? "م" : "PM") : lang === "ar" ? "ص" : "AM";
  const h12 = hRaw % 12 === 0 ? 12 : hRaw % 12;
  return `${h12}:${String(mRaw).padStart(2, "0")} ${period}`;
}

export function generateTimeSlots(params: {
  date: string;
  schedule: ScheduleRule | undefined;
  isBlockedDate: boolean;
  bookedStartTimes: Iterable<string>;
  clinicNow: ClinicNow;
  minLeadMinutes?: number;
}): GeneratedSlot[] {
  const { date, schedule, isBlockedDate, bookedStartTimes, clinicNow, minLeadMinutes = 15 } = params;

  if (!schedule || !schedule.isWorkingDay || isBlockedDate) {
    return [];
  }

  if (date < clinicNow.todayStr) {
    return [];
  }

  const startMin = timeToMinutes(schedule.startTime);
  const endMin = timeToMinutes(schedule.endTime);
  const duration = schedule.slotDurationMin;

  if (duration <= 0 || endMin <= startMin) {
    return [];
  }

  const bookedSet = new Set(bookedStartTimes);
  const isToday = date === clinicNow.todayStr;
  const slots: GeneratedSlot[] = [];

  for (let current = startMin; current + duration <= endMin; current += duration) {
    const startTime = minutesToTime(current);
    const endTime = minutesToTime(current + duration);

    let status: GeneratedSlot["status"] = "available";
    if (bookedSet.has(startTime)) {
      status = "booked";
    } else if (isToday && current <= clinicNow.minutesNow + minLeadMinutes) {
      status = "past";
    }

    slots.push({ startTime, endTime, status });
  }

  return slots;
}

export function findNextAvailableSlot(params: {
  schedules: ScheduleRule[];
  blockedDates: Set<string>;
  bookedByDate: Map<string, Set<string>>;
  clinicNow: ClinicNow;
  horizonDays?: number;
}): { date: string; startTime: string; endTime: string } | null {
  const { schedules, blockedDates, bookedByDate, clinicNow, horizonDays = 14 } = params;
  const scheduleByDay = new Map(schedules.map((s) => [s.dayOfWeek, s]));

  for (let offset = 0; offset <= horizonDays; offset++) {
    const date = addDaysToDateStr(clinicNow.todayStr, offset);
    const dayOfWeek = getDayOfWeek(date);
    const schedule = scheduleByDay.get(dayOfWeek);
    const slots = generateTimeSlots({
      date,
      schedule,
      isBlockedDate: blockedDates.has(date),
      bookedStartTimes: bookedByDate.get(date) ?? [],
      clinicNow,
    });
    const firstAvailable = slots.find((s) => s.status === "available");
    if (firstAvailable) {
      return {
        date,
        startTime: firstAvailable.startTime,
        endTime: firstAvailable.endTime,
      };
    }
  }
  return null;
}

export function buildActiveSlotKey(doctorId: string, appointmentDate: string, startTime: string): string {
  return `${doctorId}|${appointmentDate}|${startTime}`;
}

export function isSlotOccupyingStatus(status: string): boolean {
  return status !== "CANCELLED" && status !== "NO_SHOW";
}

export function generateBookingCode(randomDigits?: string): string {
  const year = new Date().getFullYear();
  const suffix =
    randomDigits ?? String(Math.floor(1000 + Math.random() * 9000));
  return `SHF-${year}-${suffix}`;
}
