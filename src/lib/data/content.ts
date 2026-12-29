import "server-only";
import { cache } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { createPublicClient } from "@/lib/supabase/public";
import { isMissingTable } from "@/lib/supabase/errors";
import { contentImageUrl } from "@/lib/content/images";
import type { CategoryKind, FaqEntry } from "@/lib/content/collections";
import { locales, type Locale } from "@/lib/i18n/config";

/**
 * Published website content. Reads run as an anonymous visitor, so Row Level
 * Security decides what exists here: drafts, scheduled posts and expired
 * offers never leave the database. An item is shown only in the languages it
 * has been written in. Lists are empty while the content migration has not
 * been applied, so the rest of the site keeps working.
 */
type Client = SupabaseClient<Database>;
type Result<T> = { data: T[] | null; error: { code: string; message: string } | null };

function rows<T>({ data, error }: Result<T>, what: string): T[] {
  if (!error) return data ?? [];
  if (isMissingTable(error.code)) return [];
  throw new Error(`Failed to load ${what}: ${error.message}`);
}
const byLocale = <T extends { locale: string }>(list: T[], locale: Locale) => list.find((t) => t.locale === locale);

/* ---------------------------- categories ---------------------------- */

export type CategoryView = { id: string; slug: string; name: string };

const fetchCategories = cache(async () =>
  rows(await createPublicClient().from("content_categories").select("*").order("display_order").order("slug"), "content categories"));

export async function getContentCategories(kind: CategoryKind, locale: Locale): Promise<CategoryView[]> {
  return (await fetchCategories()).filter((c) => c.kind === kind).map((c) => ({ id: c.id, slug: c.slug, name: c[`name_${locale}`] }));
}

/* -------------------------------- FAQ ------------------------------- */

export type FaqView = { id: string; categoryId: string | null; featured: boolean; question: string; answer: string };

const fetchFaqs = cache(async () =>
  rows(await createPublicClient().from("faqs").select("id, category_id, is_featured, faq_translations(locale, question, answer)").order("display_order").order("created_at"), "FAQ"));

export async function getFaqs(locale: Locale): Promise<FaqView[]> {
  return (await fetchFaqs()).flatMap((r) => {
    const t = byLocale(r.faq_translations, locale);
    return t?.question && t.answer ? [{ id: r.id, categoryId: r.category_id, featured: r.is_featured, question: t.question, answer: t.answer }] : [];
  });
}

/* ------------------------------ services ---------------------------- */

export type ServiceView = { id: string; slug: string; icon: string; imageUrl: string | null; featured: boolean; title: string; description: string };

const fetchServices = cache(async () =>
  rows(await createPublicClient().from("services").select("*, service_translations(locale, title, description)").order("display_order").order("created_at"), "services"));

export async function getServices(locale: Locale): Promise<ServiceView[]> {
  return (await fetchServices()).flatMap((r) => {
    const t = byLocale(r.service_translations, locale);
    return t?.title && t.description
      ? [{ id: r.id, slug: r.slug, icon: r.icon, imageUrl: contentImageUrl(r.image_path), featured: r.is_featured, title: t.title, description: t.description }]
      : [];
  });
}

/* ---------------------------- destinations -------------------------- */

export type LocalePaths = Partial<Record<Locale, string>>;
export type SourceView = { id: string; title: string; url: string; publisher: string };

export type DestinationCard = {
  id: string; key: string; slug: string; paths: LocalePaths; name: string; summary: string;
  coverUrl: string | null; coverAlt: string; coverCredit: string | null; coverCreditUrl: string | null;
  distanceKm: number | null; durationMinutes: number | null; startLocation: string; featured: boolean; updatedAt: string; vehicleIds: string[];
};
export type DestinationView = DestinationCard & {
  body: string; tips: string[]; bestSeason: string; roadConditions: string; distanceSourceUrl: string | null; mapsUrl: string | null;
  latitude: number | null; longitude: number | null; categories: string[]; faqs: FaqEntry[]; whatsappMessage: string; seoTitle: string; seoDescription: string;
  verifiedOn: string | null; sources: SourceView[];
};

const DESTINATION_SELECT =
  "*, destination_translations(locale, slug, name, summary, start_location, cover_alt), destination_vehicles(vehicle_id)" as const;
