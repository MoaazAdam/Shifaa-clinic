"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Calendar,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Eye,
  Loader2,
  RefreshCw,
  XCircle,
} from "lucide-react";
import type { AppointmentStatus, Gender } from "@prisma/client";
import { useLanguage } from "@/components/LanguageProvider";
import { usePatientAuth } from "@/components/PatientAuthProvider";
import { GoogleLogo } from "@/components/GoogleLogo";
import { StatusBadge } from "@/components/StatusBadge";
import {
  AppointmentDetailsModal,
  type AppointmentDetailData,
} from "@/components/AppointmentDetailsModal";
import { formatTimeDisplay, type GeneratedSlot } from "@/lib/slots";

interface PatientAppointmentItem extends AppointmentDetailData {
  doctorId: string;
  patientAge?: number | null;
  patientGender?: Gender | null;
}

interface CalendarDay {
  date: string;
  dayOfWeek: number;
  isWorkingDay: boolean;
  isBlocked: boolean;
}

export function AppointmentLookupClient() {
  const { lang, t } = useLanguage();
  const { patient, authLoading, signInWithGoogle } = usePatientAuth();

  const [appointments, setAppointments] = useState<PatientAppointmentItem[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Reschedule / cancel per appointment id
  const [reschedulingId, setReschedulingId] = useState<string | null>(null);
  const [days, setDays] = useState<CalendarDay[]>([]);
  const [newDate, setNewDate] = useState("");
  const [slots, setSlots] = useState<GeneratedSlot[]>([]);
  const [newSlot, setNewSlot] = useState("");
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [detailAppointment, setDetailAppointment] = useState<PatientAppointmentItem | null>(null);
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);

  const fetchMyAppointments = useCallback(async () => {
    if (!patient) {
      setAppointments([]);
      return;
    }
    setLoadingList(true);
    try {
      const res = await fetch("/api/appointments/my", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setAppointments(Array.isArray(data.appointments) ? data.appointments : []);
      }
    } finally {
      setLoadingList(false);
    }
  }, [patient]);

  useEffect(() => {
    void fetchMyAppointments();
  }, [fetchMyAppointments]);

  async function openReschedule(appt: PatientAppointmentItem) {
    setReschedulingId(appt.id);
    setConfirmCancelId(null);
    setErrorMsg(null);
    setSuccessMsg(null);
    const res = await fetch(`/api/doctors/${appt.doctorId}/availability`);
    const data = await res.json();
    const list: CalendarDay[] = data.days || [];
    setDays(list);
    const firstOpen = list.find((d) => d.isWorkingDay && !d.isBlocked);
    if (firstOpen) {
      await handlePickNewDate(firstOpen.date, appt.doctorId);
    }
  }

  async function handlePickNewDate(date: string, doctorId: string) {
    setNewDate(date);
    setNewSlot("");
    const res = await fetch(`/api/doctors/${doctorId}/slots?date=${date}`);
    const data = await res.json();
    setSlots(data.slots || []);
  }

  async function submitReschedule(appointmentId: string) {
    if (!newDate || !newSlot) return;
    setActionBusyId(appointmentId);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/appointments/my", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "RESCHEDULE",
          appointmentId,
          appointmentDate: newDate,
          startTime: newSlot,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to reschedule");
        return;
      }
      setAppointments((prev) =>
        prev.map((a) => (a.id === appointmentId ? data.appointment : a))
      );
      setReschedulingId(null);
      setSuccessMsg(t.lookup.rescheduledSuccess);
    } finally {
      setActionBusyId(null);
    }
  }

  async function submitCancel(appointmentId: string) {
    setActionBusyId(appointmentId);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/appointments/my", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CANCEL",
          appointmentId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to cancel");
        return;
      }
      setAppointments((prev) =>
        prev.map((a) => (a.id === appointmentId ? data.appointment : a))
      );
      setConfirmCancelId(null);
      setReschedulingId(null);
      setSuccessMsg(t.lookup.cancelledSuccess);
    } finally {
      setActionBusyId(null);
    }
  }

  if (authLoading) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 flex items-center justify-center gap-2">
        <Loader2 className="h-4 w-4 animate-spin text-teal-600" />
        <span>{t.common.loading}</span>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-white">
          <GoogleLogo className="h-6 w-6" />
        </div>
        <h2 className="text-lg font-bold text-slate-900">
          {lang === "ar"
            ? "سجّل الدخول بحساب جوجل لعرض مواعيدك"
            : "Sign in with Google to manage your appointments"}
        </h2>
        <p className="text-sm text-slate-600">
          {lang === "ar"
            ? "بمجرد تسجيل الدخول ستظهر هنا جميع حجوزاتك الحالية والسابقة ويمكنك تغيير الموعد أو إلغاؤه بضغطة زر."
            : "Once signed in, all your upcoming and past clinic appointments appear here automatically."}
        </p>
        <button
          type="button"
          disabled={signingIn}
          onClick={async () => {
            setSigningIn(true);
            try {
              await signInWithGoogle("/appointments");
            } finally {
              setSigningIn(false);
            }
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-900 shadow-xs hover:bg-slate-50 transition cursor-pointer"
        >
          <GoogleLogo className="h-4 w-4" />
          <span>
            {signingIn
              ? t.common.loading
              : lang === "ar"
              ? "المتابعة بحساب Google"
              : "Continue with Google"}
          </span>
        </button>
      </div>
    );
  }

  if (loadingList) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 flex items-center justify-center gap-2">
        <Loader2 className="h-4 w-4 animate-spin text-teal-600" />
        <span>{t.common.loading}</span>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {errorMsg && (
        <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {appointments.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center space-y-3">
          <CalendarCheck2 className="mx-auto h-10 w-10 text-slate-400" />
          <p className="text-base font-bold text-slate-900">
            {lang === "ar"
              ? "لا توجد مواعيد مسجلة في حسابك بعد"
              : "No appointments saved in your account yet"}
          </p>
          <Link
            href="/doctors"
            className="inline-flex items-center rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-700"
          >
            {t.common.bookNow}
          </Link>
        </div>
      ) : (
        appointments.map((appt) => {
          const canModify = appt.status === "PENDING" || appt.status === "CONFIRMED";
          const isBusy = actionBusyId === appt.id;

          return (
            <div
              key={appt.id}
              onClick={() => setDetailAppointment(appt)}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4 transition hover:border-teal-300 cursor-pointer"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <p className="text-xs font-semibold text-slate-500">
                    {lang === "ar" ? appt.doctor.specialty.nameAr : appt.doctor.specialty.nameEn}
                  </p>
                  <p className="text-base font-extrabold text-slate-900">
                    {lang === "ar" ? appt.doctor.nameAr : appt.doctor.nameEn}
                  </p>
                </div>
                <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                  <StatusBadge status={appt.status} t={t} />
                  <button
                    type="button"
                    onClick={() => setDetailAppointment(appt)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-teal-50 hover:border-teal-300 hover:text-teal-800 cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>{lang === "ar" ? "عرض" : "View"}</span>
                  </button>
                </div>
              </div>

              <div className="grid gap-4 text-sm sm:grid-cols-3">
                <div>
                  <p className="text-xs text-slate-500">{t.lookup.dateAndTime}</p>
                  <p className="font-bold text-slate-900" dir="ltr">
                    {appt.appointmentDate} • {formatTimeDisplay(appt.startTime, lang)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">{t.booking.fullName}</p>
                  <p className="font-semibold text-slate-900">{appt.patientName}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">{t.lookup.fee}</p>
                  <p className="font-bold text-teal-700">
                    {appt.feeAmount} {t.common.currency}
                  </p>
                </div>
              </div>

              {canModify ? (
                <div
                  className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => openReschedule(appt)}
                    className="inline-flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-2 text-xs font-semibold text-teal-800 hover:bg-teal-100 cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    {t.lookup.rescheduleBtn}
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => {
                      setConfirmCancelId(appt.id);
                      setReschedulingId(null);
                    }}
                    className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    {t.lookup.cancelBtn}
                  </button>
                </div>
              ) : (
                <p className="border-t border-slate-100 pt-3 text-xs text-slate-500">
                  {t.lookup.cannotModifyHint}
                </p>
              )}

              {confirmCancelId === appt.id && (
                <div
                  className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 space-y-3"
                  onClick={(e) => e.stopPropagation()}
                >
                  <h4 className="font-bold text-rose-900 text-sm">{t.lookup.confirmCancelTitle}</h4>
                  <p className="text-xs text-rose-700">{t.lookup.confirmCancelBody}</p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => submitCancel(appt.id)}
                      className="rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-700 cursor-pointer"
                    >
                      {t.lookup.confirmCancelYes}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmCancelId(null)}
                      className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      {t.common.close}
                    </button>
                  </div>
                </div>
              )}

              {reschedulingId === appt.id && (
                <div
                  className="rounded-xl border border-teal-200 bg-slate-50 p-4 space-y-4"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between">
                    <h4 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                      <Calendar className="h-4 w-4 text-teal-600" />
                      {t.lookup.rescheduleTitle}
                    </h4>
                    <button
                      type="button"
                      onClick={() => setReschedulingId(null)}
                      className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                    >
                      {t.common.close}
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                    {days.slice(0, 18).map((d) => {
                      const disabled = !d.isWorkingDay || d.isBlocked;
                      const active = newDate === d.date;
                      const [, mm, dd] = d.date.split("-");
                      return (
                        <button
                          key={d.date}
                          type="button"
                          disabled={disabled}
                          onClick={() => handlePickNewDate(d.date, appt.doctorId)}
                          className={`rounded-lg border p-2 text-center text-xs font-semibold ${
                            active
                              ? "border-teal-600 bg-teal-600 text-white cursor-pointer"
                              : disabled
                              ? "border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed"
                              : "border-slate-200 bg-white text-slate-800 hover:border-teal-400 cursor-pointer"
                          }`}
                        >
                          <div>{t.weekdays[d.dayOfWeek]}</div>
                          <div dir="ltr">{dd}/{mm}</div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                    {slots.map((s) => {
                      const ok = s.status === "available";
                      return (
                        <button
                          key={s.startTime}
                          type="button"
                          disabled={!ok}
                          onClick={() => setNewSlot(s.startTime)}
                          className={`rounded-lg border px-2 py-2 text-xs font-semibold ${
                            newSlot === s.startTime
                              ? "border-teal-600 bg-teal-600 text-white cursor-pointer"
                              : ok
                              ? "border-teal-200 bg-white text-teal-900 hover:bg-teal-50 cursor-pointer"
                              : "border-slate-200 bg-slate-100 text-slate-400 line-through cursor-not-allowed"
                          }`}
                        >
                          <Clock className="inline h-3 w-3 me-1" />
                          {formatTimeDisplay(s.startTime, lang)}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    disabled={!newDate || !newSlot || isBusy}
                    onClick={() => submitReschedule(appt.id)}
                    className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-700 disabled:bg-slate-300 cursor-pointer"
                  >
                    {t.lookup.confirmReschedule}
                  </button>
                </div>
              )}
            </div>
          );
        })
      )}

      <AppointmentDetailsModal
        appointment={detailAppointment}
        onClose={() => setDetailAppointment(null)}
      />
    </div>
  );
}
