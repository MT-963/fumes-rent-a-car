"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { adminOrError, type ActionResult } from "@/lib/admin/auth";
import { revalidatePublicSite } from "@/lib/admin/revalidate";
import { STORAGE_BUCKETS } from "@/lib/supabase/env";

const uuid = z.uuid();
const uploaded = z.object({
  path: z.string().max(400),
  width: z.number().int().positive().max(20000).nullable(),
  height: z.number().int().positive().max(20000).nullable(),
});

/**
 * Registers files the admin uploaded directly to Storage (RLS-protected).
 * Paths must live under vehicles/<vehicleId>/ and the object must exist.
 */
export async function registerVehicleImages(
  vehicleId: string,
  files: { path: string; width: number | null; height: number | null }[],
): Promise<ActionResult> {
  const { admin, error } = await adminOrError();
  if (!admin) return error;
  if (!uuid.safeParse(vehicleId).success) return { ok: false, error: "invalid" };
  const parsed = z.array(uploaded).min(1).max(30).safeParse(files);
  if (!parsed.success) return { ok: false, error: "invalid" };

  const pattern = new RegExp(`^vehicles/${vehicleId}/[a-z0-9-]{36}\\.(webp|jpg|jpeg|png|avif)$`);
  if (!parsed.data.every((f) => pattern.test(f.path))) return { ok: false, error: "invalid" };

  // Verify each object really exists in the bucket.
  const { data: listed } = await admin.supabase.storage
    .from(STORAGE_BUCKETS.vehicles)
    .list(`vehicles/${vehicleId}`, { limit: 1000 });
  const existing = new Set((listed ?? []).map((o) => `vehicles/${vehicleId}/${o.name}`));
  if (!parsed.data.every((f) => existing.has(f.path))) return { ok: false, error: "missing" };

  const { data: current } = await admin.supabase
    .from("vehicle_images")
    .select("display_order, is_primary")
    .eq("vehicle_id", vehicleId);
  const hasPrimary = (current ?? []).some((c) => c.is_primary);
  const start = (current ?? []).reduce((m, c) => Math.max(m, c.display_order), 0) + 1;

  const rows = parsed.data.map((f, i) => ({
    vehicle_id: vehicleId,
    storage_path: f.path,
    width: f.width,
    height: f.height,
    is_primary: !hasPrimary && i === 0,
    display_order: start + i,
  }));
  const { error: dbError } = await admin.supabase.from("vehicle_images").insert(rows);
  if (dbError) {
    console.error("registerVehicleImages", dbError);
    return { ok: false, error: "db" };
  }
  revalidatePublicSite();
  revalidatePath(`/admin/vehicles/${vehicleId}`);
  return { ok: true };
}

export async function deleteVehicleImage(imageId: string): Promise<ActionResult> {
  const { admin, error } = await adminOrError();
  if (!admin) return error;
  if (!uuid.safeParse(imageId).success) return { ok: false, error: "invalid" };

  const { data: image } = await admin.supabase
    .from("vehicle_images")
    .select("id, vehicle_id, storage_path, is_primary")
    .eq("id", imageId)
    .maybeSingle();
  if (!image) return { ok: false, error: "notFound" };

  // A path that starts with "/" is a file shipped with the site, not an upload.
  if (!image.storage_path.startsWith("/")) {
    const { error: storageError } = await admin.supabase.storage.from(STORAGE_BUCKETS.vehicles).remove([image.storage_path]);
    if (storageError) return { ok: false, error: "storage" };
  }
  const { error: dbError } = await admin.supabase.from("vehicle_images").delete().eq("id", imageId);
  if (dbError) return { ok: false, error: "db" };

  if (image.is_primary) {
    const { data: next } = await admin.supabase
      .from("vehicle_images")
      .select("id")
      .eq("vehicle_id", image.vehicle_id)
      .order("display_order")
      .limit(1)
      .maybeSingle();
    if (next) await admin.supabase.rpc("set_primary_vehicle_image", { p_image_id: next.id });
  }
  revalidatePublicSite();
  revalidatePath(`/admin/vehicles/${image.vehicle_id}`);
  return { ok: true };
}

export async function setPrimaryImage(imageId: string): Promise<ActionResult> {
  const { admin, error } = await adminOrError();
  if (!admin) return error;
  if (!uuid.safeParse(imageId).success) return { ok: false, error: "invalid" };
  const { error: rpcError } = await admin.supabase.rpc("set_primary_vehicle_image", { p_image_id: imageId });
  if (rpcError) return { ok: false, error: "db" };
  revalidatePublicSite();
  return { ok: true };
}

export async function reorderImages(vehicleId: string, ids: string[]): Promise<ActionResult> {
  const { admin, error } = await adminOrError();
  if (!admin) return error;
  if (!uuid.safeParse(vehicleId).success || !z.array(uuid).max(100).safeParse(ids).success) {
    return { ok: false, error: "invalid" };
  }
  const { data: owned } = await admin.supabase.from("vehicle_images").select("id").eq("vehicle_id", vehicleId);
  const ownedIds = new Set((owned ?? []).map((o) => o.id));
  if (ids.length !== ownedIds.size || !ids.every((id) => ownedIds.has(id))) return { ok: false, error: "invalid" };
  const { error: rpcError } = await admin.supabase.rpc("reorder_items", { p_table: "vehicle_images", p_ids: ids });
  if (rpcError) return { ok: false, error: "db" };
  revalidatePublicSite();
  return { ok: true };
}
