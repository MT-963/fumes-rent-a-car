import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic, Manrope } from "next/font/google";
import { Toaster } from "sonner";
import "../globals.css";
import { getAdminDictionary } from "@/lib/i18n/admin";
import { localeMeta } from "@/lib/i18n/config";
import { AdminProvider } from "@/components/admin/admin-context";

const manrope = Manrope({ subsets: ["latin", "latin-ext"], variable: "--font-manrope", display: "swap" });
const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-arabic",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "FUMES Admin", template: "%s | FUMES Admin" },
  robots: { index: false, follow: false },
};

export default async function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  const { locale, t } = await getAdminDictionary();
  return (
    <html lang={locale} dir={localeMeta[locale].dir} className={`${manrope.variable} ${plexArabic.variable}`}>
      <body className="min-h-dvh bg-mist text-ink">
        <AdminProvider t={t} locale={locale}>
          {children}
        </AdminProvider>
        <Toaster position="top-center" richColors closeButton dir={localeMeta[locale].dir} />
      </body>
    </html>
  );
}
