"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ADMIN_LOCALE_COOKIE } from "@/lib/i18n/admin";
import { ADMIN_THEME_COOKIE, type AdminTheme } from "@/lib/admin/theme";
import { isLocale } from "@/lib/i18n/config";

export type LoginState = { error?: "invalid" | "notAdmin" | "notConfigured" | "rateLimited"; email?: string };

const credentials = z.object({
  email: z.email().max(254),
  password: z.string().min(1).max(200),
});

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = credentials.safeParse({ email: formData.get("email"), password: formData.get("password") });
  const email = String(formData.get("email") ?? "").slice(0, 254);
  if (!parsed.success) return { error: "invalid", email };

  let supabase;
  try {
    supabase = await createSupabaseServerClient();
  } catch {
    return { error: "notConfigured", email };
  }

  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error || !data.user) {
    return { error: error?.status === 429 ? "rateLimited" : "invalid", email };
  }

  const { data: row } = await supabase.from("admin_users").select("user_id").eq("user_id", data.user.id).maybeSingle();
  if (!row) {
    await supabase.auth.signOut();
    return { error: "notAdmin", email };
  }
  redirect("/admin");
}

export async function logout() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

async function remember(name: string, value: string) {
  (await cookies()).set(name, value, {
    path: "/admin",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function setAdminLocale(locale: string) {
  if (isLocale(locale)) await remember(ADMIN_LOCALE_COOKIE, locale);
}

export async function setAdminTheme(theme: AdminTheme) {
  await remember(ADMIN_THEME_COOKIE, theme === "dark" ? "dark" : "light");
}
