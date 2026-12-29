"use server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { adminOrError, type ActionResult } from "@/lib/admin/auth";
import { getGoogleReviews, googleRedirectUri, GOOGLE_STATE_COOKIE, withScoreRefresh } from "@/lib/admin/google-reviews";

const failed = (code?: string) => ({ ok: false as const, error: code === "23514" ? "validation" : code === "42501" ? "unauthorized" : "db" });

export async function saveGoogleKeys(clientId: string, clientSecret: string): Promise<ActionResult> {
  const { admin, error } = await adminOrError();
  if (!admin) return error;
  const { error: e } = await admin.supabase.rpc("google_reviews_configure", { p_client_id: String(clientId).trim(), p_client_secret: String(clientSecret).trim() });
  if (e) return failed(e.code);
  revalidatePath("/admin/reviews");
  return { ok: true };
}

/** Returns Google's own sign-in page. The answer comes back to /admin/google/callback. */
export async function startGoogleSignIn(): Promise<ActionResult<{ url: string }>> {
  const { admin, error } = await adminOrError();
  if (!admin) return error;
  const clientId = (await getGoogleReviews(admin.supabase))?.clientId;
  if (!clientId) return { ok: false, error: "invalid" };
  const state = crypto.randomUUID();
  const redirectUri = await googleRedirectUri();
  (await cookies()).set(GOOGLE_STATE_COOKIE, state, { httpOnly: true, sameSite: "lax", secure: redirectUri.startsWith("https:"), path: "/admin/google", maxAge: 600 });
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: clientId, redirect_uri: redirectUri, response_type: "code", state,
    scope: "https://www.googleapis.com/auth/business.manage", access_type: "offline", prompt: "consent select_account",
  }).toString();
  return { ok: true, data: { url: url.toString() } };
}

export async function syncGoogleReviews(): Promise<ActionResult> {
  const { admin, error } = await adminOrError();
  if (!admin) return error;
  const { error: e } = await withScoreRefresh(admin.supabase, () => admin.supabase.rpc("google_reviews_sync"));
  if (e) return failed(e.code);
  revalidatePath("/admin/reviews");
  return { ok: true };
}

export async function chooseGoogleLocation(name: string): Promise<ActionResult> {
  const { admin, error } = await adminOrError();
  if (!admin) return error;
  const { error: e } = await withScoreRefresh(admin.supabase, () => admin.supabase.rpc("google_reviews_choose", { p_location: String(name) }));
  if (e) return failed(e.code);
  revalidatePath("/admin/reviews");
  return { ok: true };
}

export async function disconnectGoogle(): Promise<ActionResult> {
  const { admin, error } = await adminOrError();
  if (!admin) return error;
  const { error: e } = await admin.supabase.rpc("google_reviews_disconnect");
  if (e) return failed(e.code);
  revalidatePath("/admin/reviews");
  return { ok: true };
}