const queryDestinations = async (db: Client) =>
  rows(await db.from("destinations").select(DESTINATION_SELECT).order("display_order").order("created_at"), "destinations");
type DestinationRow = Awaited<ReturnType<typeof queryDestinations>>[number];
const fetchDestinations = cache(() => queryDestinations(createPublicClient()));

const destinationPaths = (r: DestinationRow): LocalePaths =>
  Object.fromEntries(locales.flatMap((l) => {
    const t = byLocale(r.destination_translations, l);
    return t?.name && t.summary ? [[l, `/destinations/${t.slug ?? r.slug}`]] : [];
  }));

function toDestinationCard(r: DestinationRow, locale: Locale): DestinationCard | null {
  const t = byLocale(r.destination_translations, locale);
  if (!t?.name || !t.summary) return null;
  return {
    id: r.id, key: r.slug, slug: t.slug ?? r.slug, paths: destinationPaths(r), name: t.name, summary: t.summary,
    coverUrl: contentImageUrl(r.cover_path), coverAlt: t.cover_alt || t.name, coverCredit: r.cover_credit, coverCreditUrl: r.cover_credit_url,
    distanceKm: r.distance_km === null ? null : Number(r.distance_km), durationMinutes: r.duration_minutes, startLocation: t.start_location,
    featured: r.is_featured, updatedAt: r.updated_at, vehicleIds: r.destination_vehicles.map((v) => v.vehicle_id),
  };
}
const compact = <T,>(list: (T | null)[]) => list.filter((x): x is T => x !== null);

export async function getDestinations(locale: Locale): Promise<DestinationCard[]> {
  return compact((await fetchDestinations()).map((r) => toDestinationCard(r, locale)));
}

async function loadDestination(db: Client, row: DestinationRow, locale: Locale): Promise<DestinationView | null> {
  const card = toDestinationCard(row, locale);
  if (!card) return null;
  const [text, sources] = await Promise.all([
    db.from("destination_translations").select("*").eq("item_id", row.id).eq("locale", locale).single(),
    db.from("destination_sources").select("id, title, url, publisher").eq("item_id", row.id).eq("is_public", true).order("display_order"),
  ]);
  if (text.error) throw new Error(`Failed to load destination: ${text.error.message}`);
  const t = text.data;
  return {
    ...card, body: t.body, tips: t.tips.split("\n").map((x) => x.trim()).filter(Boolean), bestSeason: t.best_season, roadConditions: t.road_conditions,
    distanceSourceUrl: row.distance_source_url, mapsUrl: row.maps_url,
    latitude: row.latitude === null ? null : Number(row.latitude), longitude: row.longitude === null ? null : Number(row.longitude),
    categories: row.recommended_categories, faqs: t.faqs as FaqEntry[], whatsappMessage: t.whatsapp_message, seoTitle: t.seo_title, seoDescription: t.seo_description,
    verifiedOn: row.last_verified_on, sources: rows(sources, "sources"),
  };
}

/* -------------------------------- blog ------------------------------ */

export type PostCard = {
  id: string; key: string; slug: string; paths: LocalePaths; title: string; excerpt: string; coverUrl: string | null; coverAlt: string;
  coverCredit: string | null; coverCreditUrl: string | null; category: CategoryView | null; tags: CategoryView[]; minutes: number;
  publishedAt: string | null; updatedAt: string; featured: boolean; destinationIds: string[]; vehicleIds: string[]; relatedIds: string[];
};
export type PostView = PostCard & {
  body: string; faqs: FaqEntry[]; whatsappMessage: string; seoTitle: string; seoDescription: string; ogImageUrl: string | null; verifiedOn: string | null; sources: SourceView[];
};

const POST_SELECT =
  "*, blog_post_translations(locale, slug, title, excerpt, cover_alt, reading_minutes), blog_post_tags(tag_id), blog_post_destinations(destination_id), blog_post_vehicles(vehicle_id), blog_post_related!blog_post_related_item_id_fkey(post_id)" as const;
const queryPosts = async (db: Client) =>
  rows(await db.from("blog_posts").select(POST_SELECT).order("published_at", { ascending: false }).order("created_at"), "articles");
