import { getServerI18n } from "@/lib/i18n/server";
import { SiteHeader } from "@/components/patient/SiteHeader";
import { SiteFooter } from "@/components/patient/SiteFooter";
import { AppointmentLookupClient } from "@/components/patient/AppointmentLookupClient";

export const dynamic = "force-dynamic";

export default async function AppointmentsLookupPage() {
  const { t } = await getServerI18n();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <SiteHeader />

      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {t.lookup.title}
          </h1>
          <p className="text-sm text-slate-600">{t.lookup.subtitle}</p>
        </div>

        <AppointmentLookupClient />
      </main>

      <SiteFooter />
    </div>
  );
}
