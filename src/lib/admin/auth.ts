import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Server-side admin check. Verifies the session with Supabase Auth
 * (getUser hits the Auth server, so a forged cookie is rejected) and then
 * confirms the user is listed in public.admin_users.
 */
export const getAdmin = cache(async () => {
  const supabase = await createSupabaseServerClient();
  const { data: userData, error } = await supabase.auth.getUser();
  if (error || !userData.user) return null;

  const { data: row } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", userData.user.id)
    .maybeSingle();
  if (!row) return null;

  return { user: userData.user, supabase };
});

/** For admin pages/layouts: redirects to the login page when not an admin. */
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

export type ActionResult<T = undefined> =
  | { ok: true; data?: T; message?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };

/** For server actions: never trust the client, re-check on every call. */
export async function adminOrError() {
  const admin = await getAdmin();
  if (!admin) return { admin: null, error: { ok: false as const, error: "unauthorized" } };
  return { admin, error: null };
}
