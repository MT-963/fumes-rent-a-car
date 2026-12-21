import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getAdmin } from "@/lib/admin/auth";
import { getAdminDictionary } from "@/lib/i18n/admin";
import { Logo } from "@/components/site/logo";
import { LoginForm } from "@/components/admin/login-form";
import { AdminLocaleSwitcher } from "@/components/admin/locale-switcher";

export const metadata: Metadata = { title: "Login" };

export default async function LoginPage() {
  let signedInAdmin = null;
  try {
    signedInAdmin = await getAdmin();
  } catch {
    // Supabase not configured: the form shows the configuration error.
  }
  if (signedInAdmin) redirect("/admin");
  const { t } = await getAdminDictionary();

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-ink lg:block">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(70%_60%_at_30%_30%,rgba(200,169,107,0.25)_0%,rgba(13,14,17,0)_65%)]" />
        <div className="absolute inset-10 border border-gold/25" />
        <div className="absolute start-16 bottom-16">
          <Logo companyName="FUMES RENT A CAR" />
          <p className="mt-6 max-w-sm text-white/50">{t.brand}</p>
        </div>
      </div>
      <div className="flex flex-col px-6 py-8 md:px-12">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-sm font-medium text-steel hover:text-ink">← {t.login.back}</Link>
          <AdminLocaleSwitcher />
        </div>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <div className="mb-10 lg:hidden">
            <div className="inline-block bg-ink px-4 py-3"><Logo companyName="FUMES RENT A CAR" /></div>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight">{t.login.title}</h1>
          <p className="mt-2 text-sm text-steel">{t.login.subtitle}</p>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