type PostRow = Awaited<ReturnType<typeof queryPosts>>[number];
const fetchPosts = cache(() => queryPosts(createPublicClient()));

const postPaths = (r: PostRow): LocalePaths =>
  Object.fromEntries(locales.flatMap((l) => {
    const t = byLocale(r.blog_post_translations, l);
    return t?.title && t.reading_minutes ? [[l, `/blog/${t.slug ?? r.slug}`]] : [];
  }));

async function toPostCards(list: PostRow[], locale: Locale): Promise<PostCard[]> {
  const [categories, tags] = await Promise.all([getContentCategories("blog", locale), getContentCategories("tag", locale)]);
  return compact(list.map((r) => {
    const t = byLocale(r.blog_post_translations, locale);
    if (!t?.title || !t.reading_minutes) return null;
    return {
      id: r.id, key: r.slug, slug: t.slug ?? r.slug, paths: postPaths(r), title: t.title, excerpt: t.excerpt,
      coverUrl: contentImageUrl(r.cover_path), coverAlt: t.cover_alt || t.title, coverCredit: r.cover_credit, coverCreditUrl: r.cover_credit_url,
      category: categories.find((c) => c.id === r.category_id) ?? null, tags: tags.filter((x) => r.blog_post_tags.some((y) => y.tag_id === x.id)),
      minutes: t.reading_minutes, publishedAt: r.published_at, updatedAt: r.updated_at, featured: r.is_featured,
      destinationIds: r.blog_post_destinations.map((x) => x.destination_id), vehicleIds: r.blog_post_vehicles.map((x) => x.vehicle_id), relatedIds: r.blog_post_related.map((x) => x.post_id),
    };
  }));
}

export async function getPosts(locale: Locale): Promise<PostCard[]> {
  return toPostCards(await fetchPosts(), locale);
}

async function loadPost(db: Client, row: PostRow, locale: Locale): Promise<PostView | null> {
  const [card] = await toPostCards([row], locale);
  if (!card) return null;
  const [text, sources] = await Promise.all([
    db.from("blog_post_translations").select("body, faqs, whatsapp_message, seo_title, seo_description").eq("item_id", row.id).eq("locale", locale).single(),
    db.from("blog_post_sources").select("id, title, url, publisher").eq("item_id", row.id).eq("is_public", true).order("display_order"),
  ]);
  if (text.error) throw new Error(`Failed to load article: ${text.error.message}`);
  const t = text.data;
  return {
    ...card, body: t.body, faqs: t.faqs as FaqEntry[], whatsappMessage: t.whatsapp_message, seoTitle: t.seo_title, seoDescription: t.seo_description,
    ogImageUrl: contentImageUrl(row.og_image_path), verifiedOn: row.last_verified_on, sources: rows(sources, "sources"),
  };
}

/* ------------------------- pages by address -------------------------- */

/**
 * Every language can have its own slug. An address that belongs to another
 * language (the language switcher keeps the slug) answers with the right one.
 */
type Found<T> = { view: T } | { redirect: string } | null;

function resolve<R extends { slug: string }>(list: R[], slug: string, locale: Locale, paths: (r: R) => LocalePaths, section: string): { row: R } | { redirect: string } | null {
  const path = `${section}/${slug}`;
  const row = list.find((r) => paths(r)[locale] === path) ?? list.find((r) => r.slug === slug || Object.values(paths(r)).includes(path));
  if (!row) return null;
  const own = paths(row)[locale];
  return own === path ? { row } : { redirect: `/${locale}${own ?? section}` };
}

export const getPost = cache(async (locale: Locale, slug: string): Promise<Found<PostView>> => {
  const found = resolve(await fetchPosts(), slug, locale, postPaths, "/blog");
  if (!found || "redirect" in found) return found;
  const view = await loadPost(createPublicClient(), found.row, locale);
  return view && { view };
});

export const getDestination = cache(async (locale: Locale, slug: string): Promise<Found<DestinationView>> => {
  const found = resolve(await fetchDestinations(), slug, locale, destinationPaths, "/destinations");
  if (!found || "redirect" in found) return found;
  const view = await loadDestination(createPublicClient(), found.row, locale);
  return view && { view };
});

