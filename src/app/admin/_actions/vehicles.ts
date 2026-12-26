"use server";
import { z } from "zod";
import { adminOrError, type ActionResult } from "@/lib/admin/auth";
import { vehicleInputSchema, type VehicleInput } from "@/lib/admin/schemas";
import { revalidatePublicSite } from "@/lib/admin/revalidate";
import { STORAGE_BUCKETS } from "@/lib/supabase/env";
import { revalidatePath } from "next/cache";

const uuid = z.uuid();

function zodFieldErrors(error: z.ZodError) {
  const out: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    (out[key] ??= []).push(issue.message);
  }
  return out;
}

export async function saveVehicle(id: string | null, input: VehicleInput): Promise<ActionResult<{ id: string }>> {
  const { admin, error } = await adminOrError();
  if (!admin) return error;
  if (id !== null && !uuid.safeParse(id).success) return { ok: false, error: "invalid" };

  const parsed = vehicleInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "validation", fieldErrors: zodFieldErrors(parsed.error) };

  const { translations, ...vehicle } = parsed.data;
  const { data, error: dbError } = await admin.supabase.rpc("save_vehicle", {
    p_id: id as string,
    p_vehicle: vehicle,
    p_translations: translations,
  });
  if (dbError) {
    if (dbError.code === "23505") return { ok: false, error: "slugTaken", fieldErrors: { slug: ["taken"] } };
    console.error("saveVehicle", dbError);
    return { ok: false, error: "db" };
  }
  revalidatePublicSite();
  revalidatePath("/admin", "layout");
  return { ok: true, data: { id: data as string } };
}

export async function deleteVehicle(id: string): Promise<ActionResult> {
  const { admin, error } = await adminOrError();
  if (!admin) return error;
  if (!uuid.safeParse(id).success) return { ok: false, error: "invalid" };

  const { data: images } = await admin.supabase.from("vehicle_images").select("storage_path").eq("vehicle_id", id);
  const paths = (images ?? []).map((i) => i.storage_path).filter((p) => !p.startsWith("/"));
  if (paths.length) {
    const { error: storageError } = await admin.supabase.storage.from(STORAGE_BUCKETS.vehicles).remove(paths);
    if (storageError) console.error("deleteVehicle storage", storageError);
  }
  const { error: dbError } = await admin.supabase.from("vehicles").delete().eq("id", id);
  if (dbError) return { ok: false, error: "db" };
  revalidatePublicSite();
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function setVehicleFlag(id: string, flag: "is_active" | "is_featured", value: boolean): Promise<ActionResult> {
  const { admin, error } = await adminOrError();
  if (!admin) return error;
  if (!uuid.safeParse(id).success || !["is_active", "is_featured"].includes(flag)) return { ok: false, error: "invalid" };
  const { error: dbError } = await admin.supabase.from("vehicles").update(flag === "is_active" ? { is_active: Boolean(value) } : { is_featured: Boolean(value) }).eq("id", id);
  if (dbError) return { ok: false, error: "db" };
  revalidatePublicSite();
  revalidatePath("/admin", "layout");
  return { ok: true };
}

/** Moves a vehicle one position up/down and renumbers the whole list. */
export async function moveVehicle(id: string, direction: "up" | "down"): Promise<ActionResult> {
  const { admin, error } = await adminOrError();
  if (!admin) return error;
  if (!uuid.safeParse(id).success) return { ok: false, error: "invalid" };
  const { data: rows, error: listError } = await admin.supabase
    .from("vehicles")
    .select("id")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (listError || !rows) return { ok: false, error: "db" };
  const ids = rows.map((r) => r.id);
  const i = ids.indexOf(id);
  const j = direction === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= ids.length) return { ok: true };
  [ids[i], ids[j]] = [ids[j], ids[i]];
  const { error: rpcError } = await admin.supabase.rpc("reorder_items", { p_table: "vehicles", p_ids: ids });
  if (rpcError) return { ok: false, error: "db" };
  revalidatePublicSite();
  revalidatePath("/admin", "layout");
  return { ok: true };
}
