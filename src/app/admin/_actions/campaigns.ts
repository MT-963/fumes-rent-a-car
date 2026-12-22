"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { adminOrError, type ActionResult } from "@/lib/admin/auth";
import { campaignInputSchema, type CampaignInput } from "@/lib/marketing/types";

export async function saveCampaign(id: string | null, input: CampaignInput): Promise<ActionResult<{ id: string }>> {
  const { admin, error } = await adminOrError();
  if (!admin) return error;
  if (id !== null && !z.uuid().safeParse(id).success) return { ok: false, error: "invalid" };
  const parsed = campaignInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "validation" };
  const table = admin.supabase.from("marketing_campaigns");
  const { data, error: dbError } = await (id ? table.update(parsed.data).eq("id", id) : table.insert(parsed.data)).select("id").maybeSingle();
  if (dbError || !data) return { ok: false, error: "db" };
  revalidatePath("/admin/marketing");
  return { ok: true, data };
}

export async function deleteCampaign(id: string): Promise<ActionResult> {
  const { admin, error } = await adminOrError();
  if (!admin) return error;
  if (!z.uuid().safeParse(id).success) return { ok: false, error: "invalid" };
  const { error: dbError } = await admin.supabase.from("marketing_campaigns").delete().eq("id", id);
  if (dbError) return { ok: false, error: "db" };
  revalidatePath("/admin/marketing");
  return { ok: true };
}
