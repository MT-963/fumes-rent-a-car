import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import type { Locale } from "@/lib/i18n/config";
import { locales } from "@/lib/i18n/config";
import { contentImageUrl } from "@/lib/content/images";
import { getCollection, type CollectionDef, type CollectionKey, type ContentPayload, type FieldDef, type FieldValue, type SourceRow } from "@/lib/content/collections";
import { isMissingTable, listCategories } from "./categories";

type Client = SupabaseClient<Database>;
type Row = Record<string, unknown>;
/** The table name comes from the fixed collection list, never from user input. */
export const table = (db: Client, name: string) => db.from(name as "faqs");

export type ContentListRow = {
  id: string; title: string; subtitle: string; image: string | null; group: string | null;
  published: boolean; publishedAt: string | null; endsAt: string | null; featured: boolean; review: string | null; langs: Locale[];
  /** Customer reviews: what the administrator needs to see before approving. */
  opinion: { rating: number; date: string; body: string; google: boolean } | null;
};
export type Option = { value: string; label: string; group?: string };

const rich = (def: CollectionDef) => def.tr.some((f) => f.type === "richtext");
/** Lists never load article bodies: reading_minutes tells whether there is one. */
const listColumns = (def: CollectionDef) =>
  ["locale", ...new Set([def.title, ...def.complete])].filter((c) => c !== "body").concat(rich(def) ? ["reading_minutes"] : []).join(", ");

export function completeLocales(def: CollectionDef, translations: Row[]): Locale[] {
  return locales.filter((l) => {
    const t = translations.find((x) => x.locale === l);
    return !!t && def.complete.every((c) => (c === "body" ? Number(t.reading_minutes) > 0 : String(t[c] ?? "").trim() !== ""));
  });
}

/** Rows for an admin list, or null while the content migration is not applied. */
export async function listContent(db: Client, key: CollectionKey, locale: Locale): Promise<ContentListRow[] | null> {
  const def = getCollection(key)!;
  const select = def.trTable ? `*, tr:${def.trTable}(${listColumns(def)})` : "*";
  let query = table(db, def.table).select(select);
  query = def.ordered ? query.order("display_order") : query.order("updated_at", { ascending: false });
  if (key === "reviews") query = query.order("review_date", { ascending: false });
  const { data, error } = await query.order("created_at");
  if (error) {
    if (isMissingTable(error.code)) return null;
    throw new Error(error.message);
  }
  return (data as unknown as Row[]).map((r) => {
    const trs = (r.tr as Row[] | undefined) ?? [];
    const text = (col: string) => String([locale, "tr", ...locales].map((l) => trs.find((t) => t.locale === l)?.[col]).find(Boolean) ?? "");
    const title = def.trTable ? text(def.title) : String(r[key === "content-categories" ? `name_${locale}` : def.title] ?? "");
    return {
      id: String(r.id),
      title: title || String(r.slug ?? ""),
      subtitle: String(r.slug ?? r.body ?? ""),
      image: def.image ? contentImageUrl(r[def.image] as string | null) : null,
      group: (r.kind ?? r.category_id ?? null) as string | null,
      published: Boolean(r.is_published),
      publishedAt: (r.published_at ?? null) as string | null,
      endsAt: (r.ends_at ?? null) as string | null,
      featured: Boolean(r.is_featured),
      review: (r.review_status ?? null) as string | null,
      langs: completeLocales(def, trs),
      opinion: key === "reviews" ? { rating: Number(r.rating), date: String(r.review_date), body: String(r.body), google: Boolean(r.synced_at) } : null,
    };
  });
}

const emptyValue = (f: FieldDef): FieldValue => {
  if (f.type === "faqs" || f.type === "vehicleCategories") return [];
  if (f.type === "select" && f.required) return f.options![0];
  return ["number", "date", "datetime", "category", "destination", "post", "image"].includes(f.type) ? null : "";
};
const pick = (fields: FieldDef[], row?: Row) => Object.fromEntries(fields.map((f) => [f.name, (row?.[f.name] ?? emptyValue(f)) as FieldValue]));

