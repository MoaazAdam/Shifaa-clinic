import Link from "next/link";
import { getServerI18n } from "@/lib/i18n/server";

export default async function NotFound() {
  const { t } = await getServerI18n();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xs space-y-4">
        <p className="text-5xl font-extrabold text-teal-600">404</p>
        <h1 className="text-xl font-bold text-slate-900">{t.common.clinicName}</h1>
        <p className="text-sm text-slate-600">{t.common.noResults}</p>
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
        >
          {t.common.backHome}
        </Link>
      </div>
    </div>
  );
}
