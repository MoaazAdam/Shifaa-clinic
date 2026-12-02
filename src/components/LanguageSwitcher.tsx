"use client";

import { Globe } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { lang, toggleLang } = useLanguage();

  return (
    <button
      type="button"
      onClick={toggleLang}
      aria-label={lang === "ar" ? "Switch to English" : "التبديل إلى العربية"}
      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800 cursor-pointer"
    >
      <Globe className="h-3.5 w-3.5 text-teal-600" />
      <span>{compact ? (lang === "ar" ? "EN" : "عربي") : lang === "ar" ? "English" : "العربية"}</span>
    </button>
  );
}