/** For the preview pages: reads with the administrator's session, so drafts are included. */
export async function previewPost(db: Client, id: string, locale: Locale) {
  const row = (await queryPosts(db)).find((r) => r.id === id);
  return row ? loadPost(db, row, locale) : null;
}
export async function previewDestination(db: Client, id: string, locale: Locale) {
  const row = (await queryDestinations(db)).find((r) => r.id === id);
  return row ? loadDestination(db, row, locale) : null;
}

/* ------------------------------- offers ------------------------------ */

export type OfferView = {
  id: string; slug: string; imageUrl: string | null; discount: number | null; endsAt: string | null; featured: boolean;
  title: string; description: string; terms: string; vehicleIds: string[];
};
const fetchOffers = cache(async () =>
  rows(await createPublicClient().from("special_offers").select("*, special_offer_translations(locale, title, description, terms), special_offer_vehicles(vehicle_id)").order("display_order").order("created_at"), "offers"));

export async function getOffers(locale: Locale): Promise<OfferView[]> {
  return (await fetchOffers()).flatMap((r) => {
    const t = byLocale(r.special_offer_translations, locale);
    return t?.title && t.description
      ? [{ id: r.id, slug: r.slug, imageUrl: contentImageUrl(r.image_path), discount: r.discount_percent === null ? null : Number(r.discount_percent), endsAt: r.ends_at, featured: r.is_featured, title: t.title, description: t.description, terms: t.terms, vehicleIds: r.special_offer_vehicles.map((v) => v.vehicle_id) }]
      : [];
  });
}

/* ------------------------------ reviews ------------------------------ */

export type ReviewView = { id: string; author: string; rating: number; body: string; date: string; photoUrl: string | null; source: string; sourceUrl: string | null; locale: Locale };

const HOME_REVIEWS = 12;

/** Featured reviews for the homepage; those written in the visitor's language come first. */
export const getReviews = cache(async (locale: Locale): Promise<ReviewView[]> => {
  const query = () => createPublicClient().from("reviews").select("*").eq("is_featured", true).order("display_order").order("review_date", { ascending: false }).limit(HOME_REVIEWS);
  const [own, others] = await Promise.all([query().eq("locale", locale), query().neq("locale", locale)]);
  return [...rows(own, "reviews"), ...rows(others, "reviews")].slice(0, HOME_REVIEWS)
    .map((r) => ({ id: r.id, author: r.author_name, rating: r.rating, body: r.body, date: r.review_date, photoUrl: contentImageUrl(r.photo_path), source: r.source, sourceUrl: r.source_url, locale: r.locale as Locale }));
});

/* ------------------------------ gallery ------------------------------ */

export type GalleryView = {
  id: string; url: string; width: number | null; height: number | null; videoUrl: string | null; credit: string | null; creditUrl: string | null;
  categoryId: string | null; destinationId: string | null; postId: string | null; alt: string; caption: string;
};
const fetchGallery = cache(async () =>
  rows(await createPublicClient().from("gallery_items").select("*, gallery_item_translations(locale, alt, caption)").order("display_order").order("created_at"), "gallery"));

export async function getGallery(locale: Locale): Promise<GalleryView[]> {
  return (await fetchGallery()).flatMap((r) => {
    const t = byLocale(r.gallery_item_translations, locale);
    return t?.alt
      ? [{ id: r.id, url: contentImageUrl(r.image_path)!, width: r.width, height: r.height, videoUrl: r.video_url, credit: r.credit, creditUrl: r.credit_url, categoryId: r.category_id, destinationId: r.destination_id, postId: r.post_id, alt: t.alt, caption: t.caption }]
      : [];
  });
}

/* ----------------------------- what exists --------------------------- */

/** Which sections have something to show: used by the menus and the sitemap. */
export async function getSections(locale: Locale) {
  const [faqs, services, destinations, posts, offers, gallery] = await Promise.all([
    getFaqs(locale), getServices(locale), getDestinations(locale), getPosts(locale), getOffers(locale), getGallery(locale),
  ]);
  return {
    faq: faqs.length > 0, services: services.length > 0, destinations: destinations.length > 0, blog: posts.length > 0,
    offers: offers.length > 0, gallery: gallery.some((g) => g.categoryId),
  };
}
