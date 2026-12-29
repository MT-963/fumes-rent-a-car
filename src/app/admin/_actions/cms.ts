"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { adminOrError, type ActionResult } from "@/lib/admin/auth";
import { completeLocales, table } from "@/lib/admin/content-queries";
import { revalidatePublicSite } from "@/lib/admin/revalidate";
import { getCollection, REVIEW_STATUSES, SOURCE_STATUSES, type CollectionDef, type ContentPayload, type FieldDef } from "@/lib/content/collections";
import { readingMinutes, sanitizeBody } from "@/lib/content/html";
import { locales } from "@/lib/i18n/config";
import type { Json } from "@/lib/supabase/database.types";
import { slugify } from "@/lib/utils";

const uuid = z.uuid();
const emptyToNull = (v: unknown) => (v === "" || v === undefined ? null : v);
const nullable = <T extends z.ZodType>(schema: T, required?: boolean) => z.preprocess(emptyToNull, required ? schema : schema.nullable());
const slugRule = z.string().trim().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);

function fieldSchema(f: FieldDef): z.ZodType {
  switch (f.type) {
    case "slug":
      return nullable(slugRule.max(f.max ?? 120), f.required);
    case "number": {
      let n = z.number().min(f.min ?? -1e9).max(f.max ?? 1e9);
      if (f.integer) n = n.int();
      return nullable(n, f.required);
    }
    case "date":
      return nullable(z.iso.date(), f.required);
    case "datetime":
      return nullable(z.iso.datetime({ offset: true }), f.required);
    case "url":
      return nullable(z.url({ protocol: /^https$/ }).max(f.max ?? 500), f.required);
    case "select":
      return nullable(z.enum(f.options as [string, ...string[]]), f.required);
    case "category":
    case "destination":
    case "post":
      return nullable(uuid, f.required);
    case "image":
      return nullable(z.string().max(400).regex(/^(\/content\/|content\/|branding\/)[\w./-]+$/), f.required);
    case "vehicleCategories":
      return z.array(z.string().regex(/^[a-z0-9_]+$/)).max(12);
    case "faqs":
      return z.array(z.object({ q: z.string().trim().max(300), a: z.string().trim().max(3000) })).max(20).transform((l) => l.filter((x) => x.q && x.a));
    case "richtext":
      return z.string().max(f.max ?? 200000).transform(sanitizeBody);
    default:
      return f.required ? z.string().trim().min(1).max(f.max ?? 300) : z.string().trim().max(f.max ?? 300);
  }
}
const shape = (fields: FieldDef[]) => Object.fromEntries(fields.map((f) => [f.name, fieldSchema(f)]));

const sourceSchema = z.object({
  title: z.string().trim().min(1).max(300),
  url: z.url({ protocol: /^https?$/ }).max(1000),
  publisher: z.string().trim().max(200),
  language: z.string().trim().max(20),
  claim: z.string().trim().max(1000),
  published_on: z.string().trim().max(40),
  verified_on: nullable(z.iso.date()),
  status: z.enum(SOURCE_STATUSES),
  notes: z.string().trim().max(2000),
  is_public: z.boolean(),
});

const payloadSchema = (def: CollectionDef) =>
  z.object({
    item: z.object({
      ...shape(def.item),
      ...(def.review ? { review_status: z.enum(REVIEW_STATUSES) } : {}),
      ...(def.featured ? { is_featured: z.boolean() } : {}),
    }),
    translations: z.object(def.trTable ? Object.fromEntries(locales.map((l) => [l, z.object(shape(def.tr))])) : {}),
    links: z.object(Object.fromEntries(def.links.map((l) => [l.table, z.array(uuid).max(50)]))),
    sources: z.array(sourceSchema).max(60),
  });

type Values = Record<string, unknown>;
const dbError = (code?: string) => ({ ok: false as const, error: code === "23505" ? "taken" : code === "42501" ? "unauthorized" : code === "23514" ? "validation" : "db" });

