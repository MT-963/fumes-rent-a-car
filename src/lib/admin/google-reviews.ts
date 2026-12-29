import "server-only";
import { headers } from "next/headers";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { revalidatePublicSite } from "./revalidate";

type Client = SupabaseClient<Database>;

/** SQL file that adds the automatic Google reviews. */
export const GOOGLE_REVIEWS_SQL = "supabase/update-2026-12-29-google-reviews.sql";
export const GOOGLE_STATE_COOKIE = "google-reviews-state";

/** The connection as the database reports it. The keys themselves cannot be read back. */
export type GoogleReviewsStatus = {
  clientId: string | null; connected: boolean;
  location: string | null; locations: { name: string; title: string }[];
  lastRunAt: string | null; lastOkAt: string | null; error: string | null; waiting: number;
};

/** Null while the update file has not been run. */
export async function getGoogleReviews(db: Client): Promise<GoogleReviewsStatus | null> {
  const { data, error } = await db.rpc("google_reviews_status");
  if (error?.code === "PGRST202") return null;
  if (error) throw new Error(error.message);
  return data as GoogleReviewsStatus;
}

/** The address Google sends the administrator back to. It must be registered in Google Cloud exactly like this. */
export async function googleRedirectUri() {
  const host = (await headers()).get("host") ?? "";
  return `${/^(localhost|127\.0\.0\.1)(:|$)/.test(host) ? "http" : "https"}://${host}/admin/google/callback`;
}

/** Runs an update, and refreshes the public pages only when the score on them changed. */
export async function withScoreRefresh<T>(db: Client, update: () => PromiseLike<T>): Promise<T> {
  const score = async () => {
    const { data } = await db.from("site_settings").select("setting_value").eq("setting_key", "reviews").maybeSingle();
    const v = data?.setting_value as { rating?: number; count?: number } | undefined;
    return `${v?.rating}/${v?.count}`;
  };
  const before = await score();
  const result = await update();
  if ((await score()) !== before) revalidatePublicSite();
  return result;
}
