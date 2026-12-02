import type { Metadata } from "next";
import { Cairo, IBM_Plex_Sans_Arabic, Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { getServerI18n } from "@/lib/i18n/server";
import { LanguageProvider } from "@/components/LanguageProvider";
import { PatientAuthProvider } from "@/components/PatientAuthProvider";
import { DemoDisclaimerBanner } from "@/components/DemoDisclaimerBanner";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-cairo",
});

const ibmArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-arabic",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "مركز شفاء الطبي | Shifaa Medical Center",
  description:
    "Multi-specialty outpatient clinic appointment booking and reception management system — مركز شفاء الطبي لحجز المواعيد وإدارة العيادات",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { lang, dir } = await getServerI18n();

  return (
    <html
      lang={lang}
      dir={dir}
      suppressHydrationWarning
      className={`${cairo.variable} ${ibmArabic.variable} ${jakarta.variable} ${inter.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-slate-50 text-slate-900 antialiased selection:bg-teal-100 selection:text-teal-900"
      >
        <LanguageProvider initialLang={lang}>
          <PatientAuthProvider>
            <DemoDisclaimerBanner />
            {children}
          </PatientAuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
