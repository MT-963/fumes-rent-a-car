import "server-only";
import { requireAdmin } from "./auth";
import { STORAGE_BUCKETS, storagePublicUrl } from "@/lib/supabase/env";

export async function getDashboardData() {
  const { supabase } = await requireAdmin();
  const count = async (filter?: { column: "is_active" | "is_featured"; value: boolean }) => {
    let q = supabase.from("vehicles").select("id", { count: "exact", head: true });
    if (filter) q = q.eq(filter.column, filter.value);
    const { count: c, error } = await q;
    if (error) throw new Error(error.message);
    return c ?? 0;
  };
  const [total, active, hidden, featured, recentRes, allRes, legalRes] = await Promise.all([
    count(),
    count({ column: "is_active", value: true }),
    count({ column: "is_active", value: false }),
    count({ column: "is_featured", value: true }),
    supabase
      .from("vehicles")
      .select("id, brand, model, slug, is_active, is_featured, created_at, vehicle_images(storage_path, is_primary)")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase.from("vehicles").select("id, model_year, transmission, fuel_type, vehicle_images(id)"),
    supabase.from("page_translations").select("content").in("page_key", ["privacy", "terms"]),
  ]);
  const recent = (recentRes.data ?? []).map((v) => {
    const img = v.vehicle_images.find((i) => i.is_primary) ?? v.vehicle_images[0];
    return { ...v, thumb: img ? storagePublicUrl(STORAGE_BUCKETS.vehicles, img.storage_path) : null };
  });
  const all = allRes.data ?? [];
  return {
    total,
    active,
    hidden,
    featured,
    recent,
    withoutPhotos: all.filter((v) => v.vehicle_images.length === 0).length,
    missingSpecs: all.filter((v) => v.model_year == null || v.transmission == null || v.fuel_type == null).length,
    legalDraft: (legalRes.data ?? []).some((r) => (r.content as { needsReview?: boolean })?.needsReview),
  };
}
