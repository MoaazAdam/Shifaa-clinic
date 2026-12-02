import { z } from "zod";

export const dateStringSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format (YYYY-MM-DD)");

export const timeStringSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Invalid time format (HH:mm)");

export function normalizePhone(raw: string): string {
  const cleaned = raw.trim().replace(/[\s\-().]/g, "");
  if (cleaned.startsWith("+20") && cleaned.length === 13) {
    return "0" + cleaned.slice(3);
  }
  if (cleaned.startsWith("0020") && cleaned.length === 14) {
    return "0" + cleaned.slice(4);
  }
  return cleaned;
}

export const phoneSchema = z
  .string()
  .trim()
  .transform(normalizePhone)
  .refine((val) => /^(\+?\d{10,15}|01[0125]\d{8})$/.test(val), {
    message: "Please enter a valid mobile phone number",
  });

export const createAppointmentSchema = z.object({
  doctorId: z.string().min(1, "Doctor is required"),
  appointmentDate: dateStringSchema,
  startTime: timeStringSchema,
  patientName: z.string().trim().min(3, "Full name must be at least 3 characters").max(120),
  patientPhone: phoneSchema,
  visitType: z.enum(["NEW_VISIT", "FOLLOW_UP"]),
  patientAge: z
    .union([z.number().int().min(0).max(120), z.nan(), z.null(), z.undefined()])
    .transform((v) => (typeof v === "number" && !Number.isNaN(v) ? v : undefined)),
  patientGender: z.enum(["MALE", "FEMALE"]).optional().nullable(),
  notes: z.string().trim().max(500).optional().nullable(),
});

export const adminCreateAppointmentSchema = createAppointmentSchema.extend({
  source: z.enum(["ONLINE", "WALK_IN", "PHONE"]).default("WALK_IN"),
  status: z.enum(["PENDING", "CONFIRMED"]).default("CONFIRMED"),
});

export const lookupAppointmentSchema = z.object({
  bookingCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^SHF-\d{4}-\d{4}$/, "Booking code must look like SHF-2026-1001"),
  patientPhone: phoneSchema,
});

export const rescheduleAppointmentSchema = z.object({
  bookingCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^SHF-\d{4}-\d{4}$/),
  patientPhone: phoneSchema,
  appointmentDate: dateStringSchema,
  startTime: timeStringSchema,
});

export const cancelAppointmentSchema = z.object({
  bookingCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^SHF-\d{4}-\d{4}$/),
  patientPhone: phoneSchema,
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  password: z.string().min(6, "Password is required"),
});

export const verifyOtpSchema = z.object({
  otp: z.string().trim().regex(/^\d{6}$/, "6-digit verification code is required"),
});

export const updateAppointmentStatusSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "CHECKED_IN", "COMPLETED", "CANCELLED", "NO_SHOW"]),
});

export const doctorUpsertSchema = z.object({
  specialtyId: z.string().min(1),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens"),
  nameAr: z.string().trim().min(2).max(120),
  nameEn: z.string().trim().min(2).max(120),
  titleAr: z.string().trim().min(2).max(160),
  titleEn: z.string().trim().min(2).max(160),
  qualificationsAr: z.string().trim().min(2).max(300),
  qualificationsEn: z.string().trim().min(2).max(300),
  bioAr: z.string().trim().min(10).max(1000),
  bioEn: z.string().trim().min(10).max(1000),
  languages: z.array(z.string().trim().min(2).max(10)).min(1),
  yearsExperience: z.number().int().min(0).max(70),
  newVisitFee: z.number().int().min(0).max(100000),
  followUpFee: z.number().int().min(0).max(100000),
  avatarUrl: z.string().trim().startsWith("/avatars/"),
  isActive: z.boolean().default(true),
});

export const scheduleItemSchema = z
  .object({
    dayOfWeek: z.number().int().min(0).max(6),
    startTime: timeStringSchema,
    endTime: timeStringSchema,
    slotDurationMin: z.number().int().refine((v) => [15, 20, 30, 45, 60].includes(v), {
      message: "Slot duration must be 15, 20, 30, 45, or 60 minutes",
    }),
    isWorkingDay: z.boolean(),
  })
  .refine(
    (item) => {
      if (!item.isWorkingDay) return true;
      return item.endTime > item.startTime;
    },
    { message: "End time must be after start time on working days" }
  );

export const weeklyScheduleSchema = z.object({
  schedules: z.array(scheduleItemSchema).length(7),
});

export const blockedDateSchema = z.object({
  date: dateStringSchema,
  reasonAr: z.string().trim().min(2).max(150).default("إجازة طبيب"),
  reasonEn: z.string().trim().min(2).max(150).default("Doctor Day Off"),
});

export const specialtyUpsertSchema = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/),
  nameAr: z.string().trim().min(2).max(100),
  nameEn: z.string().trim().min(2).max(100),
  descriptionAr: z.string().trim().min(4).max(400),
  descriptionEn: z.string().trim().min(4).max(400),
  icon: z.string().trim().min(2).max(40).default("Stethoscope"),
  displayOrder: z.number().int().min(0).max(100).default(0),
  isActive: z.boolean().default(true),
});

export const clinicServiceUpsertSchema = z.object({
  nameAr: z.string().trim().min(2).max(120),
  nameEn: z.string().trim().min(2).max(120),
  descriptionAr: z.string().trim().min(4).max(400),
  descriptionEn: z.string().trim().min(4).max(400),
  icon: z.string().trim().min(2).max(40).default("HeartPulse"),
  displayOrder: z.number().int().min(0).max(100).default(0),
  isActive: z.boolean().default(true),
});