function done(key: string) {
  revalidatePublicSite();
  revalidatePath(`/admin/${key}`, "layout");
}

/** `publish`: true/false changes the publication, undefined leaves it as it is. */
export async function saveContent(
  key: string, id: string | null, input: ContentPayload, publish?: { value: boolean; at: string | null },
): Promise<ActionResult<{ id: string }>> {
  const { admin, error } = await adminOrError();
  if (!admin) return error;
  const def = getCollection(key);
  if (!def || (id !== null && !uuid.safeParse(id).success)) return { ok: false, error: "invalid" };

  const draft = structuredClone(input) as ContentPayload;
  if (def.item.some((f) => f.name === "slug") && !draft.item?.slug) {
    const from = def.trTable ? (draft.translations?.tr?.[def.title] || draft.translations?.en?.[def.title]) : draft.item.name_en;
    draft.item.slug = slugify(String(from ?? "")).slice(0, 80).replace(/-+$/, "");
  }
  const parsed = payloadSchema(def).safeParse(draft);
  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) (fieldErrors[issue.path.join(".")] ??= []).push(issue.message);
    return { ok: false, error: "validation", fieldErrors };
  }
  const item = parsed.data.item as Values;
  const translations = Object.entries(parsed.data.translations as Record<string, Values>).map(([locale, t]): Values => ({
    ...t, locale, ...(typeof t.body === "string" ? { reading_minutes: readingMinutes(t.body) } : {}),
  }));

  if (publish && def.publish) {
    if (publish.value && def.trTable && !completeLocales(def, translations).length) return { ok: false, error: "incomplete" };
    item.is_published = publish.value;
    if (def.scheduled) {
      const at = publish.at && z.iso.datetime({ offset: true }).safeParse(publish.at).success ? publish.at : null;
      if (at) item.published_at = at;
      else if (publish.value) item.published_at = new Date().toISOString();
    }
  }
  if (id === null && def.ordered) {
    const { data: last } = await table(admin.supabase, def.table).select("display_order").order("display_order", { ascending: false }).limit(1);
    item.display_order = (last?.[0]?.display_order ?? 0) + 1;
  }

  const { data: savedId, error: rpcError } = await admin.supabase.rpc("save_content", {
    p_collection: def.table,
    p_id: id as string,
    p_item: item as Json,
    p_translations: translations as Json,
    p_links: { ...parsed.data.links, ...(def.sources ? { sources: parsed.data.sources } : {}) } as Json,
  });
  if (rpcError) return dbError(rpcError.code);
  done(key);
  return { ok: true, data: { id: savedId } };
}

export async function setContentFlag(key: string, id: string, field: "is_published" | "is_featured", value: boolean): Promise<ActionResult> {
  const { admin, error } = await adminOrError();
  if (!admin) return error;
  const def = getCollection(key);
  const allowed = def && ((field === "is_published" && def.publish) || (field === "is_featured" && def.featured));
  if (!allowed || !uuid.safeParse(id).success || typeof value !== "boolean") return { ok: false, error: "invalid" };

  const patch: Values = { [field]: value };
  if (field === "is_published" && value) {
    if (def.trTable) {
      const { data } = await table(admin.supabase, def.trTable).select("*").eq("item_id" as "id", id);
      if (!completeLocales(def, (data ?? []) as Values[]).length) return { ok: false, error: "incomplete" };
    }
    if (def.scheduled) {
      const { data } = await admin.supabase.from("blog_posts").select("published_at").eq("id", id).maybeSingle();
      if (!data?.published_at) patch.published_at = new Date().toISOString();
    }
  }
  const { data, error: e } = await table(admin.supabase, def.table).update(patch as never).eq("id", id).select("id");
  if (e || !data?.length) return dbError(e?.code);
  done(key);
  return { ok: true };
}

