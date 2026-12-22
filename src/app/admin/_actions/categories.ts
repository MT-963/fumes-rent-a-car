"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { adminOrError, type ActionResult } from "@/lib/admin/auth";
import { revalidatePublicSite } from "@/lib/admin/revalidate";
import { slugify } from "@/lib/utils";

const name = z.string().trim().min(1).max(60);
const categorySchema = z.object({
  name_tr: name,
  name_ar: name,
  name_en: name,
  display_order: z.number().int().min(-1000).max(1000),
});
const slugSchema = z.string().regex(/^[a-z0-9]+(_[a-z0-9]+)*$/).max(60);

const done = () => {
  revalidatePublicSite();
  revalidatePath("/admin", "layout");
  return { ok: true as const };
};

export async function saveCategory(slug: string | null, input: z.infer<typeof categorySchema>): Promise<ActionResult> {
  const { admin, error } = await adminOrError();
  if (!admin) return error;
  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "validation" };

  if (slug !== null) {
    if (!slugSchema.safeParse(slug).success) return { ok: false, error: "invalid" };
    const { data, error: dbError } = await admin.supabase.from("vehicle_categories").update(parsed.data).eq("slug", slug).select("slug");
    return dbError || !data?.length ? { ok: false, error: "db" } : done();
  }
  const newSlug = slugify(parsed.data.name_en).replace(/-/g, "_").slice(0, 60);
  if (!slugSchema.safeParse(newSlug).success) return { ok: false, error: "validation" };
  const { error: dbError } = await admin.supabase.from("vehicle_categories").insert({ slug: newSlug, ...parsed.data });
  if (dbError) return { ok: false, error: dbError.code === "23505" ? "categoryExists" : "db" };
  return done();
}

export async function deleteCategory(slug: string): Promise<ActionResult> {
  const { admin, error } = await adminOrError();
  if (!admin) return error;
  if (!slugSchema.safeParse(slug).success) return { ok: false, error: "invalid" };
  const { error: dbError } = await admin.supabase.from("vehicle_categories").delete().eq("slug", slug);
  if (dbError) return { ok: false, error: dbError.code === "23503" ? "categoryInUse" : "db" };
  return done();
}
