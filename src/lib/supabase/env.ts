/**
 * Public Supabase configuration. Only the URL and the publishable (anon) key
 * are ever used by this application; both are safe to expose to browsers
 * because every table is protected by Row Level Security.
 * The secret / service-role key is NOT used anywhere in the app.
 */
export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local (see .env.example).",
    );
  }
  return { url, key };
}

export const STORAGE_BUCKETS = {
  vehicles: "vehicle-images",
  assets: "site-assets",
} as const;

/** Public URL of an object in a public bucket (no network call). */
export function storagePublicUrl(bucket: string, path: string | null | undefined): string | null {
  if (!path) return null;
  const { url } = getSupabaseEnv();
  const encoded = path.split("/").map(encodeURIComponent).join("/");
  return `${url}/storage/v1/object/public/${bucket}/${encoded}`;
}

/** Vehicle photos live in Storage; a path that starts with "/" is a file shipped in /public. */
export function vehicleImageUrl(path: string): string {
  return path.startsWith("/") ? path : storagePublicUrl(STORAGE_BUCKETS.vehicles, path)!;
}
