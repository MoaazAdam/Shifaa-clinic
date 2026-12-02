"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { AppointmentStatus, BookingSource, Gender } from "@prisma/client";
import {
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Eye,
  Stethoscope,
  Trash2,
  UserCheck,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { StatusBadge } from "@/components/StatusBadge";
import {
  AppointmentDetailsModal,
  type AppointmentDetailData,
} from "@/components/AppointmentDetailsModal";
import { DeleteConfirmationModal } from "@/components/DeleteConfirmationModal";
import { formatTimeDisplay } from "@/lib/slots";

interface OverviewAppointment extends AppointmentDetailData {
  doctorId: string;
  patientAge?: number | null;
  patientGender?: Gender | null;
  source?: BookingSource;
  createdAt?: string | Date;
}

export function AdminOverviewClient({
  today,
  initialAppointments,
  activeDoctorsCount,
  doctors,
}: {
  today: string;
  initialAppointments: OverviewAppointment[];
  activeDoctorsCount: number;
  doctors: { id: string; nameAr: string; nameEn: string }[];
}) {
  const { lang, t } = useLanguage();
  const [appointments, setAppointments] = useState(initialAppointments);
  const [doctorFilter, setDoctorFilter] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [detailAppointment, setDetailAppointment] = useState<OverviewAppointment | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const kpis = useMemo(() => {
    return {
      todayTotal: appointments.filter((a) => a.status !== "CANCELLED").length,
      pendingCount: appointments.filter((a) => a.status === "PENDING").length,
      checkedInCount: appointments.filter((a) => a.status === "CHECKED_IN").length,
      completedCount: appointments.filter((a) => a.status === "COMPLETED").length,
    };
  }, [appointments]);

  const filtered = useMemo(() => {
    if (!doctorFilter) return appointments;
    return appointments.filter((a) => a.doctorId === doctorFilter);
  }, [appointments, doctorFilter]);

  const refreshOverview = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.todaysAppointments)) {
          setAppointments(data.todaysAppointments);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const onFocus = () => {
      void refreshOverview();
    };
    const interval = setInterval(() => {
      void refreshOverview();
    }, 15000);
    window.addEventListener("focus", onFocus);
    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [refreshOverview]);

  async function transitionStatus(id: string, status: AppointmentStatus) {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/admin/appointments/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        const data = await res.json();
        setAppointments((prev) =>
          prev.map((item) => (item.id === id ? data.appointment : item))
        );
      }
    } finally {
      setUpdatingId(null);
    }
  }

  async function deleteCancelledAppointment(id: string) {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/admin/appointments/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setAppointments((prev) => prev.filter((item) => item.id !== id));
        setDeleteTargetId(null);
      }
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>{t.admin.kpiToday}</span>
            <CalendarCheck2 className="h-4 w-4 text-teal-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{kpis.todayTotal}</p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-amber-800">
            <span>{t.admin.kpiPending}</span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-amber-900">{kpis.pendingCount}</p>
        </div>

        <div className="rounded-2xl border border-sky-200 bg-sky-50/40 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-sky-800">
            <span>{t.admin.kpiCheckedIn}</span>
            <UserCheck className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-sky-900">{kpis.checkedInCount}</p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-emerald-800">
            <span>{t.admin.kpiCompleted}</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-900">{kpis.completedCount}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>{t.admin.kpiActiveDoctors}</span>
            <Stethoscope className="h-4 w-4 text-teal-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{activeDoctorsCount}</p>
        </div>
      </div>

      {/* Today's Schedule */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4 sm:px-6">
          <div>
            <h2 className="text-base font-bold text-slate-900">{t.admin.todaysSchedule}</h2>
            <p className="text-xs text-slate-500" dir="ltr">
              {today}
            </p>
          </div>

          <select
            value={doctorFilter}
            onChange={(e) => setDoctorFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700"
          >
            <option value="">{t.admin.allDoctors}</option>
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {lang === "ar" ? d.nameAr : d.nameEn}
              </option>
            ))}
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">{t.common.noResults}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 text-start font-semibold">{t.admin.scheduleSlot}</th>
                  <th className="px-4 py-3 text-start font-semibold">{t.admin.patient}</th>
                  <th className="px-4 py-3 text-start font-semibold">{t.lookup.doctor}</th>
                  <th className="px-4 py-3 text-start font-semibold">{t.lookup.status}</th>
                  <th className="px-4 py-3 text-start font-semibold">{t.admin.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((appt) => (
                  <tr
                    key={appt.id}
                    onClick={() => setDetailAppointment(appt)}
                    className="hover:bg-slate-50/70 cursor-pointer"
                  >
                    <td className="px-4 py-3 whitespace-nowrap font-bold text-slate-900">
                      <div>{formatTimeDisplay(appt.startTime, lang)}</div>
                      <div className="text-[11px] font-medium text-slate-500" dir="ltr">
                        {appt.bookingCode}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900">{appt.patientName}</div>
                      <div className="text-[11px] text-slate-500" dir="ltr">
                        {appt.patientPhone}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-800">
                        {lang === "ar" ? appt.doctor.nameAr : appt.doctor.nameEn}
                      </div>
                      <div className="text-[11px] text-teal-700">
                        {lang === "ar"
                          ? appt.doctor.specialty.nameAr
                          : appt.doctor.specialty.nameEn}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={appt.status} t={t} />
                    </td>
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setDetailAppointment(appt)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          <Eye className="h-3 w-3" />
                          <span>{lang === "ar" ? "عرض" : "View"}</span>
                        </button>
                        {appt.status === "PENDING" && (
                          <button
                            type="button"
                            disabled={updatingId === appt.id}
                            onClick={() => transitionStatus(appt.id, "CONFIRMED")}
                            className="rounded-lg bg-teal-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-teal-700 cursor-pointer"
                          >
                            {t.admin.confirmAction}
                          </button>
                        )}
                        {(appt.status === "PENDING" || appt.status === "CONFIRMED") && (
                          <button
                            type="button"
                            disabled={updatingId === appt.id}
                            onClick={() => transitionStatus(appt.id, "CHECKED_IN")}
                            className="rounded-lg bg-sky-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-sky-700 cursor-pointer"
                          >
                            {t.admin.checkInAction}
                          </button>
                        )}
                        {appt.status === "CHECKED_IN" && (
                          <button
                            type="button"
                            disabled={updatingId === appt.id}
                            onClick={() => transitionStatus(appt.id, "COMPLETED")}
                            className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                          >
                            {t.admin.completeAction}
                          </button>
                        )}
                        {(appt.status === "PENDING" || appt.status === "CONFIRMED") && (
                          <button
                            type="button"
                            disabled={updatingId === appt.id}
                            onClick={() => transitionStatus(appt.id, "CANCELLED")}
                            className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                          >
                            {t.admin.cancelAction}
                          </button>
                        )}
                        {appt.status === "CANCELLED" && (
                          <button
                            type="button"
                            disabled={updatingId === appt.id}
                            onClick={() => setDeleteTargetId(appt.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-300 bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-700 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>{lang === "ar" ? "حذف" : "Delete"}</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AppointmentDetailsModal
        appointment={detailAppointment}
        isAdmin
        onClose={() => setDetailAppointment(null)}
      />

      <DeleteConfirmationModal
        open={Boolean(deleteTargetId)}
        busy={Boolean(deleteTargetId && updatingId === deleteTargetId)}
        title={lang === "ar" ? "تأكيد حذف الموعد" : "Confirm Appointment Deletion"}
        description={
          lang === "ar"
            ? "هل أنت متأكد من حذف هذا الموعد الملغي نهائياً من النظام؟"
            : "Are you sure you want to permanently delete this cancelled appointment from the system?"
        }
        confirmLabel={lang === "ar" ? "نعم، حذف نهائياً" : "Yes, Delete Permanently"}
        cancelLabel={t.common.cancel}
        onConfirm={() => {
          if (deleteTargetId) void deleteCancelledAppointment(deleteTargetId);
        }}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
