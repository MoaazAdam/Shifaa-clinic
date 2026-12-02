"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Printer,
  UserCheck,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { usePatientAuth } from "@/components/PatientAuthProvider";
import { GoogleLogo } from "@/components/GoogleLogo";
import { formatTimeDisplay, type GeneratedSlot } from "@/lib/slots";
import { clinicConfig } from "@/lib/clinic-config";

interface CalendarDay {
  date: string;
  dayOfWeek: number;
  isWorkingDay: boolean;
  isBlocked: boolean;
  blockedReasonAr: string | null;
  blockedReasonEn: string | null;
}

interface ConfirmedBooking {
  bookingCode: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  feeAmount: number;
  patientName: string;
  patientPhone: string;
  visitType: "NEW_VISIT" | "FOLLOW_UP";
  status: string;
  doctor: {
    nameAr: string;
    nameEn: string;
    specialty: {
      nameAr: string;
      nameEn: string;
    };
  };
}

export function DoctorBookingFlow({
  doctorId,
  doctorNameAr,
  doctorNameEn,
  newVisitFee,
  followUpFee,
}: {
  doctorId: string;
  doctorNameAr: string;
  doctorNameEn: string;
  newVisitFee: number;
  followUpFee: number;
}) {
  const { lang, t } = useLanguage();
  const { patient, authLoading, signInWithGoogle } = usePatientAuth();

  const [days, setDays] = useState<CalendarDay[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [slots, setSlots] = useState<GeneratedSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<string>("");
  const [slotMeta, setSlotMeta] = useState<{
    isWorkingDay: boolean;
    isBlockedDate: boolean;
    blockedReasonAr: string | null;
    blockedReasonEn: string | null;
  } | null>(null);
  const [loadingDays, setLoadingDays] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);

  // Form state
  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [visitType, setVisitType] = useState<"NEW_VISIT" | "FOLLOW_UP">("NEW_VISIT");
  const [patientAge, setPatientAge] = useState("");
  const [patientGender, setPatientGender] = useState<"" | "MALE" | "FEMALE">("");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<ConfirmedBooking | null>(null);

  useEffect(() => {
    if (patient && !patientName) {
      setPatientName(patient.name);
    }
  }, [patient, patientName]);

  useEffect(() => {
    let active = true;
    async function loadAvailability() {
      setLoadingDays(true);
      try {
        const res = await fetch(`/api/doctors/${doctorId}/availability`);
        const data = await res.json();
        if (!active) return;
        const list: CalendarDay[] = data.days || [];
        setDays(list);
        const firstOpen = list.find((d) => d.isWorkingDay && !d.isBlocked);
        if (firstOpen) {
          setSelectedDate(firstOpen.date);
        } else if (list[0]) {
          setSelectedDate(list[0].date);
        }
      } catch {
        // Ignore network glitch
      } finally {
        if (active) setLoadingDays(false);
      }
    }
    loadAvailability();
    return () => {
      active = false;
    };
  }, [doctorId]);

  useEffect(() => {
    if (!selectedDate) return;
    let active = true;
    async function loadSlots() {
      setLoadingSlots(true);
      setSelectedSlot("");
      setErrorMsg(null);
      try {
        const res = await fetch(`/api/doctors/${doctorId}/slots?date=${selectedDate}`);
        const data = await res.json();
        if (!active) return;
        setSlots(data.slots || []);
        setSlotMeta({
          isWorkingDay: Boolean(data.isWorkingDay),
          isBlockedDate: Boolean(data.isBlockedDate),
          blockedReasonAr: data.blockedReasonAr ?? null,
          blockedReasonEn: data.blockedReasonEn ?? null,
        });
      } catch {
        if (active) setSlots([]);
      } finally {
        if (active) setLoadingSlots(false);
      }
    }
    loadSlots();
    return () => {
      active = false;
    };
  }, [doctorId, selectedDate]);

  async function refreshCurrentSlots() {
    if (!selectedDate) return;
    const res = await fetch(`/api/doctors/${doctorId}/slots?date=${selectedDate}`);
    const data = await res.json();
    setSlots(data.slots || []);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedDate || !selectedSlot) return;

    if (!patient) {
      setErrorMsg(
        lang === "ar"
          ? "يرجى تسجيل الدخول بحساب جوجل أولاً لتأكيد الحجز وحفظه في حسابك."
          : "Please sign in with Google first to confirm and save your appointment."
      );
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctorId,
          appointmentDate: selectedDate,
          startTime: selectedSlot,
          patientName,
          patientPhone,
          visitType,
          patientAge: patientAge ? Number(patientAge) : undefined,
          patientGender: patientGender || undefined,
          notes: notes || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 409) {
          setErrorMsg(t.booking.slotTakenError);
          setSelectedSlot("");
          await refreshCurrentSlots();
        } else {
          setErrorMsg(data.error || "Unable to complete booking");
        }
        return;
      }
      setConfirmed(data.appointment);
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmed) {
    const docName = lang === "ar" ? confirmed.doctor.nameAr : confirmed.doctor.nameEn;
    const specName =
      lang === "ar" ? confirmed.doctor.specialty.nameAr : confirmed.doctor.specialty.nameEn;

    return (
      <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h2 className="mt-4 text-2xl font-bold text-slate-900">{t.booking.confirmedTitle}</h2>
          <p className="mt-1 text-sm text-slate-600">{t.booking.confirmedSubtitle}</p>
        </div>

        <div className="mt-6 grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs text-slate-500">{t.lookup.doctor}</p>
            <p className="font-bold text-slate-900">{docName}</p>
            <p className="text-xs text-teal-700">{specName}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">{t.lookup.dateAndTime}</p>
            <p className="font-bold text-slate-900" dir="ltr">
              {confirmed.appointmentDate} • {formatTimeDisplay(confirmed.startTime, lang)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">{t.booking.fullName}</p>
            <p className="font-semibold text-slate-900">{confirmed.patientName}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">{t.lookup.fee}</p>
            <p className="font-bold text-teal-700">
              {confirmed.feeAmount} {t.common.currency} (
              {confirmed.visitType === "FOLLOW_UP"
                ? t.doctors.followUp
                : t.doctors.newVisit}
              )
            </p>
          </div>
          <div className="sm:col-span-2 flex items-start gap-2 border-t border-slate-200 pt-3 text-xs text-slate-600">
            <MapPin className="h-4 w-4 shrink-0 text-teal-600" />
            <span>{lang === "ar" ? clinicConfig.addressAr : clinicConfig.addressEn}</span>
          </div>
        </div>

        <p className="mt-4 text-center text-xs text-slate-500">{t.booking.keepCodeNote}</p>

        <div className="no-print mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            {t.common.printSummary}
          </button>
          <Link
            href="/appointments"
            className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
          >
            {t.booking.manageMyBooking}
          </Link>
          <button
            type="button"
            onClick={() => {
              setConfirmed(null);
              setSelectedSlot("");
              refreshCurrentSlots();
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-sm font-semibold text-teal-800 hover:bg-teal-100 cursor-pointer"
          >
            {t.booking.bookAnother}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 space-y-6">
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">{t.booking.sectionTitle}</h2>
          <p className="text-xs text-slate-500">
            {lang === "ar" ? doctorNameAr : doctorNameEn}
          </p>
        </div>
        <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
          {visitType === "FOLLOW_UP" ? followUpFee : newVisitFee} {t.common.currency}
        </span>
      </div>

      {/* Step 1: Date Picker */}
      <div className="space-y-3">
        <label className="flex items-center gap-2 text-sm font-bold text-slate-800">
          <Calendar className="h-4 w-4 text-teal-600" />
          {t.booking.selectDate}
        </label>

        {loadingDays ? (
          <div className="text-xs text-slate-500">{t.common.loading}</div>
        ) : (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-7">
            {days.slice(0, 21).map((day) => {
              const disabled = !day.isWorkingDay || day.isBlocked;
              const isSelected = selectedDate === day.date;
              const [, mm, dd] = day.date.split("-");

              return (
                <button
                  key={day.date}
                  type="button"
                  disabled={disabled}
                  onClick={() => setSelectedDate(day.date)}
                  title={
                    day.isBlocked
                      ? (lang === "ar" ? day.blockedReasonAr : day.blockedReasonEn) ||
                        t.booking.blockedDayNote
                      : !day.isWorkingDay
                      ? t.booking.offDayNote
                      : day.date
                  }
                  className={`flex flex-col items-center rounded-xl border p-2 text-center transition ${
                    isSelected
                      ? "border-teal-600 bg-teal-600 text-white shadow-xs cursor-pointer"
                      : disabled
                      ? "border-slate-100 bg-slate-100 text-slate-400 cursor-not-allowed opacity-70"
                      : "border-slate-200 bg-white text-slate-800 hover:border-teal-400 hover:bg-teal-50/50 cursor-pointer"
                  }`}
                >
                  <span className="text-[11px] font-medium">
                    {t.weekdays[day.dayOfWeek]}
                  </span>
                  <span className="mt-0.5 text-xs font-bold" dir="ltr">
                    {dd}/{mm}
                  </span>
                  {day.isBlocked && (
                    <span className="mt-0.5 text-[10px] text-rose-500 font-semibold">
                      {t.doctors.offDay}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Step 2: Time Slots */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="flex items-center gap-2 text-sm font-bold text-slate-800">
            <Clock className="h-4 w-4 text-teal-600" />
            {t.booking.selectSlot}
          </label>
          <div className="flex items-center gap-3 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-teal-500" />
              {t.booking.available}
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
              {t.booking.booked} / {t.booking.past}
            </span>
          </div>
        </div>

        {loadingSlots ? (
          <div className="rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-500">
            {t.common.loading}
          </div>
        ) : slotMeta?.isBlockedDate ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs font-medium text-amber-800">
            {t.booking.blockedDayNote}{" "}
            {lang === "ar" ? slotMeta.blockedReasonAr : slotMeta.blockedReasonEn}
          </div>
        ) : !slotMeta?.isWorkingDay ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
            {t.booking.offDayNote}
          </div>
        ) : slots.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
            {t.booking.noSlotsForDay}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
            {slots.map((slot) => {
              const isAvailable = slot.status === "available";
              const isSelected = selectedSlot === slot.startTime;
              return (
                <button
                  key={slot.startTime}
                  type="button"
                  disabled={!isAvailable}
                  onClick={() => setSelectedSlot(slot.startTime)}
                  className={`rounded-xl border px-2.5 py-2 text-xs font-semibold transition ${
                    isSelected
                      ? "border-teal-600 bg-teal-600 text-white shadow-xs cursor-pointer"
                      : isAvailable
                      ? "border-teal-200 bg-teal-50/40 text-teal-900 hover:border-teal-500 hover:bg-teal-50 cursor-pointer"
                      : "border-slate-200 bg-slate-100 text-slate-400 line-through cursor-not-allowed"
                  }`}
                >
                  <span>{formatTimeDisplay(slot.startTime, lang)}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Step 3: Google Account & Patient Form */}
      <form onSubmit={handleSubmit} className="space-y-4 border-t border-slate-100 pt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800">
            <UserCheck className="h-4 w-4 text-teal-600" />
            {t.booking.patientDetails}
          </h3>
          {patient && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-semibold text-emerald-800">
              <GoogleLogo className="w-3.5 h-3.5" />
              <span>{patient.email}</span>
            </span>
          )}
        </div>

        {!authLoading && !patient && (
          <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <p className="text-xs font-medium text-teal-900 leading-relaxed">
              {lang === "ar"
                ? "سجّل الدخول بحساب جوجل لحفظ موعدك تلقائياً وتعديله أو إلغائه من صفحة (مواعيدي)."
                : "Sign in with Google to save your appointment and manage or reschedule it anytime."}
            </p>
            <button
              type="button"
              disabled={signingIn}
              onClick={async () => {
                setSigningIn(true);
                try {
                  await signInWithGoogle();
                } finally {
                  setSigningIn(false);
                }
              }}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-800 shadow-xs hover:bg-slate-50 cursor-pointer"
            >
              <GoogleLogo className="w-4 h-4" />
              <span>
                {signingIn
                  ? t.common.loading
                  : lang === "ar"
                  ? "المتابعة بحساب Google"
                  : "Continue with Google"}
              </span>
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              {t.booking.fullName} *
            </label>
            <input
              type="text"
              required
              minLength={3}
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              placeholder={t.booking.fullNamePlaceholder}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              {t.booking.mobile} *
            </label>
            <input
              type="tel"
              required
              dir="ltr"
              value={patientPhone}
              onChange={(e) => setPatientPhone(e.target.value)}
              placeholder={t.booking.mobilePlaceholder}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              {t.booking.visitType}
            </label>
            <select
              value={visitType}
              onChange={(e) => setVisitType(e.target.value as "NEW_VISIT" | "FOLLOW_UP")}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
            >
              <option value="NEW_VISIT">
                {t.booking.newVisitOption} ({newVisitFee} {t.common.currency})
              </option>
              <option value="FOLLOW_UP">
                {t.booking.followUpOption} ({followUpFee} {t.common.currency})
              </option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              {t.booking.age} ({t.common.optional})
            </label>
            <input
              type="number"
              min={0}
              max={120}
              value={patientAge}
              onChange={(e) => setPatientAge(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              {t.booking.gender} ({t.common.optional})
            </label>
            <select
              value={patientGender}
              onChange={(e) => setPatientGender(e.target.value as "" | "MALE" | "FEMALE")}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
            >
              <option value="">—</option>
              <option value="MALE">{t.booking.male}</option>
              <option value="FEMALE">{t.booking.female}</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            {t.booking.notes} ({t.common.optional})
          </label>
          <textarea
            rows={2}
            maxLength={500}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t.booking.notesPlaceholder}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          />
        </div>

        <button
          type="submit"
          disabled={!selectedDate || !selectedSlot || submitting || !patient}
          className="w-full rounded-xl bg-teal-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:bg-slate-300 cursor-pointer"
        >
          {submitting ? t.booking.submitting : t.booking.confirmBooking}
        </button>
      </form>
    </div>
  );
}
