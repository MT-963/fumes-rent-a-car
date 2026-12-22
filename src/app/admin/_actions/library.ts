"use server";
import { library, LIBRARY_KINDS, type LibraryKind } from "@/content/library";
import { adminOrError, type ActionResult } from "@/lib/admin/auth";
import { REVIEW_STATUSES, type ContentPayload } from "@/lib/content/collections";
import { saveContent } from "./cms";

type Admin = NonNullable<Awaited<ReturnType<typeof adminOrError>>["admin"]>;
type Db = Admin["supabase"];

const status = (s: string) => ((REVIEW_STATUSES as readonly string[]).includes(s) ? s : "draft");
const ids = (rows: { id: string; slug: string }[] | null, slugs: string[]) => slugs.flatMap((s) => rows?.find((r) => r.slug === s)?.id ?? []);

/** Current row of a prepared item: articles and destinations by key, questions by content_key. */
async function existing(db: Db, kind: LibraryKind, key: string) {
  const query = kind === "faq"
    ? db.from("faqs").select("id, is_published").eq("content_key", key)
    : db.from(kind === "articles" ? "blog_posts" : "destinations").select("id, is_published").eq("slug", key);
  return query.maybeSingle();
}

/**
 * Adds one prepared item to the database as an unpublished draft. An item
 * that is already there is left alone, unless `refresh` is set and it has
 * not been published.
 */
export async function importLibraryItem(kind: LibraryKind, key: string, refresh: boolean): Promise<ActionResult> {
  const { admin, error } = await adminOrError();
  if (!admin) return error;
  if (!LIBRARY_KINDS.includes(kind) || typeof key !== "string") return { ok: false, error: "invalid" };
  const db = admin.supabase;
  const found = await existing(db, kind, key);
  if (found.error) return { ok: false, error: "db" };
  if (found.data && (!refresh || found.data.is_published)) return { ok: true };
  const id = found.data?.id ?? null;
  const [vehicles, categories] = await Promise.all([db.from("vehicles").select("id, slug"), db.from("content_categories").select("id, slug, kind")]);
  if (vehicles.error || categories.error) return { ok: false, error: "db" };
  const category = (k: string, slug: string) => categories.data.find((c) => c.kind === k && c.slug === slug)?.id ?? null;

  if (kind === "faq") {
    const f = library.faq.find((x) => x.key === key);
    if (!f) return { ok: false, error: "invalid" };
    const res = await saveContent("faq", id, {
      item: { category_id: category("faq", f.category), review_status: status(f.reviewStatus), is_featured: f.featured }, translations: f.translations, links: {}, sources: [],
    });
    if (!res.ok || id) return res.ok ? { ok: true } : res;
    const { error: keyError } = await db.from("faqs").update({ content_key: key }).eq("id", res.data!.id);
    if (!keyError) return { ok: true };
    // Without its key the question would be added again next time.
    await db.from("faqs").delete().eq("id", res.data!.id);
    return { ok: false, error: "db" };
  }

  const source = kind === "articles" ? library.articles.find((x) => x.key === key) : library.destinations.find((x) => x.key === key);
  if (!source) return { ok: false, error: "invalid" };
  const shared = {
    slug: key, cover_path: source.cover?.path ?? null, cover_credit: source.cover?.credit ?? "", cover_credit_url: source.cover?.creditUrl ?? null,
    last_verified_on: source.lastVerified, review_status: status(source.reviewStatus),
  };
  const related = ids(vehicles.data, source.relatedVehicles);
  let payload: ContentPayload;
  if (kind === "articles") {
    const a = source as (typeof library.articles)[number];
    const [tagIds, places, posts] = await Promise.all([ensureTags(db, a.tags), db.from("destinations").select("id, slug"), db.from("blog_posts").select("id, slug")]);
    if (!tagIds || places.error || posts.error) return { ok: false, error: "db" };
    payload = {
      item: { ...shared, category_id: category("blog", a.category), og_image_path: null, is_featured: false },
      translations: a.translations,
      links: { blog_post_tags: tagIds, blog_post_destinations: ids(places.data, a.relatedDestinations), blog_post_vehicles: related, blog_post_related: ids(posts.data, a.relatedArticles) },
      sources: a.sources,
    };
  } else {
    const d = source as (typeof library.destinations)[number];
    payload = {
      item: {
        ...shared, distance_km: d.distanceKm, duration_minutes: d.durationMinutes, distance_source_url: d.distanceSource, maps_url: d.mapsUrl,
        latitude: d.latitude, longitude: d.longitude, recommended_categories: d.vehicleCategories, is_featured: d.featured,
      },
      translations: d.translations, links: { destination_vehicles: related }, sources: d.sources,
    };
  }
  const res = await saveContent(kind === "articles" ? "blog" : "destinations", id, payload);
  if (!res.ok) return res;

  // Photos are ready at once; visitors only see them when the page itself is published.
  const owner = kind === "articles" ? { post_id: res.data!.id } : { destination_id: res.data!.id };
  const { data: photos, error: photoError } = await db.from("gallery_items").select("image_path").match(owner);
  if (photoError) return { ok: false, error: "db" };
  for (const photo of source.gallery.filter((g) => !photos.some((p) => p.image_path === g.path))) {
    const saved = await saveContent("gallery", null, {
      item: { image_path: photo.path, category_id: null, video_url: null, destination_id: null, post_id: null, ...owner, credit: photo.credit, credit_url: photo.creditUrl },
      translations: Object.fromEntries(Object.entries(photo.alt).map(([l, alt]) => [l, { alt, caption: "" }])), links: {}, sources: [],
    }, { value: true, at: null });
    if (!saved.ok) return saved;
  }
  return { ok: true };
}

/** Ids of the tags, creating the ones that do not exist yet. */
async function ensureTags(db: Db, slugs: string[]): Promise<string[] | null> {
  const wanted = library.tags.filter((t) => slugs.includes(t.slug));
  if (!wanted.length) return [];
  const { data, error } = await db.from("content_categories").select("id, slug").eq("kind", "tag");
  if (error) return null;
  const missing = wanted.filter((t) => !data.some((d) => d.slug === t.slug));
  if (missing.length) {
    const added = await db.from("content_categories")
      .insert(missing.map((t, i) => ({ kind: "tag", slug: t.slug, name_tr: t.tr, name_ar: t.ar, name_en: t.en, display_order: data.length + i + 1 }))).select("id, slug");
    if (added.error) return null;
    data.push(...added.data);
  }
  return ids(data, slugs);
}

/** Articles recommend each other, so these links are completed once all of them exist. */
export async function linkLibraryArticles(keys: string[]): Promise<ActionResult> {
  const { admin, error } = await adminOrError();
  if (!admin) return error;
  if (!Array.isArray(keys)) return { ok: false, error: "invalid" };
  const { data, error: dbError } = await admin.supabase.from("blog_posts").select("id, slug, is_published");
  if (dbError) return { ok: false, error: "db" };
  const rows = library.articles.filter((a) => keys.includes(a.key)).flatMap((a) => {
    const post = data.find((p) => p.slug === a.key && !p.is_published);
    return post ? ids(data, a.relatedArticles).filter((id) => id !== post.id).map((id) => ({ item_id: post.id, post_id: id })) : [];
  });
  if (!rows.length) return { ok: true };
  const res = await admin.supabase.from("blog_post_related").upsert(rows, { onConflict: "item_id,post_id", ignoreDuplicates: true });
  return res.error ? { ok: false, error: "db" } : { ok: true };
}
