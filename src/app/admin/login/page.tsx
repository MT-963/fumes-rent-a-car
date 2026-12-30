import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getAdmin } from "@/lib/admin/auth";
import { getAdminDictionary } from "@/lib/i18n/admin";
import { Logo } from "@/components/site/logo";
import { AdminLogo } from "@/components/admin/admin-logo";
import { LoginForm } from "@/components/admin/login-form";
import { AdminLocaleSwitcher } from "@/components/admin/locale-switcher";
import { AdminThemeSwitcher } from "@/components/admin/theme-switcher";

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
      <div className="on-dark relative hidden overflow-hidden bg-mist lg:block">
        <Image src="/content/uzungol-village-lake.webp" alt="" fill sizes="50vw" priority className="object-cover" />
        <div className="absolute inset-0 bg-linear-to-t from-ink/60 via-transparent to-transparent" />
        <div className="absolute start-16 bottom-16">
          <Logo variant="white" size="large" priority />
          <p className="mt-5 text-ivory">{t.brand}</p>
        </div>
      </div>
      <div className="flex flex-col bg-white px-6 py-8 md:px-12">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-sm font-medium text-muted hover:text-coal"><ArrowLeft className="flip-rtl size-4" /> {t.login.back}</Link>
          <div className="flex items-center gap-3"><AdminThemeSwitcher /><AdminLocaleSwitcher /></div>
        </div>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <div className="mb-10 lg:hidden">
            <AdminLogo size="large" />
          </div>
          <h1 className="text-3xl font-semibold">{t.login.title}</h1>
          <p className="mt-2 text-sm text-muted">{t.login.subtitle}</p>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
