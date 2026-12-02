"use client";

import { useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { MedicalIcon } from "@/components/MedicalIcon";

interface SpecialtyItem {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  icon: string;
  displayOrder: number;
  isActive: boolean;
  _count: { doctors: number };
}

interface ServiceItem {
  id: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  icon: string;
  displayOrder: number;
  isActive: boolean;
}

const ICONS = ["Stethoscope", "Baby", "Sparkles", "Bone", "Smile", "HeartPulse", "ShieldCheck", "Activity"];

export function AdminSpecialtiesClient({
  initialSpecialties,
  initialServices,
}: {
  initialSpecialties: SpecialtyItem[];
  initialServices: ServiceItem[];
}) {
  const { lang, t } = useLanguage();
  const [specialties, setSpecialties] = useState(initialSpecialties);
  const [services, setServices] = useState(initialServices);

  // Specialty Modal
  const [specOpen, setSpecOpen] = useState(false);
  const [editingSpec, setEditingSpec] = useState<SpecialtyItem | null>(null);
  const [specForm, setSpecForm] = useState({
    slug: "",
    nameAr: "",
    nameEn: "",
    descriptionAr: "",
    descriptionEn: "",
    icon: "Stethoscope",
    displayOrder: 0,
    isActive: true,
  });

  // Service Modal
  const [srvOpen, setSrvOpen] = useState(false);
  const [srvForm, setSrvForm] = useState({
    nameAr: "",
    nameEn: "",
    descriptionAr: "",
    descriptionEn: "",
    icon: "HeartPulse",
    displayOrder: 0,
    isActive: true,
  });

  async function saveSpecialty(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/specialties", {
      method: editingSpec ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingSpec ? { id: editingSpec.id, ...specForm } : specForm),
    });
    if (res.ok) {
      const data = await res.json();
      if (editingSpec) {
        setSpecialties((prev) => prev.map((s) => (s.id === editingSpec.id ? data.specialty : s)));
      } else {
        setSpecialties((prev) => [...prev, data.specialty]);
      }
      setSpecOpen(false);
    }
  }

  async function toggleSpecialty(spec: SpecialtyItem) {
    const res = await fetch("/api/admin/specialties", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: spec.id, isActive: !spec.isActive }),
    });
    if (res.ok) {
      const data = await res.json();
      setSpecialties((prev) => prev.map((s) => (s.id === spec.id ? data.specialty : s)));
    }
  }

  async function saveService(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(srvForm),
    });
    if (res.ok) {
      const data = await res.json();
      setServices((prev) => [...prev, data.service]);
      setSrvOpen(false);
    }
  }

  async function deleteService(id: string) {
    const res = await fetch(`/api/admin/services?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setServices((prev) => prev.filter((s) => s.id !== id));
    }
  }

  return (
    <div className="space-y-8">
      {/* Specialties */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-900">{t.admin.specialtiesSection}</h2>
          <button
            type="button"
            onClick={() => {
              setEditingSpec(null);
              setSpecForm({
                slug: "",
                nameAr: "",
                nameEn: "",
                descriptionAr: "",
                descriptionEn: "",
                icon: "Stethoscope",
                displayOrder: specialties.length + 1,
                isActive: true,
              });
              setSpecOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-teal-700 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            {t.admin.addSpecialty}
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {specialties.map((spec) => (
            <div
              key={spec.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                    <MedicalIcon name={spec.icon} className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {lang === "ar" ? spec.nameAr : spec.nameEn}
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      {spec._count.doctors} {t.nav.doctors}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSpecialty(spec)}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold cursor-pointer ${
                    spec.isActive
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {spec.isActive ? t.admin.activeStatus : t.admin.inactiveStatus}
                </button>
              </div>
              <p className="text-xs text-slate-600 line-clamp-2">
                {lang === "ar" ? spec.descriptionAr : spec.descriptionEn}
              </p>
              <button
                type="button"
                onClick={() => {
                  setEditingSpec(spec);
                  setSpecForm({
                    slug: spec.slug,
                    nameAr: spec.nameAr,
                    nameEn: spec.nameEn,
                    descriptionAr: spec.descriptionAr,
                    descriptionEn: spec.descriptionEn,
                    icon: spec.icon,
                    displayOrder: spec.displayOrder,
                    isActive: spec.isActive,
                  });
                  setSpecOpen(true);
                }}
                className="text-xs font-semibold text-teal-700 hover:underline cursor-pointer"
              >
                {t.admin.editSpecialty}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Clinic Services */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-900">{t.admin.servicesSection}</h2>
          <button
            type="button"
            onClick={() => {
              setSrvForm({
                nameAr: "",
                nameEn: "",
                descriptionAr: "",
                descriptionEn: "",
                icon: "HeartPulse",
                displayOrder: services.length + 1,
                isActive: true,
              });
              setSrvOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-teal-700 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            {t.admin.addService}
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {services.map((srv) => (
            <div
              key={srv.id}
              className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <MedicalIcon name={srv.icon} className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {lang === "ar" ? srv.nameAr : srv.nameEn}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600">
                    {lang === "ar" ? srv.descriptionAr : srv.descriptionEn}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => deleteService(srv.id)}
                className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                aria-label="Delete"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Specialty Modal */}
      {specOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {editingSpec ? t.admin.editSpecialty : t.admin.addSpecialty}
              </h3>
              <button
                type="button"
                onClick={() => setSpecOpen(false)}
                className="p-1 text-slate-400 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={saveSpecialty} className="space-y-3 text-xs">
              <input
                required
                dir="ltr"
                placeholder="slug (e.g. cardiology)"
                value={specForm.slug}
                onChange={(e) => setSpecForm({ ...specForm, slug: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  required
                  placeholder="الاسم بالعربية"
                  value={specForm.nameAr}
                  onChange={(e) => setSpecForm({ ...specForm, nameAr: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
                <input
                  required
                  dir="ltr"
                  placeholder="Name (English)"
                  value={specForm.nameEn}
                  onChange={(e) => setSpecForm({ ...specForm, nameEn: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <textarea
                required
                rows={2}
                placeholder="الوصف بالعربية"
                value={specForm.descriptionAr}
                onChange={(e) => setSpecForm({ ...specForm, descriptionAr: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
              <textarea
                required
                rows={2}
                dir="ltr"
                placeholder="Description (English)"
                value={specForm.descriptionEn}
                onChange={(e) => setSpecForm({ ...specForm, descriptionEn: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
              <select
                value={specForm.icon}
                onChange={(e) => setSpecForm({ ...specForm, icon: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              >
                {ICONS.map((icon) => (
                  <option key={icon} value={icon}>
                    {icon}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="w-full rounded-xl bg-teal-600 px-4 py-2.5 font-bold text-white hover:bg-teal-700 cursor-pointer"
              >
                {t.common.save}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Service Modal */}
      {srvOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">{t.admin.addService}</h3>
              <button
                type="button"
                onClick={() => setSrvOpen(false)}
                className="p-1 text-slate-400 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={saveService} className="space-y-3 text-xs">
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  required
                  placeholder="اسم الخدمة بالعربية"
                  value={srvForm.nameAr}
                  onChange={(e) => setSrvForm({ ...srvForm, nameAr: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
                <input
                  required
                  dir="ltr"
                  placeholder="Service Name (EN)"
                  value={srvForm.nameEn}
                  onChange={(e) => setSrvForm({ ...srvForm, nameEn: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <textarea
                required
                rows={2}
                placeholder="الوصف بالعربية"
                value={srvForm.descriptionAr}
                onChange={(e) => setSrvForm({ ...srvForm, descriptionAr: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
              <textarea
                required
                rows={2}
                dir="ltr"
                placeholder="Description (EN)"
                value={srvForm.descriptionEn}
                onChange={(e) => setSrvForm({ ...srvForm, descriptionEn: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
              <select
                value={srvForm.icon}
                onChange={(e) => setSrvForm({ ...srvForm, icon: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              >
                {ICONS.map((icon) => (
                  <option key={icon} value={icon}>
                    {icon}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="w-full rounded-xl bg-teal-600 px-4 py-2.5 font-bold text-white hover:bg-teal-700 cursor-pointer"
              >
                {t.common.save}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
