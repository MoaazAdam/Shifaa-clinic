"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarClock,
  ExternalLink,
  Layers,
  LayoutDashboard,
  LogOut,
  Stethoscope,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

interface AdminUserInfo {
  id: string;
  email: string;
  nameAr: string;
  nameEn: string;
  role: "ADMIN" | "RECEPTIONIST";
}

export function AdminShell({
  user,
  children,
}: {
  user: AdminUserInfo;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { lang, t } = useLanguage();

  const navLinks = [
    { href: "/admin", label: t.admin.navOverview, icon: LayoutDashboard },
    { href: "/admin/appointments", label: t.admin.navAppointments, icon: CalendarClock },
    { href: "/admin/doctors", label: t.admin.navDoctors, icon: Stethoscope },
    { href: "/admin/specialties", label: t.admin.navSpecialties, icon: Layers },
  ];

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-e border-slate-200 bg-white">
        <div className="flex items-center justify-between lg:justify-start gap-3 border-b border-slate-100 px-5 py-4">
          <Link href="/admin" className="flex items-center gap-2.5 min-w-0">
            <img src="/logo.svg" alt={t.common.clinicName} className="h-9 w-9 rounded-xl shrink-0" />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900">{t.common.clinicName}</p>
              <p className="truncate text-[11px] font-medium text-teal-700">{user.role}</p>
            </div>
          </Link>
          <div className="lg:hidden">
            <LanguageSwitcher compact />
          </div>
        </div>

        <nav className="flex lg:flex-col gap-1 overflow-x-auto p-3">
          {navLinks.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap transition ${
                  active
                    ? "bg-teal-600 text-white shadow-xs"
                    : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:block border-t border-slate-100 p-4 mt-auto space-y-2">
          <Link
            href="/"
            className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <span>{t.admin.viewPatientSite}</span>
            <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white/95 backdrop-blur-md px-5 py-3.5">
          <div>
            <h1 className="text-base font-bold text-slate-900">{t.admin.portalTitle}</h1>
            <p className="text-xs text-slate-500">
              {lang === "ar" ? user.nameAr : user.nameEn}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden lg:block">
              <LanguageSwitcher />
            </div>
            <Link
              href="/"
              className="lg:hidden rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700"
            >
              {t.admin.viewPatientSite}
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{t.admin.logout}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
