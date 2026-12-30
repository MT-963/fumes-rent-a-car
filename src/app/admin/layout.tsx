import type { Metadata } from "next";
import { fontVariables } from "@/lib/fonts";
import { Toaster } from "sonner";
import "../globals.css";
import { getAdminDictionary } from "@/lib/i18n/admin";
import { getAdminTheme } from "@/lib/admin/theme";
import { localeMeta } from "@/lib/i18n/config";
import { AdminProvider } from "@/components/admin/admin-context";

export const metadata: Metadata = {
  title: { default: "FUMES Admin", template: "%s | FUMES Admin" },
  robots: { index: false, follow: false },
};

export default async function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  const { locale, t } = await getAdminDictionary();
  const theme = await getAdminTheme();
  return (
    <html data-scroll-behavior="smooth" lang={locale} dir={localeMeta[locale].dir} className={`${fontVariables} site admin${theme === "dark" ? " dark" : ""}`}>
      <body className="min-h-dvh">
        <AdminProvider t={t} locale={locale} theme={theme}>
          {children}
        </AdminProvider>
        <Toaster theme={theme} position="top-center" richColors closeButton dir={localeMeta[locale].dir} />
      </body>
    </html>
  );
}
