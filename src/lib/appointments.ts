import { Prisma, AppointmentStatus, BookingSource, Gender, VisitType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { clinicConfig } from "@/lib/clinic-config";
import {
  buildActiveSlotKey,
  generateBookingCode,
  generateTimeSlots,
  getClinicNow,
  getDayOfWeek,
  isSlotOccupyingStatus,
} from "@/lib/slots";

export class BookingError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 400, code = "BOOKING_ERROR") {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export async function getDoctorSlotsForDate(doctorId: string, date: string) {
  const doctor = await prisma.doctor.findUnique({
    where: { id: doctorId },
    include: {
      schedules: true,
      blockedDates: {
        where: { date },
      },
    },
  });

  if (!doctor || !doctor.isActive) {
    throw new BookingError("Doctor not found or inactive", 404, "DOCTOR_NOT_FOUND");
  }

  const dayOfWeek = getDayOfWeek(date);
  const schedule = doctor.schedules.find((s) => s.dayOfWeek === dayOfWeek);
  const isBlockedDate = doctor.blockedDates.length > 0;
  const clinicNow = getClinicNow(clinicConfig.timezone);

  const existingAppointments = await prisma.appointment.findMany({
    where: {
      doctorId,
      appointmentDate: date,
      status: { notIn: [AppointmentStatus.CANCELLED, AppointmentStatus.NO_SHOW] },
    },
    select: { startTime: true },
  });

  const slots = generateTimeSlots({
    date,
    schedule,
    isBlockedDate,
    bookedStartTimes: existingAppointments.map((a) => a.startTime),
    clinicNow,
  });

