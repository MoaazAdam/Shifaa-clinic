"use client";

import { useState } from "react";
import { CalendarOff, Clock, Edit3, Plus, Trash2, X } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

interface ScheduleItem {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  slotDurationMin: number;
  isWorkingDay: boolean;
}

interface BlockedDateItem {
  id: string;
  date: string;
  reasonAr: string;
  reasonEn: string;
}

interface DoctorAdminItem {
  id: string;
  slug: string;
  specialtyId: string;
  nameAr: string;
  nameEn: string;
  titleAr: string;
  titleEn: string;
  qualificationsAr: string;
  qualificationsEn: string;
  bioAr: string;
  bioEn: string;
  languages: string[];
  yearsExperience: number;
  newVisitFee: number;
  followUpFee: number;
  avatarUrl: string;
  isActive: boolean;
  specialty: { id: string; nameAr: string; nameEn: string };
  schedules: ScheduleItem[];
  blockedDates: BlockedDateItem[];
}

interface SpecialtyOption {
  id: string;
  nameAr: string;
  nameEn: string;
}

const AVATAR_OPTIONS = [
  "/avatars/dr-1.svg",
  "/avatars/dr-2.svg",
  "/avatars/dr-3.svg",
  "/avatars/dr-4.svg",
  "/avatars/dr-5.svg",
  "/avatars/dr-6.svg",
];

