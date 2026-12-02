import { describe, expect, it } from "vitest";
import {
  findNextAvailableSlot,
  generateTimeSlots,
  getDayOfWeek,
  type ScheduleRule,
} from "@/lib/slots";

describe("Smart Time-Slot Engine", () => {
  const baseSchedule: ScheduleRule = {
    dayOfWeek: 0, // Sunday
    startTime: "10:00",
    endTime: "12:00",
    slotDurationMin: 30,
    isWorkingDay: true,
  };

  it("computes UTC-safe weekday for YYYY-MM-DD dates", () => {
    // 2026-12-06 is a Sunday (0)
    expect(getDayOfWeek("2026-12-06")).toBe(0);
    // 2026-12-11 is a Friday (5)
    expect(getDayOfWeek("2026-12-11")).toBe(5);
  });

  it("generates slots within shift hours and marks booked slots accurately", () => {
    const slots = generateTimeSlots({
      date: "2026-12-06",
      schedule: baseSchedule,
      isBlockedDate: false,
      bookedStartTimes: ["10:30"],
      clinicNow: { todayStr: "2026-12-05", minutesNow: 500 },
    });

    expect(slots).toEqual([
      { startTime: "10:00", endTime: "10:30", status: "available" },
      { startTime: "10:30", endTime: "11:00", status: "booked" },
      { startTime: "11:00", endTime: "11:30", status: "available" },
      { startTime: "11:30", endTime: "12:00", status: "available" },
    ]);
  });

  it("marks same-day past or within-lead-time slots as past", () => {
    const slots = generateTimeSlots({
      date: "2026-12-06",
      schedule: baseSchedule,
      isBlockedDate: false,
      bookedStartTimes: [],
      clinicNow: { todayStr: "2026-12-06", minutesNow: 10 * 60 + 20 }, // 10:20 AM
      minLeadMinutes: 15, // cutoff 10:35 AM
    });

    expect(slots.map((s) => [s.startTime, s.status])).toEqual([
      ["10:00", "past"],
      ["10:30", "past"],
      ["11:00", "available"],
      ["11:30", "available"],
    ]);
  });

  it("returns no slots on non-working days or blocked dates", () => {
    expect(
      generateTimeSlots({
        date: "2026-12-06",
        schedule: { ...baseSchedule, isWorkingDay: false },
        isBlockedDate: false,
        bookedStartTimes: [],
        clinicNow: { todayStr: "2026-12-05", minutesNow: 500 },
      })
    ).toEqual([]);

    expect(
      generateTimeSlots({
        date: "2026-12-06",
        schedule: baseSchedule,
        isBlockedDate: true,
        bookedStartTimes: [],
        clinicNow: { todayStr: "2026-12-05", minutesNow: 500 },
      })
    ).toEqual([]);
  });

  it("skips trailing partial interval when shift end is not divisible by slot duration", () => {
    const slots = generateTimeSlots({
      date: "2026-12-06",
      schedule: { ...baseSchedule, startTime: "10:00", endTime: "11:20", slotDurationMin: 30 },
      isBlockedDate: false,
      bookedStartTimes: [],
      clinicNow: { todayStr: "2026-12-05", minutesNow: 500 },
    });

    expect(slots).toHaveLength(2);
    expect(slots.map((s) => s.startTime)).toEqual(["10:00", "10:30"]);
  });

  it("finds next available slot across multiple days skipping blocked/full days", () => {
    const schedules: ScheduleRule[] = [
      { dayOfWeek: 6, startTime: "10:00", endTime: "11:00", slotDurationMin: 30, isWorkingDay: true },
      { dayOfWeek: 0, startTime: "10:00", endTime: "11:00", slotDurationMin: 30, isWorkingDay: true },
    ];
    // 2026-12-05 is Saturday (6), 2026-12-06 is Sunday (0)
    const next = findNextAvailableSlot({
      schedules,
      blockedDates: new Set(["2026-12-05"]),
      bookedByDate: new Map([["2026-12-06", new Set(["10:00"])]]),
      clinicNow: { todayStr: "2026-12-05", minutesNow: 480 },
      horizonDays: 7,
    });

    expect(next).toEqual({
      date: "2026-12-06",
      startTime: "10:30",
      endTime: "11:00",
    });
  });
});
