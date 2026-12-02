"use client";

import {
  Calendar,
  Clock,
  FileText,
  Phone,
  Printer,
  User,
  X,
} from "lucide-react";
import type { AppointmentStatus, BookingSource, Gender, VisitType } from "@prisma/client";
import { useLanguage } from "@/components/LanguageProvider";
import { StatusBadge } from "@/components/StatusBadge";
import { formatTimeDisplay } from "@/lib/slots";

export interface AppointmentDetailData {
  id: string;
  bookingCode: string;
  patientName: string;
  patientPhone: string;
  patientAge?: number | null;
  patientGender?: Gender | null;
  visitType: VisitType;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  feeAmount: number;
  notes?: string | null;
  status: AppointmentStatus;
  source?: BookingSource;
  createdAt?: string | Date;
  doctor: {
    nameAr: string;
    nameEn: string;
    titleAr?: string;
    titleEn?: string;
    avatarUrl?: string;
    specialty: {
      nameAr: string;
      nameEn: string;
    };
  };
}

export function AppointmentDetailsModal({
  appointment,
  isAdmin = false,
  onClose,
}: {
  appointment: AppointmentDetailData | null;
  isAdmin?: boolean;
  onClose: () => void;
}) {
  const { lang, t } = useLanguage();

  if (!appointment) return null;

  const docName = lang === "ar" ? appointment.doctor.nameAr : appointment.doctor.nameEn;
  const docTitle =
    lang === "ar" ? appointment.doctor.titleAr : appointment.doctor.titleEn;
  const specName =
    lang === "ar" ? appointment.doctor.specialty.nameAr : appointment.doctor.specialty.nameEn;

  const createdDisplay = appointment.createdAt
    ? new Date(appointment.createdAt).toLocaleString(lang === "ar" ? "ar-EG" : "en-US")
    : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 bg-slate-50/80 px-6 py-4">
          <div className="flex items-center gap-3 min-w-0">
            {appointment.doctor.avatarUrl && (
              <img
                src={appointment.doctor.avatarUrl}
                alt={docName}
                className="h-12 w-12 shrink-0 rounded-xl border border-teal-100 bg-teal-50 object-cover"
              />
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="truncate text-base font-extrabold text-slate-900">
                  {docName}
                </h3>
                <StatusBadge status={appointment.status} t={t} />
              </div>
              <p className="text-xs font-semibold text-teal-700">{specName}</p>
              {docTitle && (
                <p className="text-[11px] text-slate-500 truncate">{docTitle}</p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="no-print rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-6 space-y-5 text-sm">
          {/* Schedule & Fee Highlight */}
          <div className="grid gap-3 rounded-xl border border-teal-100 bg-teal-50/50 p-4 sm:grid-cols-2">
            <div className="flex items-start gap-2.5">
              <Calendar className="h-4 w-4 shrink-0 text-teal-700 mt-0.5" />
              <div>
                <p className="text-[11px] font-semibold text-slate-500">
                  {t.lookup.dateAndTime}
                </p>
                <p className="font-bold text-slate-900" dir="ltr">
                  {appointment.appointmentDate}
                </p>
                <p className="text-xs font-semibold text-teal-800 flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  <span>
                    {formatTimeDisplay(appointment.startTime, lang)} –{" "}
                    {formatTimeDisplay(appointment.endTime, lang)}
                  </span>
                </p>
              </div>
            </div>

            <div className="space-y-1">
              <p className="text-[11px] font-semibold text-slate-500">
                {t.lookup.fee} / {t.booking.visitType}
              </p>
              <p className="font-extrabold text-teal-700">
                {appointment.feeAmount} {t.common.currency}
              </p>
              <p className="text-xs font-medium text-slate-700">
                {appointment.visitType === "FOLLOW_UP"
                  ? t.doctors.followUp
                  : t.doctors.newVisit}
              </p>
            </div>
          </div>

          {/* Patient & Booking Info */}
          <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 text-xs">
            <div className="flex items-start gap-2">
              <User className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
              <div>
                <p className="text-slate-500">{t.booking.fullName}</p>
                <p className="font-bold text-slate-900 text-sm">{appointment.patientName}</p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Phone className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
              <div>
                <p className="text-slate-500">{t.booking.mobile}</p>
                <p className="font-bold text-slate-900 text-sm" dir="ltr">
                  {appointment.patientPhone}
                </p>
              </div>
            </div>

            <div>
              <p className="text-slate-500">{t.booking.bookingCodeLabel}</p>
              <p className="font-bold text-slate-900" dir="ltr">
                {appointment.bookingCode}
              </p>
            </div>

            {(appointment.patientAge != null || appointment.patientGender) && (
              <div>
                <p className="text-slate-500">
                  {t.booking.age} / {t.booking.gender}
                </p>
                <p className="font-semibold text-slate-900">
                  {appointment.patientAge != null ? `${appointment.patientAge}` : "—"}
                  {appointment.patientGender
                    ? ` • ${
                        appointment.patientGender === "MALE"
                          ? t.booking.male
                          : t.booking.female
                      }`
                    : ""}
                </p>
              </div>
            )}

            {isAdmin && appointment.source && (
              <div>
                <p className="text-slate-500">{t.admin.source}</p>
                <p className="font-semibold text-slate-900">{appointment.source}</p>
              </div>
            )}

            {createdDisplay && (
              <div>
                <p className="text-slate-500">
                  {lang === "ar" ? "تاريخ الإنشاء" : "Booked On"}
                </p>
                <p className="font-medium text-slate-700">{createdDisplay}</p>
              </div>
            )}
          </div>

          {/* Notes */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1 text-xs">
            <p className="flex items-center gap-1.5 font-bold text-slate-700">
              <FileText className="h-3.5 w-3.5 text-teal-600" />
              {t.booking.notes}
            </p>
            <p className="text-slate-600 leading-relaxed">
              {appointment.notes?.trim()
                ? appointment.notes
                : lang === "ar"
                ? "لا توجد ملاحظات مضافة."
                : "No notes provided."}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="no-print flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50 px-6 py-3.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            {t.common.printSummary}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-teal-600 px-4 py-2 text-xs font-bold text-white hover:bg-teal-700 cursor-pointer"
          >
            {t.common.close}
          </button>
        </div>
      </div>
    </div>
  );
}
