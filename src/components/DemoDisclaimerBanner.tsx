"use client";

import { Info } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

export function DemoDisclaimerBanner() {
  const { lang } = useLanguage();

  return (
    <div className="no-print border-b border-amber-200 bg-amber-50 text-amber-950 text-xs">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-2 text-center font-medium sm:px-6">
        <Info className="h-3.5 w-3.5 shrink-0 text-amber-700" />
        <span>
          {lang === "ar"
            ? "مشروع عرض تجريبي: جميع الأسماء، المواقع، بيانات التواصل، وتواريخ المواعيد المعروضة هنا افتراضية وليست حقيقية."
            : "Demo Project: All names, locations, contact details, and appointment dates shown here are fictional placeholders."}
        </span>
      </div>
    </div>
  );
}
