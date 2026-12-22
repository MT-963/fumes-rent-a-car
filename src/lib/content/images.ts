import { STORAGE_BUCKETS, storagePublicUrl } from "@/lib/supabase/env";

/**
 * URL of a content image. Uploaded images are paths in the site-assets
 * bucket; a path that starts with "/" is a file shipped in /public.
 */
export function contentImageUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  return path.startsWith("/") ? path : storagePublicUrl(STORAGE_BUCKETS.assets, path);
}