export type EditorItem = ContentPayload & { published: boolean; publishedAt: string | null };

export function emptyContent(key: CollectionKey): EditorItem {
  const def = getCollection(key)!;
  return {
    item: { ...pick(def.item), ...(def.review ? { review_status: "draft" } : {}), ...(def.featured ? { is_featured: false } : {}) },
    translations: def.trTable ? Object.fromEntries(locales.map((l) => [l, pick(def.tr)])) : {},
    links: Object.fromEntries(def.links.map((l) => [l.table, []])),
    sources: [], published: false, publishedAt: null,
  };
}

export async function getContent(db: Client, key: CollectionKey, id: string): Promise<EditorItem | null> {
  const def = getCollection(key)!;
  // The link tables point to two tables, so each embed is named by its item_id relation.
  const embeds = [def.trTable, def.sources && `${def.table === "blog_posts" ? "blog_post" : "destination"}_sources`].filter(Boolean);
  const { data, error } = await table(db, def.table).select(["*", ...embeds.map((e) => `${e}(*)`)].join(", ")).eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const row = data as unknown as Row;
  const links = await Promise.all(def.links.map(async (l) => {
    const res = await table(db, l.table).select(l.column).eq("item_id" as "id", id);
    if (res.error) throw new Error(res.error.message);
    return [l.table, (res.data as unknown as Row[]).map((r) => String(r[l.column]))] as const;
  }));
  const trs = (def.trTable ? (row[def.trTable] as Row[]) : []) ?? [];
  const sources = def.sources ? [...(row[embeds[1] as string] as (SourceRow & { display_order: number })[])].sort((a, b) => a.display_order - b.display_order) : [];
  return {
    item: { ...pick(def.item, row), ...(def.review ? { review_status: row.review_status as string } : {}), ...(def.featured ? { is_featured: Boolean(row.is_featured) } : {}) },
    translations: def.trTable ? Object.fromEntries(locales.map((l) => [l, pick(def.tr, trs.find((t) => t.locale === l))])) : {},
    links: Object.fromEntries(links),
    sources: sources.map(({ title, url, publisher, language, claim, published_on, verified_on, status, notes, is_public }) => ({ title, url, publisher, language, claim, published_on, verified_on, status, notes, is_public })),
    published: Boolean(row.is_published),
    publishedAt: (row.published_at ?? null) as string | null,
  };
}

export type EditorOptions = { categories: Option[]; tags: Option[]; vehicles: Option[]; destinations: Option[]; posts: Option[]; vehicleCategories: Option[] };

export async function getEditorOptions(db: Client, key: CollectionKey, locale: Locale): Promise<EditorOptions> {
  const def = getCollection(key)!;
  const needs = (s: string) => def.links.some((l) => l.source === s) || def.item.some((f) => f.type === s.replace(/s$/, ""));
  const [cats, vehicles, destinations, posts, vehicleCategories] = await Promise.all([
    table(db, "content_categories").select("*").order("display_order"),
    needs("vehicles") ? db.from("vehicles").select("id, brand, model").order("display_order") : null,
    needs("destinations") ? listContent(db, "destinations", locale) : null,
    needs("posts") ? listContent(db, "blog", locale) : null,
    def.item.some((f) => f.type === "vehicleCategories") ? listCategories(db) : null,
  ]);
  const rows = (cats.data ?? []) as unknown as Row[];
  const named = (kind?: string) => rows.filter((c) => c.kind === kind).map((c) => ({ value: String(c.id), label: String(c[`name_${locale}`]) }));
  const kind = def.item.find((f) => f.type === "category")?.kind;
  const titled = (list: ContentListRow[] | null) => (list ?? []).map((r) => ({ value: r.id, label: r.title }));
  return {
    categories: named(kind),
    tags: named("tag"),
    vehicles: (vehicles?.data ?? []).map((v) => ({ value: v.id, label: `${v.brand} ${v.model}` })),
    destinations: titled(destinations),
    posts: titled(posts),
    vehicleCategories: (vehicleCategories ?? []).map((c) => ({ value: c.slug, label: c[`name_${locale}`] })),
  };
}
