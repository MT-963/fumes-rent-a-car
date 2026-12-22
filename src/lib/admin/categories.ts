import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";

export type Category = Database["public"]["Tables"]["vehicle_categories"]["Row"];

/** PostgREST / Postgres codes for "this table does not exist yet". */
export const isMissingTable = (code: string | undefined) => code === "PGRST205" || code === "42P01";

/** Categories from the database, or null while the categories migration is not applied. */
export async function listCategories(supabase: SupabaseClient<Database>): Promise<Category[] | null> {
  const { data, error } = await supabase.from("vehicle_categories").select("*").order("display_order").order("slug");
  if (!error) return data;
  if (isMissingTable(error.code)) return null;
  throw new Error(error.message);
}

export async function categoryOptions(supabase: SupabaseClient<Database>, locale: Locale) {
  const rows = await listCategories(supabase);
  if (!rows) return Object.entries(getDictionary(locale).categories).map(([value, label]) => ({ value, label: String(label) }));
  return rows.map((c) => ({ value: c.slug, label: c[`name_${locale}`] }));
}
