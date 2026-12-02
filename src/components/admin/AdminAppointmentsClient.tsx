"use client";

import { useCallback, useEffect, useState } from "react";
import type { AppointmentStatus, BookingSource, Gender, VisitType } from "@prisma/client";
import { Eye, Plus, RefreshCw, Search, Trash2, X } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { StatusBadge } from "@/components/StatusBadge";
import {
  AppointmentDetailsModal,
  type AppointmentDetailData,
} from "@/components/AppointmentDetailsModal";
import { DeleteConfirmationModal } from "@/components/DeleteConfirmationModal";
import { formatTimeDisplay, type GeneratedSlot } from "@/lib/slots";

interface AppointmentRow extends AppointmentDetailData {
  doctorId: string;
  patientAge?: number | null;
  patientGender?: Gender | null;
  source: BookingSource;
  createdAt?: string | Date;
}

interface DoctorOption {
  id: string;
  nameAr: string;
  nameEn: string;
  newVisitFee: number;
  followUpFee: number;
}

export function AdminAppointmentsClient({
  today,
  initialAppointments,
  doctors,
}: {
  today: string;
  initialAppointments: AppointmentRow[];
  doctors: DoctorOption[];
}) {
  const { lang, t } = useLanguage();
  const [appointments, setAppointments] = useState<AppointmentRow[]>(initialAppointments);
  const [dateFilter, setDateFilter] = useState<"today" | "upcoming" | "all" | "custom">("upcoming");
  const [customDate, setCustomDate] = useState(today);
  const [doctorId, setDoctorId] = useState("");
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [detailAppointment, setDetailAppointment] = useState<AppointmentRow | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Walk-in / Phone Booking Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [walkInDoctorId, setWalkInDoctorId] = useState(doctors[0]?.id ?? "");
  const [walkInDate, setWalkInDate] = useState(today);
  const [walkInSlots, setWalkInSlots] = useState<GeneratedSlot[]>([]);
  const [walkInSlot, setWalkInSlot] = useState("");
  const [walkInName, setWalkInName] = useState("");
  const [walkInPhone, setWalkInPhone] = useState("");
  const [walkInVisitType, setWalkInVisitType] = useState<VisitType>("NEW_VISIT");
  const [walkInSource, setWalkInSource] = useState<"WALK_IN" | "PHONE">("WALK_IN");
  const [walkInNotes, setWalkInNotes] = useState("");
  const [modalError, setModalError] = useState<string | null>(null);
  const [savingWalkIn, setSavingWalkIn] = useState(false);

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ dateFilter });
      if (dateFilter === "custom" && customDate) params.set("date", customDate);
      if (doctorId) params.set("doctorId", doctorId);
      if (status) params.set("status", status);
      if (search.trim()) params.set("search", search.trim());

      const res = await fetch(`/api/admin/appointments?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        setAppointments(data.appointments || []);
      }
    } finally {
      setLoading(false);
    }
  }, [dateFilter, customDate, doctorId, status, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAppointments();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchAppointments]);

  useEffect(() => {
    const onFocus = () => {
      void fetchAppointments();
    };
    const interval = setInterval(() => {
      void fetchAppointments();
    }, 15000);
    window.addEventListener("focus", onFocus);
    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [fetchAppointments]);

  useEffect(() => {
    if (!modalOpen || !walkInDoctorId || !walkInDate) return;
    async function loadSlots() {
      setWalkInSlot("");
      const res = await fetch(`/api/doctors/${walkInDoctorId}/slots?date=${walkInDate}`);
      const data = await res.json();
      setWalkInSlots(data.slots || []);
    }
    loadSlots();
  }, [modalOpen, walkInDoctorId, walkInDate]);

  async function updateStatus(id: string, nextStatus: AppointmentStatus) {
    const res = await fetch(`/api/admin/appointments/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      const data = await res.json();
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? data.appointment : a))
      );
    }
  }

  async function deleteCancelledAppointment(id: string) {
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/appointments/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setAppointments((prev) => prev.filter((a) => a.id !== id));
        setDeleteTargetId(null);
      }
    } finally {
      setDeleting(false);
    }
  }

  async function handleWalkInSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSavingWalkIn(true);
    setModalError(null);
    try {
      const res = await fetch("/api/admin/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctorId: walkInDoctorId,
          appointmentDate: walkInDate,
          startTime: walkInSlot,
          patientName: walkInName,
          patientPhone: walkInPhone,
          visitType: walkInVisitType,
          source: walkInSource,
          status: "CONFIRMED",
          notes: walkInNotes || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setModalError(data.error || "Unable to create appointment");
        return;
      }
      setModalOpen(false);
      setWalkInName("");
      setWalkInPhone("");
      setWalkInNotes("");
      setWalkInSlot("");
      await fetchAppointments();
    } finally {
      setSavingWalkIn(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold text-slate-900">{t.admin.navAppointments}</h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void fetchAppointments()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>{lang === "ar" ? "تحديث" : "Refresh"}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setModalError(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-teal-700 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>{t.admin.addWalkIn}</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute top-1/2 -translate-y-1/2 start-3 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.admin.searchBookingsPlaceholder}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 ps-9 pe-3 text-xs text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value as typeof dateFilter)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700"
        >
          <option value="today">{t.admin.today}</option>
          <option value="upcoming">{t.admin.upcoming}</option>
          <option value="all">{t.common.all}</option>
          <option value="custom">{t.admin.customDate}</option>
        </select>

        {dateFilter === "custom" ? (
          <input
            type="date"
            value={customDate}
            onChange={(e) => setCustomDate(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700"
          />
        ) : (
          <select
            value={doctorId}
            onChange={(e) => setDoctorId(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700"
          >
            <option value="">{t.admin.allDoctors}</option>
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {lang === "ar" ? d.nameAr : d.nameEn}
              </option>
            ))}
          </select>
        )}

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700"
        >
          <option value="">{t.admin.allStatuses}</option>
          {(
            ["PENDING", "CONFIRMED", "CHECKED_IN", "COMPLETED", "CANCELLED", "NO_SHOW"] as AppointmentStatus[]
          ).map((s) => (
            <option key={s} value={s}>
              {t.statuses[s]}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
        {loading && appointments.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">{t.common.loading}</div>
        ) : appointments.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">{t.common.noResults}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 text-start font-semibold">{t.admin.scheduleSlot}</th>
                  <th className="px-4 py-3 text-start font-semibold">{t.admin.patient}</th>
                  <th className="px-4 py-3 text-start font-semibold">{t.lookup.doctor}</th>
                  <th className="px-4 py-3 text-start font-semibold">{t.admin.source}</th>
                  <th className="px-4 py-3 text-start font-semibold">{t.lookup.status}</th>
                  <th className="px-4 py-3 text-start font-semibold">{t.admin.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {appointments.map((appt) => (
                  <tr
                    key={appt.id}
                    onClick={() => setDetailAppointment(appt)}
                    className="hover:bg-slate-50/70 cursor-pointer"
                  >
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="font-bold text-slate-900" dir="ltr">
                        {appt.appointmentDate}
                      </div>
                      <div className="text-teal-700 font-semibold">
                        {formatTimeDisplay(appt.startTime, lang)}
                      </div>
                      <div className="text-[11px] text-slate-500" dir="ltr">
                        {appt.bookingCode}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900">{appt.patientName}</div>
                      <div className="text-[11px] text-slate-500" dir="ltr">
                        {appt.patientPhone}
                      </div>
                      {appt.notes && (
                        <div className="mt-0.5 text-[11px] text-slate-500 line-clamp-1">
                          {appt.notes}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-800">
                        {lang === "ar" ? appt.doctor.nameAr : appt.doctor.nameEn}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {appt.feeAmount} {t.common.currency}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                        {appt.source}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={appt.status} t={t} />
                    </td>
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <div className="flex flex-wrap gap-1">
                        <button
                          type="button"
                          onClick={() => setDetailAppointment(appt)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          <Eye className="h-3 w-3" />
                          <span>{lang === "ar" ? "عرض" : "View"}</span>
                        </button>
                        {appt.status === "PENDING" && (
                          <button
                            type="button"
                            onClick={() => updateStatus(appt.id, "CONFIRMED")}
                            className="rounded-lg bg-teal-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-teal-700 cursor-pointer"
                          >
                            {t.admin.confirmAction}
                          </button>
                        )}
                        {(appt.status === "PENDING" || appt.status === "CONFIRMED") && (
                          <button
                            type="button"
                            onClick={() => updateStatus(appt.id, "CHECKED_IN")}
                            className="rounded-lg bg-sky-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-sky-700 cursor-pointer"
                          >
                            {t.admin.checkInAction}
                          </button>
                        )}
                        {appt.status === "CHECKED_IN" && (
                          <button
                            type="button"
                            onClick={() => updateStatus(appt.id, "COMPLETED")}
                            className="rounded-lg bg-emerald-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                          >
                            {t.admin.completeAction}
                          </button>
                        )}
                        {(appt.status === "PENDING" || appt.status === "CONFIRMED") && (
                          <>
                            <button
                              type="button"
                              onClick={() => updateStatus(appt.id, "NO_SHOW")}
                              className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                            >
                              {t.admin.noShowAction}
                            </button>
                            <button
                              type="button"
                              onClick={() => updateStatus(appt.id, "CANCELLED")}
                              className="rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                            >
                              {t.admin.cancelAction}
                            </button>
                          </>
                        )}
                        {appt.status === "CANCELLED" && (
                          <button
                            type="button"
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

      {/* Walk-In Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">{t.admin.addWalkIn}</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {modalError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
                {modalError}
              </div>
            )}

            <form onSubmit={handleWalkInSubmit} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    {t.lookup.doctor}
                  </label>
                  <select
                    value={walkInDoctorId}
                    onChange={(e) => setWalkInDoctorId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
                  >
                    {doctors.map((d) => (
                      <option key={d.id} value={d.id}>
                        {lang === "ar" ? d.nameAr : d.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    {t.booking.selectDate}
                  </label>
                  <input
                    type="date"
                    min={today}
                    value={walkInDate}
                    onChange={(e) => setWalkInDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  {t.booking.selectSlot}
                </label>
                {walkInSlots.length === 0 ? (
                  <p className="text-xs text-slate-500">{t.booking.noSlotsForDay}</p>
                ) : (
                  <div className="grid grid-cols-4 gap-1.5">
                    {walkInSlots.map((s) => {
                      const available = s.status !== "booked";
                      return (
                        <button
                          key={s.startTime}
                          type="button"
                          disabled={!available}
                          onClick={() => setWalkInSlot(s.startTime)}
                          className={`rounded-lg border px-2 py-1.5 text-[11px] font-semibold ${
                            walkInSlot === s.startTime
                              ? "border-teal-600 bg-teal-600 text-white cursor-pointer"
                              : available
                              ? "border-slate-200 bg-white text-slate-800 hover:border-teal-400 cursor-pointer"
                              : "border-slate-100 bg-slate-100 text-slate-400 line-through cursor-not-allowed"
                          }`}
                        >
                          {formatTimeDisplay(s.startTime, lang)}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    {t.booking.fullName} *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    value={walkInName}
                    onChange={(e) => setWalkInName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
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
                    value={walkInPhone}
                    onChange={(e) => setWalkInPhone(e.target.value)}
                    placeholder="010XXXXXXXX"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    {t.booking.visitType}
                  </label>
                  <select
                    value={walkInVisitType}
                    onChange={(e) => setWalkInVisitType(e.target.value as VisitType)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  >
                    <option value="NEW_VISIT">{t.doctors.newVisit}</option>
                    <option value="FOLLOW_UP">{t.doctors.followUp}</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    {t.admin.source}
                  </label>
                  <select
                    value={walkInSource}
                    onChange={(e) => setWalkInSource(e.target.value as "WALK_IN" | "PHONE")}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  >
                    <option value="WALK_IN">WALK_IN</option>
                    <option value="PHONE">PHONE</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  {t.booking.notes}
                </label>
                <input
                  type="text"
                  value={walkInNotes}
                  onChange={(e) => setWalkInNotes(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>

              <button
                type="submit"
                disabled={!walkInSlot || savingWalkIn}
                className="w-full rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-teal-700 disabled:bg-slate-300 cursor-pointer"
              >
                {savingWalkIn ? t.common.loading : t.common.save}
              </button>
            </form>
          </div>
        </div>
      )}

      <AppointmentDetailsModal
        appointment={detailAppointment}
        isAdmin
        onClose={() => setDetailAppointment(null)}
      />

      <DeleteConfirmationModal
        open={Boolean(deleteTargetId)}
        busy={deleting}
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
