"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { DoctorCard, type DoctorCardData } from "@/components/patient/DoctorCard";

interface SpecialtyFilterItem {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
}

export function DoctorsDirectoryClient({
  doctors,
  specialties,
  initialSpecialty = "",
}: {
  doctors: DoctorCardData[];
  specialties: SpecialtyFilterItem[];
  initialSpecialty?: string;
}) {
  const { lang, t } = useLanguage();
  const [selectedSpecialty, setSelectedSpecialty] = useState(initialSpecialty);
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return doctors.filter((doc) => {
      if (selectedSpecialty && doc.specialty.slug !== selectedSpecialty) {
        return false;
      }
      if (!query) return true;
      return (
        doc.nameAr.toLowerCase().includes(query) ||
        doc.nameEn.toLowerCase().includes(query) ||
        doc.titleAr.toLowerCase().includes(query) ||
        doc.titleEn.toLowerCase().includes(query) ||
        doc.specialty.nameAr.toLowerCase().includes(query) ||
        doc.specialty.nameEn.toLowerCase().includes(query)
      );
    });
  }, [doctors, selectedSpecialty, search]);

  return (
    <div className="space-y-6">
      {/* Search + Specialty Pills */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-4">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 -translate-y-1/2 start-3.5 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.doctors.searchPlaceholder}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 ps-10 pe-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedSpecialty("")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
              selectedSpecialty === ""
                ? "bg-teal-600 text-white shadow-xs"
                : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
            }`}
          >
            {t.doctors.allSpecialties}
          </button>
          {specialties.map((spec) => (
            <button
              key={spec.id}
              type="button"
              onClick={() => setSelectedSpecialty(spec.slug)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                selectedSpecialty === spec.slug
                  ? "bg-teal-600 text-white shadow-xs"
                  : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              {lang === "ar" ? spec.nameAr : spec.nameEn}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          {t.common.noResults}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((doctor) => (
            <DoctorCard key={doctor.id} doctor={doctor} />
          ))}
        </div>
      )}
    </div>
  );
}
