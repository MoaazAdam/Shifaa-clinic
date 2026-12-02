import { describe, expect, it } from "vitest";
import {
  createAppointmentSchema,
  lookupAppointmentSchema,
  normalizePhone,
  scheduleItemSchema,
} from "@/lib/validation";

describe("Validation Schemas", () => {
  it("normalizes Egyptian international phone formats to 01XXXXXXXXX", () => {
    expect(normalizePhone("+20 100 123 4567")).toBe("01001234567");
    expect(normalizePhone("00201112345678")).toBe("01112345678");
    expect(normalizePhone("012-2345-6789")).toBe("01223456789");
  });

  it("validates a complete guest appointment booking payload", () => {
    const parsed = createAppointmentSchema.safeParse({
      doctorId: "doc_1",
      appointmentDate: "2026-12-10",
      startTime: "14:30",
      patientName: "Omar Hassan",
      patientPhone: "+20 100 555 0199",
      visitType: "NEW_VISIT",
      patientAge: 32,
      patientGender: "MALE",
      notes: "Follow-up blood pressure check",
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.patientPhone).toBe("01005550199");
    }
  });

  it("rejects invalid booking code format in appointment lookup", () => {
    const bad = lookupAppointmentSchema.safeParse({
      bookingCode: "INVALID-123",
      patientPhone: "01001234567",
    });
    expect(bad.success).toBe(false);

    const good = lookupAppointmentSchema.safeParse({
      bookingCode: "shf-2026-1001",
      patientPhone: "01001234567",
    });
    expect(good.success).toBe(true);
    if (good.success) {
      expect(good.data.bookingCode).toBe("SHF-2026-1001");
    }
  });

  it("rejects schedule items where endTime is not after startTime on working days", () => {
    const invalid = scheduleItemSchema.safeParse({
      dayOfWeek: 1,
      startTime: "16:00",
      endTime: "14:00",
      slotDurationMin: 30,
      isWorkingDay: true,
    });
    expect(invalid.success).toBe(false);

    const validOffDay = scheduleItemSchema.safeParse({
      dayOfWeek: 5,
      startTime: "16:00",
      endTime: "14:00",
      slotDurationMin: 30,
      isWorkingDay: false,
    });
    expect(validOffDay.success).toBe(true);
  });
});
