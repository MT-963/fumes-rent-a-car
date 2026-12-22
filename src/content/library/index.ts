import "server-only";
import articles from "./articles.json";
import destinations from "./destinations.json";
import faq from "./faq.json";
import tags from "./tags.json";
import type { FaqEntry, SourceRow } from "@/lib/content/collections";
import type { Locale } from "@/lib/i18n/config";

/** Prepared content, written by scripts/build-content.mjs. Never shown to visitors from here. */
type Photo = { path: string; credit: string; creditUrl: string | null };
type Text = { slug: string; body: string; faqs: FaqEntry[]; cover_alt: string; whatsapp_message: string; seo_title: string; seo_description: string };
type Shared<T> = {
  key: string; cover: Photo | null; reviewStatus: string; lastVerified: string | null; sources: SourceRow[]; relatedVehicles: string[];
  gallery: (Photo & { alt: Record<Locale, string> })[]; translations: Record<Locale, Text & T>;
};
export type LibraryArticle = Shared<{ title: string; excerpt: string }> & { category: string; tags: string[]; relatedArticles: string[]; relatedDestinations: string[] };
export type LibraryDestination = Shared<{ name: string; summary: string; tips: string; best_season: string; road_conditions: string; start_location: string }> & {
  latitude: number | null; longitude: number | null; mapsUrl: string | null; distanceKm: number | null; durationMinutes: number | null; distanceSource: string | null;
  vehicleCategories: string[]; featured: boolean;
};
export type LibraryFaq = { key: string; category: string; reviewStatus: string; featured: boolean; translations: Record<Locale, { question: string; answer: string }> };

export const library = {
  articles: articles as unknown as LibraryArticle[],
  destinations: destinations as unknown as LibraryDestination[],
  faq: faq as unknown as LibraryFaq[],
  tags: tags as ({ slug: string } & Record<Locale, string>)[],
};
export const LIBRARY_KINDS = ["destinations", "articles", "faq"] as const;
export type LibraryKind = (typeof LIBRARY_KINDS)[number];
