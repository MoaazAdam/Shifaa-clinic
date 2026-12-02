import type { AppointmentStatus } from "@prisma/client";
import type { Dictionary } from "@/lib/i18n/dictionaries";

const STATUS_STYLES: Record<AppointmentStatus, string> = {
  PENDING: "bg-amber-50 text-amber-800 border-amber-200",
  CONFIRMED: "bg-teal-50 text-teal-800 border-teal-200",
  CHECKED_IN: "bg-sky-50 text-sky-800 border-sky-200",
  COMPLETED: "bg-emerald-50 text-emerald-800 border-emerald-200",
  CANCELLED: "bg-rose-50 text-rose-700 border-rose-200",
  NO_SHOW: "bg-slate-100 text-slate-600 border-slate-200",
};

export function StatusBadge({
  status,
  t,
}: {
  status: AppointmentStatus;
  t: Dictionary;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[status]}`}
    >
      {t.statuses[status]}
    </span>
  );
}
