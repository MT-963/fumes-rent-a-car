"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { adminOrError, type ActionResult } from "@/lib/admin/auth";
import { revalidatePublicSite } from "@/lib/admin/revalidate";
import { pageSchemas, settingSchemas, type PageKey, type SettingKey } from "@/content/types";
import type { Json } from "@/lib/supabase/database.types";

const localeSchema = z.enum(["tr", "ar", "en"]);

export async function savePageContent(pageKey: PageKey, locale: string, content: unknown): Promise<ActionResult> {
  const { admin, error } = await adminOrError();
  if (!admin) return error;
  if (!(pageKey in pageSchemas) || !localeSchema.safeParse(locale).success) return { ok: false, error: "invalid" };

  const parsed = pageSchemas[pageKey].safeParse(content);
  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) (fieldErrors[issue.path.join(".")] ??= []).push(issue.message);
    return { ok: false, error: "validation", fieldErrors };
  }
  const { error: dbError } = await admin.supabase
    .from("page_translations")
    .upsert({ page_key: pageKey, locale, content: parsed.data as NonNullable<Json> }, { onConflict: "page_key,locale" });
  if (dbError) return { ok: false, error: "db" };
  revalidatePublicSite();
  revalidatePath("/admin/content");
  return { ok: true };
}

export async function saveSetting(key: SettingKey, value: unknown): Promise<ActionResult> {
  const { admin, error } = await adminOrError();
  if (!admin) return error;
  if (!(key in settingSchemas)) return { ok: false, error: "invalid" };

  const parsed = settingSchemas[key].safeParse(value);
  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) (fieldErrors[issue.path.join(".")] ??= []).push(issue.message);
    return { ok: false, error: "validation", fieldErrors };
  }
  const { error: dbError } = await admin.supabase
    .from("site_settings")
    .upsert({ setting_key: key, setting_value: parsed.data as NonNullable<Json>, is_public: true }, { onConflict: "setting_key" });
  if (dbError) return { ok: false, error: "db" };
  revalidatePublicSite();
  revalidatePath("/admin", "layout");
  return { ok: true };
}

/** Removes an old branding asset from storage (logo/hero/og) after replacement. */
export async function deleteSiteAsset(path: string): Promise<ActionResult> {
  const { admin, error } = await adminOrError();
  if (!admin) return error;
  if (!/^branding\/[a-z]+-[a-z0-9-]{36}\.(webp|png|jpg|jpeg|avif)$/.test(path)) return { ok: false, error: "invalid" };
  const { error: storageError } = await admin.supabase.storage.from("site-assets").remove([path]);
  if (storageError) return { ok: false, error: "storage" };
  return { ok: true };
}
