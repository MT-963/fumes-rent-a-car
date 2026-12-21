import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { getSupabaseEnv } from "./env";

/**
 * Cookie-less client for PUBLIC reads in Server Components.
 * Runs as the `anon` role, so RLS only exposes published content.
 * Pages using it are statically generated (force-static + ISR) and are
 * regenerated whenever an admin changes content.
 */
export function createPublicClient() {
  const { url, key } = getSupabaseEnv();
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: {
      // Never store Supabase responses in Next's data cache: freshness is
      // controlled by page-level ISR, which admin mutations purge on demand
      // (see lib/admin/revalidate.ts). One cache layer = no stale data.
      fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
    },
  });
}
