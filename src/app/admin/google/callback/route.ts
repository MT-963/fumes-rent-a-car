import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin/auth";
import { googleRedirectUri, GOOGLE_STATE_COOKIE, withScoreRefresh } from "@/lib/admin/google-reviews";

/** Google sends the administrator back here after signing in, with a one-time code. */
export async function GET(request: NextRequest) {
  const { supabase } = await requireAdmin();
  const jar = await cookies();
  const expected = jar.get(GOOGLE_STATE_COOKIE)?.value;
  jar.delete({ name: GOOGLE_STATE_COOKIE, path: "/admin/google" });
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  // The state proves that this browser started the sign-in.
  if (!code || !expected || searchParams.get("state") !== expected) redirect("/admin/reviews?google=cancelled");

  const redirectUri = await googleRedirectUri();
  const { error } = await withScoreRefresh(supabase, () => supabase.rpc("google_reviews_connect", { p_code: code, p_redirect_uri: redirectUri }));
  redirect(error ? "/admin/reviews?google=failed" : "/admin/reviews");
}
