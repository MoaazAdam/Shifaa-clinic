"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs space-y-4">
        <h2 className="text-lg font-bold text-slate-900">{t.common.clinicName}</h2>
        <p className="text-sm text-slate-600">Something went wrong loading this page.</p>
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700 cursor-pointer"
          >
            Retry
          </button>
          <Link
            href="/"
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            {t.common.backHome}
          </Link>
        </div>
      </div>
    </div>
  );
}