export function AdminDoctorsClient({
  initialDoctors,
  specialties,
  today,
}: {
  initialDoctors: DoctorAdminItem[];
  specialties: SpecialtyOption[];
  today: string;
}) {
  const { lang, t } = useLanguage();
  const [doctors, setDoctors] = useState<DoctorAdminItem[]>(initialDoctors);

  // Add/Edit Doctor modal
  const [docModalOpen, setDocModalOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<DoctorAdminItem | null>(null);
  const [formState, setFormState] = useState({
    specialtyId: specialties[0]?.id ?? "",
    slug: "",
    nameAr: "",
    nameEn: "",
    titleAr: "",
    titleEn: "",
    qualificationsAr: "",
    qualificationsEn: "",
    bioAr: "",
    bioEn: "",
    languages: "ar, en",
    yearsExperience: 10,
    newVisitFee: 400,
    followUpFee: 200,
    avatarUrl: "/avatars/dr-1.svg",
    isActive: true,
  });

  // Schedule modal
  const [schedDoctor, setSchedDoctor] = useState<DoctorAdminItem | null>(null);
  const [schedulesForm, setSchedulesForm] = useState<ScheduleItem[]>([]);

  // Blocked Dates modal
  const [blockedDoctor, setBlockedDoctor] = useState<DoctorAdminItem | null>(null);
  const [newBlockedDate, setNewBlockedDate] = useState(today);
  const [reasonAr, setReasonAr] = useState("إجازة طبيب");
  const [reasonEn, setReasonEn] = useState("Doctor Day Off");

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function openAddDoctor() {
    setEditingDoc(null);
    setErrorMsg(null);
    setFormState({
      specialtyId: specialties[0]?.id ?? "",
      slug: "",
      nameAr: "",
      nameEn: "",
      titleAr: "",
      titleEn: "",
      qualificationsAr: "",
      qualificationsEn: "",
      bioAr: "",
      bioEn: "",
      languages: "ar, en",
      yearsExperience: 10,
      newVisitFee: 400,
      followUpFee: 200,
      avatarUrl: "/avatars/dr-1.svg",
      isActive: true,
    });
    setDocModalOpen(true);
  }

  function openEditDoctor(doc: DoctorAdminItem) {
    setEditingDoc(doc);
    setErrorMsg(null);
    setFormState({
      specialtyId: doc.specialtyId,
      slug: doc.slug,
      nameAr: doc.nameAr,
      nameEn: doc.nameEn,
      titleAr: doc.titleAr,
      titleEn: doc.titleEn,
      qualificationsAr: doc.qualificationsAr,
      qualificationsEn: doc.qualificationsEn,
      bioAr: doc.bioAr,
      bioEn: doc.bioEn,
      languages: doc.languages.join(", "),
      yearsExperience: doc.yearsExperience,
      newVisitFee: doc.newVisitFee,
      followUpFee: doc.followUpFee,
      avatarUrl: doc.avatarUrl,
      isActive: doc.isActive,
    });
    setDocModalOpen(true);
  }

  async function saveDoctor(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    const payload = {
      ...formState,
      languages: formState.languages
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      yearsExperience: Number(formState.yearsExperience),
      newVisitFee: Number(formState.newVisitFee),
      followUpFee: Number(formState.followUpFee),
    };

    try {
      const res = await fetch(
        editingDoc ? `/api/admin/doctors/${editingDoc.id}` : "/api/admin/doctors",
        {
          method: editingDoc ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to save doctor");
        return;
      }
      if (editingDoc) {
        setDoctors((prev) => prev.map((d) => (d.id === editingDoc.id ? data.doctor : d)));
      } else {
        setDoctors((prev) => [data.doctor, ...prev]);
      }
      setDocModalOpen(false);
    } finally {
      setSaving(false);
    }
  }

  async function toggleDoctorActive(doc: DoctorAdminItem) {
    const res = await fetch(`/api/admin/doctors/${doc.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !doc.isActive }),
    });
    if (res.ok) {
      const data = await res.json();
      setDoctors((prev) => prev.map((d) => (d.id === doc.id ? data.doctor : d)));
    }
  }

  function openScheduleModal(doc: DoctorAdminItem) {
    setErrorMsg(null);
    setSchedDoctor(doc);
    const byDay = new Map(doc.schedules.map((s) => [s.dayOfWeek, s]));
    const full = [0, 1, 2, 3, 4, 5, 6].map((day) => {
      const existing = byDay.get(day);
      return (
        existing ?? {
          dayOfWeek: day,
          startTime: "10:00",
          endTime: "16:00",
          slotDurationMin: 30,
          isWorkingDay: day !== 5,
        }
      );
    });
    setSchedulesForm(full);
  }

  async function saveSchedule(e: React.FormEvent) {
    e.preventDefault();
    if (!schedDoctor) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/admin/doctors/${schedDoctor.id}/schedule`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ schedules: schedulesForm }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to save schedule");
        return;
      }
      setDoctors((prev) =>
        prev.map((d) =>
          d.id === schedDoctor.id ? { ...d, schedules: data.schedules } : d
        )
      );
      setSchedDoctor(null);
    } finally {
      setSaving(false);
    }
  }

  async function addBlockedDate(e: React.FormEvent) {
    e.preventDefault();
    if (!blockedDoctor) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/admin/doctors/${blockedDoctor.id}/blocked-dates`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: newBlockedDate, reasonAr, reasonEn }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to add blocked date");
        return;
      }
      const updatedList = [
        ...blockedDoctor.blockedDates.filter((b) => b.date !== newBlockedDate),
        data.blockedDate,
      ].sort((a, b) => a.date.localeCompare(b.date));

      setBlockedDoctor({ ...blockedDoctor, blockedDates: updatedList });
      setDoctors((prev) =>
        prev.map((d) =>
          d.id === blockedDoctor.id ? { ...d, blockedDates: updatedList } : d
        )
      );
    } finally {
      setSaving(false);
    }
  }

  async function removeBlockedDate(date: string) {
    if (!blockedDoctor) return;
    const res = await fetch(
      `/api/admin/doctors/${blockedDoctor.id}/blocked-dates?date=${date}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      const updatedList = blockedDoctor.blockedDates.filter((b) => b.date !== date);
      setBlockedDoctor({ ...blockedDoctor, blockedDates: updatedList });
      setDoctors((prev) =>
        prev.map((d) =>
          d.id === blockedDoctor.id ? { ...d, blockedDates: updatedList } : d
        )
      );
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold text-slate-900">{t.admin.navDoctors}</h2>
        <button
          type="button"
          onClick={openAddDoctor}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-teal-700 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>{t.admin.addDoctor}</span>
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {doctors.map((doc) => (
          <div
            key={doc.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <img
                  src={doc.avatarUrl}
                  alt={doc.nameEn}
                  className="h-14 w-14 rounded-2xl border border-slate-200 bg-teal-50"
                />
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {lang === "ar" ? doc.nameAr : doc.nameEn}
                  </h3>
                  <p className="text-xs text-teal-700 font-semibold">
                    {lang === "ar" ? doc.specialty.nameAr : doc.specialty.nameEn}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {doc.newVisitFee} / {doc.followUpFee} {t.common.currency}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => toggleDoctorActive(doc)}
                className={`rounded-full px-3 py-1 text-[11px] font-bold cursor-pointer ${
                  doc.isActive
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-slate-100 text-slate-500 border border-slate-200"
                }`}
              >
                {doc.isActive ? t.admin.activeStatus : t.admin.inactiveStatus}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => openEditDoctor(doc)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5" />
                {t.admin.editDoctor}
              </button>
              <button
                type="button"
                onClick={() => openScheduleModal(doc)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-100 cursor-pointer"
              >
                <Clock className="h-3.5 w-3.5" />
                {t.admin.editSchedule}
              </button>
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setBlockedDoctor(doc);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 cursor-pointer"
              >
                <CalendarOff className="h-3.5 w-3.5" />
                {t.admin.blockedDates} ({doc.blockedDates.length})
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Doctor Form Modal */}
      {docModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {editingDoc ? t.admin.editDoctor : t.admin.addDoctor}
              </h3>
              <button
                type="button"
                onClick={() => setDocModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
                {errorMsg}
              </div>
            )}

            <form onSubmit={saveDoctor} className="space-y-3 text-xs">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">Slug (URL) *</label>
                  <input
                    required
                    dir="ltr"
                    value={formState.slug}
                    onChange={(e) => setFormState({ ...formState, slug: e.target.value })}
                    placeholder="dr-ahmed-ali"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Specialty *</label>
                  <select
                    value={formState.specialtyId}
                    onChange={(e) => setFormState({ ...formState, specialtyId: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  >
                    {specialties.map((s) => (
                      <option key={s.id} value={s.id}>
                        {lang === "ar" ? s.nameAr : s.nameEn}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">Name (AR) *</label>
                  <input
                    required
                    value={formState.nameAr}
                    onChange={(e) => setFormState({ ...formState, nameAr: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Name (EN) *</label>
                  <input
                    required
                    dir="ltr"
                    value={formState.nameEn}
                    onChange={(e) => setFormState({ ...formState, nameEn: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">Title (AR) *</label>
                  <input
                    required
                    value={formState.titleAr}
                    onChange={(e) => setFormState({ ...formState, titleAr: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Title (EN) *</label>
                  <input
                    required
                    dir="ltr"
                    value={formState.titleEn}
                    onChange={(e) => setFormState({ ...formState, titleEn: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">Qualifications (AR) *</label>
                  <input
                    required
                    value={formState.qualificationsAr}
                    onChange={(e) =>
                      setFormState({ ...formState, qualificationsAr: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Qualifications (EN) *</label>
                  <input
                    required
                    dir="ltr"
                    value={formState.qualificationsEn}
                    onChange={(e) =>
                      setFormState({ ...formState, qualificationsEn: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">Bio (AR) *</label>
                  <textarea
                    required
                    rows={2}
                    value={formState.bioAr}
                    onChange={(e) => setFormState({ ...formState, bioAr: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Bio (EN) *</label>
                  <textarea
                    required
                    rows={2}
                    dir="ltr"
                    value={formState.bioEn}
                    onChange={(e) => setFormState({ ...formState, bioEn: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block font-semibold">{t.doctors.newVisit} (EGP)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={formState.newVisitFee}
                    onChange={(e) =>
                      setFormState({ ...formState, newVisitFee: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">{t.doctors.followUp} (EGP)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={formState.followUpFee}
                    onChange={(e) =>
                      setFormState({ ...formState, followUpFee: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Experience (Yrs)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={formState.yearsExperience}
                    onChange={(e) =>
                      setFormState({ ...formState, yearsExperience: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Languages</label>
                  <input
                    required
                    dir="ltr"
                    value={formState.languages}
                    onChange={(e) => setFormState({ ...formState, languages: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-semibold">Avatar</label>
                <div className="flex flex-wrap gap-2">
                  {AVATAR_OPTIONS.map((url) => (
                    <button
                      key={url}
                      type="button"
                      onClick={() => setFormState({ ...formState, avatarUrl: url })}
                      className={`rounded-xl border p-1 cursor-pointer ${
                        formState.avatarUrl === url
                          ? "border-teal-600 ring-2 ring-teal-500/30"
                          : "border-slate-200"
                      }`}
                    >
                      <img src={url} alt="Avatar" className="h-10 w-10 rounded-lg" />
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-teal-700 cursor-pointer"
              >
                {saving ? t.common.loading : t.common.save}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Weekly Schedule Modal */}
      {schedDoctor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {t.admin.editSchedule} —{" "}
                {lang === "ar" ? schedDoctor.nameAr : schedDoctor.nameEn}
              </h3>
              <button
                type="button"
                onClick={() => setSchedDoctor(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
                {errorMsg}
              </div>
            )}

            <form onSubmit={saveSchedule} className="space-y-2.5 text-xs">
              {schedulesForm.map((item, idx) => (
                <div
                  key={item.dayOfWeek}
                  className="grid grid-cols-2 sm:grid-cols-5 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3"
                >
                  <label className="flex items-center gap-2 font-bold text-slate-800">
                    <input
                      type="checkbox"
                      checked={item.isWorkingDay}
                      onChange={(e) => {
                        const next = [...schedulesForm];
                        next[idx] = { ...item, isWorkingDay: e.target.checked };
                        setSchedulesForm(next);
                      }}
                      className="accent-teal-600 h-4 w-4"
                    />
                    {t.weekdays[item.dayOfWeek]}
                  </label>

                  <input
                    type="time"
                    disabled={!item.isWorkingDay}
                    value={item.startTime}
                    onChange={(e) => {
                      const next = [...schedulesForm];
                      next[idx] = { ...item, startTime: e.target.value };
                      setSchedulesForm(next);
                    }}
                    className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 disabled:opacity-50"
                  />

                  <input
                    type="time"
                    disabled={!item.isWorkingDay}
                    value={item.endTime}
                    onChange={(e) => {
                      const next = [...schedulesForm];
                      next[idx] = { ...item, endTime: e.target.value };
                      setSchedulesForm(next);
                    }}
                    className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 disabled:opacity-50"
                  />

                  <select
                    disabled={!item.isWorkingDay}
                    value={item.slotDurationMin}
                    onChange={(e) => {
                      const next = [...schedulesForm];
                      next[idx] = { ...item, slotDurationMin: Number(e.target.value) };
                      setSchedulesForm(next);
                    }}
                    className="sm:col-span-2 rounded-lg border border-slate-200 bg-white px-2 py-1.5 disabled:opacity-50"
                  >
                    {[15, 20, 30, 45, 60].map((m) => (
                      <option key={m} value={m}>
                        {m} {t.common.minutes}
                      </option>
                    ))}
                  </select>
                </div>
              ))}

              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-teal-700 cursor-pointer"
              >
                {saving ? t.common.loading : t.common.save}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Blocked Dates Modal */}
      {blockedDoctor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {t.admin.blockedDates} —{" "}
                {lang === "ar" ? blockedDoctor.nameAr : blockedDoctor.nameEn}
              </h3>
              <button
                type="button"
                onClick={() => setBlockedDoctor(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={addBlockedDate} className="space-y-3 text-xs">
              <div className="grid gap-2 sm:grid-cols-3">
                <input
                  type="date"
                  min={today}
                  required
                  value={newBlockedDate}
                  onChange={(e) => setNewBlockedDate(e.target.value)}
                  className="rounded-xl border border-slate-200 px-3 py-2"
                />
                <input
                  type="text"
                  required
                  value={reasonAr}
                  onChange={(e) => setReasonAr(e.target.value)}
                  placeholder="السبب بالعربية"
                  className="rounded-xl border border-slate-200 px-3 py-2"
                />
                <input
                  type="text"
                  required
                  dir="ltr"
                  value={reasonEn}
                  onChange={(e) => setReasonEn(e.target.value)}
                  placeholder="Reason (EN)"
                  className="rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-xl bg-amber-600 px-4 py-2 font-bold text-white hover:bg-amber-700 cursor-pointer"
              >
                {t.admin.addBlockedDate}
              </button>
            </form>

            <div className="divide-y divide-slate-100 max-h-56 overflow-y-auto text-xs">
              {blockedDoctor.blockedDates.length === 0 ? (
                <p className="py-4 text-center text-slate-500">{t.common.noResults}</p>
              ) : (
                blockedDoctor.blockedDates.map((b) => (
                  <div key={b.id} className="flex items-center justify-between py-2.5">
                    <div>
                      <p className="font-bold text-slate-900" dir="ltr">
                        {b.date}
                      </p>
                      <p className="text-slate-500">
                        {lang === "ar" ? b.reasonAr : b.reasonEn}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeBlockedDate(b.date)}
                      className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                      aria-label="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