/** Publishes many items without translations (customer reviews) and refreshes the website once. */
export async function publishAll(key: string, ids: string[]): Promise<ActionResult> {
  const { admin, error } = await adminOrError();
  if (!admin) return error;
  const def = getCollection(key);
  if (!def?.publish || def.trTable || !z.array(uuid).min(1).max(5000).safeParse(ids).success) return { ok: false, error: "invalid" };
  for (let i = 0; i < ids.length; i += 100) {
    const { error: e } = await table(admin.supabase, def.table).update({ is_published: true } as never).in("id", ids.slice(i, i + 100));
    if (e) return dbError(e.code);
  }
  done(key);
  return { ok: true };
}

export async function deleteContent(key: string, id: string): Promise<ActionResult> {
  const { admin, error } = await adminOrError();
  if (!admin) return error;
  const def = getCollection(key);
  if (!def || !uuid.safeParse(id).success) return { ok: false, error: "invalid" };
  const { data, error: e } = await table(admin.supabase, def.table).delete().eq("id", id).select("id");
  if (e || !data?.length) return dbError(e?.code);
  done(key);
  return { ok: true };
}

export async function reorderContent(key: string, ids: string[]): Promise<ActionResult> {
  const { admin, error } = await adminOrError();
  if (!admin) return error;
  const def = getCollection(key);
  if (!def?.ordered || !z.array(uuid).min(1).max(1000).safeParse(ids).success) return { ok: false, error: "invalid" };
  const { error: e } = await admin.supabase.rpc("reorder_content", { p_collection: def.table, p_ids: ids });
  if (e) return dbError(e.code);
  done(key);
  return { ok: true };
}

/* ----------------------------- media library ----------------------------- */

export type MediaFile = { path: string; size: number; createdAt: string };
const MEDIA_FOLDER = "content";
const mediaPath = z.string().regex(/^content\/[\w.-]+$/).max(200);

export async function listMedia(): Promise<ActionResult<MediaFile[]>> {
  const { admin, error } = await adminOrError();
  if (!admin) return error;
  const files: MediaFile[] = [];
  for (let offset = 0; ; offset += 500) {
    const { data, error: e } = await admin.supabase.storage.from("site-assets").list(MEDIA_FOLDER, { limit: 500, offset, sortBy: { column: "created_at", order: "desc" } });
    if (e) return { ok: false, error: "db" };
    files.push(...data.filter((f) => f.id).map((f) => ({ path: `${MEDIA_FOLDER}/${f.name}`, size: Number(f.metadata?.size ?? 0), createdAt: f.created_at ?? "" })));
    if (data.length < 500) return { ok: true, data: files };
  }
}

const MEDIA_COLUMNS: [string, string, "eq" | "contains"][] = [
  ["services", "image_path", "eq"], ["destinations", "cover_path", "eq"], ["blog_posts", "cover_path", "eq"], ["blog_posts", "og_image_path", "eq"],
  ["special_offers", "image_path", "eq"], ["reviews", "photo_path", "eq"], ["gallery_items", "image_path", "eq"],
  ["blog_post_translations", "body", "contains"], ["destination_translations", "body", "contains"],
];

/** Deletes a file only when no content uses it. */
export async function deleteMedia(path: string): Promise<ActionResult> {
  const { admin, error } = await adminOrError();
  if (!admin) return error;
  if (!mediaPath.safeParse(path).success) return { ok: false, error: "invalid" };
  const uses = await Promise.all(MEDIA_COLUMNS.map(([t, column, how]) => {
    const q = table(admin.supabase, t).select("id", { count: "exact", head: true });
    return how === "eq" ? q.eq(column as "id", path) : q.like(column as "id", `%${path}%`);
  }));
  if (uses.some((u) => u.error)) return { ok: false, error: "db" };
  if (uses.some((u) => u.count)) return { ok: false, error: "mediaInUse" };
  const { data, error: e } = await admin.supabase.storage.from("site-assets").remove([path]);
  return e || !data.length ? { ok: false, error: "db" } : { ok: true };
}