  return {
    doctor,
    date,
    dayOfWeek,
    isWorkingDay: Boolean(schedule?.isWorkingDay),
    isBlockedDate,
    blockedReasonAr: doctor.blockedDates[0]?.reasonAr ?? null,
    blockedReasonEn: doctor.blockedDates[0]?.reasonEn ?? null,
    slots,
  };
}

export async function createBookedAppointment(input: {
  doctorId: string;
  patientUserId?: string | null;
  appointmentDate: string;
  startTime: string;
  patientName: string;
  patientPhone: string;
  visitType: VisitType;
  patientAge?: number;
  patientGender?: Gender | null;
  notes?: string | null;
  source?: BookingSource;
  status?: AppointmentStatus;
  allowPastToday?: boolean;
}) {
  const clinicNow = getClinicNow(clinicConfig.timezone);
  const dayOfWeek = getDayOfWeek(input.appointmentDate);

  try {
    return await prisma.$transaction(
      async (tx) => {
        const doctor = await tx.doctor.findUnique({
          where: { id: input.doctorId },
          include: {
            specialty: true,
            schedules: { where: { dayOfWeek } },
            blockedDates: { where: { date: input.appointmentDate } },
          },
        });

        if (!doctor || !doctor.isActive) {
          throw new BookingError("Selected doctor is not available", 404, "DOCTOR_NOT_FOUND");
        }

        if (doctor.blockedDates.length > 0) {
          throw new BookingError("Doctor is off on the selected date", 400, "DATE_BLOCKED");
        }

        const schedule = doctor.schedules[0];
        const existingAppointments = await tx.appointment.findMany({
          where: {
            doctorId: input.doctorId,
            appointmentDate: input.appointmentDate,
            status: { notIn: [AppointmentStatus.CANCELLED, AppointmentStatus.NO_SHOW] },
          },
          select: { startTime: true },
        });

        const slots = generateTimeSlots({
          date: input.appointmentDate,
          schedule,
          isBlockedDate: false,
          bookedStartTimes: existingAppointments.map((a) => a.startTime),
          clinicNow,
          minLeadMinutes: input.allowPastToday ? -1440 : 15,
        });

        const targetSlot = slots.find((s) => s.startTime === input.startTime);
        if (!targetSlot) {
          throw new BookingError("Selected time slot is outside doctor's schedule", 400, "INVALID_SLOT");
        }

        if (targetSlot.status === "booked") {
          throw new BookingError("This time slot is already booked", 409, "SLOT_ALREADY_BOOKED");
        }

        if (targetSlot.status === "past") {
          throw new BookingError("Cannot book a time slot in the past", 400, "PAST_SLOT");
        }

        const feeAmount =
          input.visitType === VisitType.FOLLOW_UP ? doctor.followUpFee : doctor.newVisitFee;
        const status = input.status ?? AppointmentStatus.PENDING;
        const activeSlotKey = isSlotOccupyingStatus(status)
          ? buildActiveSlotKey(input.doctorId, input.appointmentDate, input.startTime)
          : null;

        // Generate unique booking code
        let bookingCode = generateBookingCode();
        for (let attempt = 0; attempt < 5; attempt++) {
          const exists = await tx.appointment.findUnique({
            where: { bookingCode },
            select: { id: true },
          });
          if (!exists) break;
          bookingCode = generateBookingCode();
        }

        const created = await tx.appointment.create({
          data: {
            bookingCode,
            doctorId: input.doctorId,
            patientUserId: input.patientUserId ?? null,
            patientName: input.patientName,
            patientPhone: input.patientPhone,
            patientAge: input.patientAge ?? null,
            patientGender: input.patientGender ?? null,
            visitType: input.visitType,
            appointmentDate: input.appointmentDate,
            startTime: targetSlot.startTime,
            endTime: targetSlot.endTime,
            feeAmount,
            notes: input.notes ?? null,
            status,
            source: input.source ?? BookingSource.ONLINE,
            activeSlotKey,
          },
          include: {
            doctor: {
              include: { specialty: true },
            },
          },
        });

        return created;
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
    );
  } catch (error) {
    if (error instanceof BookingError) {
      throw error;
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new BookingError("This time slot is already booked", 409, "SLOT_ALREADY_BOOKED");
    }
    throw error;
  }
}

export async function rescheduleMyAppointmentById(input: {
  appointmentId: string;
  patientUserId: string;
  appointmentDate: string;
  startTime: string;
}) {
  const clinicNow = getClinicNow(clinicConfig.timezone);
  const dayOfWeek = getDayOfWeek(input.appointmentDate);

  try {
    return await prisma.$transaction(
      async (tx) => {
        const appointment = await tx.appointment.findFirst({
          where: {
            id: input.appointmentId,
            patientUserId: input.patientUserId,
          },
          include: {
            doctor: {
              include: {
                specialty: true,
                schedules: { where: { dayOfWeek } },
                blockedDates: { where: { date: input.appointmentDate } },
              },
            },
          },
        });

        if (!appointment) {
          throw new BookingError("Appointment not found", 404, "APPOINTMENT_NOT_FOUND");
        }

        if (
          appointment.status !== AppointmentStatus.PENDING &&
          appointment.status !== AppointmentStatus.CONFIRMED
        ) {
          throw new BookingError(
            "Only pending or confirmed appointments can be rescheduled",
            400,
            "CANNOT_RESCHEDULE"
          );
        }

        if (!appointment.doctor.isActive) {
          throw new BookingError("Doctor is currently inactive", 400, "DOCTOR_INACTIVE");
        }

        if (appointment.doctor.blockedDates.length > 0) {
          throw new BookingError("Doctor is off on the selected date", 400, "DATE_BLOCKED");
        }

        const schedule = appointment.doctor.schedules[0];
        const existingAppointments = await tx.appointment.findMany({
          where: {
            doctorId: appointment.doctorId,
            appointmentDate: input.appointmentDate,
            id: { not: appointment.id },
            status: { notIn: [AppointmentStatus.CANCELLED, AppointmentStatus.NO_SHOW] },
          },
          select: { startTime: true },
        });

        const slots = generateTimeSlots({
          date: input.appointmentDate,
          schedule,
          isBlockedDate: false,
          bookedStartTimes: existingAppointments.map((a) => a.startTime),
          clinicNow,
        });

        const targetSlot = slots.find((s) => s.startTime === input.startTime);
        if (!targetSlot) {
          throw new BookingError("Invalid time slot for this doctor", 400, "INVALID_SLOT");
        }
        if (targetSlot.status === "booked") {
          throw new BookingError("This time slot is already booked", 409, "SLOT_ALREADY_BOOKED");
        }
        if (targetSlot.status === "past") {
          throw new BookingError("Cannot reschedule to a past time slot", 400, "PAST_SLOT");
        }

        const newActiveKey = buildActiveSlotKey(
          appointment.doctorId,
          input.appointmentDate,
          targetSlot.startTime
        );

        return await tx.appointment.update({
          where: { id: appointment.id },
          data: {
            appointmentDate: input.appointmentDate,
            startTime: targetSlot.startTime,
            endTime: targetSlot.endTime,
            activeSlotKey: newActiveKey,
          },
          include: {
            doctor: { include: { specialty: true } },
          },
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
    );
  } catch (error) {
    if (error instanceof BookingError) throw error;
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new BookingError("This time slot is already booked", 409, "SLOT_ALREADY_BOOKED");
    }
    throw error;
  }
}

export async function rescheduleBookedAppointment(input: {
  bookingCode: string;
  patientPhone: string;
  appointmentDate: string;
  startTime: string;
}) {
  const clinicNow = getClinicNow(clinicConfig.timezone);
  const dayOfWeek = getDayOfWeek(input.appointmentDate);

  try {
    return await prisma.$transaction(
      async (tx) => {
        const appointment = await tx.appointment.findUnique({
          where: { bookingCode: input.bookingCode },
          include: {
            doctor: {
              include: {
                specialty: true,
                schedules: { where: { dayOfWeek } },
                blockedDates: { where: { date: input.appointmentDate } },
              },
            },
          },
        });

        if (!appointment || appointment.patientPhone !== input.patientPhone) {
          throw new BookingError("Appointment not found", 404, "APPOINTMENT_NOT_FOUND");
        }

        if (
          appointment.status !== AppointmentStatus.PENDING &&
          appointment.status !== AppointmentStatus.CONFIRMED
        ) {
          throw new BookingError(
            "Only pending or confirmed appointments can be rescheduled",
            400,
            "CANNOT_RESCHEDULE"
          );
        }

        if (!appointment.doctor.isActive) {
          throw new BookingError("Doctor is currently inactive", 400, "DOCTOR_INACTIVE");
        }

        if (appointment.doctor.blockedDates.length > 0) {
          throw new BookingError("Doctor is off on the selected date", 400, "DATE_BLOCKED");
        }

        const schedule = appointment.doctor.schedules[0];
        const existingAppointments = await tx.appointment.findMany({
          where: {
            doctorId: appointment.doctorId,
            appointmentDate: input.appointmentDate,
            id: { not: appointment.id },
            status: { notIn: [AppointmentStatus.CANCELLED, AppointmentStatus.NO_SHOW] },
          },
          select: { startTime: true },
        });

        const slots = generateTimeSlots({
          date: input.appointmentDate,
          schedule,
          isBlockedDate: false,
          bookedStartTimes: existingAppointments.map((a) => a.startTime),
          clinicNow,
        });

        const targetSlot = slots.find((s) => s.startTime === input.startTime);
        if (!targetSlot) {
          throw new BookingError("Invalid time slot for this doctor", 400, "INVALID_SLOT");
        }
        if (targetSlot.status === "booked") {
          throw new BookingError("This time slot is already booked", 409, "SLOT_ALREADY_BOOKED");
        }
        if (targetSlot.status === "past") {
          throw new BookingError("Cannot reschedule to a past time slot", 400, "PAST_SLOT");
        }

        const newActiveKey = buildActiveSlotKey(
          appointment.doctorId,
          input.appointmentDate,
          targetSlot.startTime
        );

        return await tx.appointment.update({
          where: { id: appointment.id },
          data: {
            appointmentDate: input.appointmentDate,
            startTime: targetSlot.startTime,
            endTime: targetSlot.endTime,
            activeSlotKey: newActiveKey,
          },
          include: {
            doctor: { include: { specialty: true } },
          },
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
    );
  } catch (error) {
    if (error instanceof BookingError) throw error;
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new BookingError("This time slot is already booked", 409, "SLOT_ALREADY_BOOKED");
    }
    throw error;
  }
}
