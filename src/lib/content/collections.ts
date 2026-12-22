/**
 * Description of every managed content type. The admin lists, the editors
 * and the server-side validation are all driven by this file, so a field is
 * added in one place (plus its column in a migration and its label in
 * lib/i18n/admin/cms-*.ts).
 */
export type FieldType =
  | "text" | "textarea" | "richtext" | "slug" | "number" | "date" | "datetime" | "url"
  | "select" | "category" | "destination" | "post" | "image" | "vehicleCategories" | "faqs";

export type FieldDef = {
  name: string;
  type: FieldType;
  required?: boolean;
  /** Characters for text, value for numbers. */
  max?: number;
  min?: number;
  integer?: boolean;
  options?: readonly string[];
  /** Kind of content_categories offered by a "category" field. */
  kind?: CategoryKind;
  rows?: number;
  /** Take half the width on wide screens. */
  half?: boolean;
};

export type LinkDef = { table: string; column: string; source: "vehicles" | "destinations" | "posts" | "tags" };

export type CollectionDef = {
  table: string;
  trTable?: string;
  /** Text shown as the title in lists: a translated or a plain column. */
  title: string;
  image?: string;
  item: FieldDef[];
  tr: FieldDef[];
  links: LinkDef[];
  /** A language is complete, and shown to visitors, when all of these are filled in. */
  complete: string[];
  sources?: boolean;
  review?: boolean;
  publish?: boolean;
  featured?: boolean;
  ordered?: boolean;
  scheduled?: boolean;
  autosave?: boolean;
};

export const CATEGORY_KINDS = ["faq", "blog", "tag", "gallery"] as const;
export type CategoryKind = (typeof CATEGORY_KINDS)[number];

export const REVIEW_STATUSES = ["researching", "draft", "fact_check", "company_confirmation", "reviewed", "ready"] as const;
export const SOURCE_STATUSES = ["verified", "partial", "unverified"] as const;
export const REVIEW_SOURCES = ["direct", "google", "whatsapp", "instagram", "other"] as const;

export const SERVICE_ICONS = [
  "plane", "hotel", "shield-check", "shield", "gauge", "headset", "languages", "wrench", "calendar-days",
  "calendar-range", "car", "map-pin", "key", "baby", "sparkles", "wallet", "clock", "route", "users", "message-circle",
] as const;

const slug: FieldDef = { name: "slug", type: "slug", required: true, max: 120 };
const seo: FieldDef[] = [
  { name: "slug", type: "slug", max: 160 },
  { name: "seo_title", type: "text", max: 120 },
  { name: "seo_description", type: "textarea", max: 320, rows: 2 },
];
const cover: FieldDef[] = [
  { name: "cover_path", type: "image" },
  { name: "cover_credit", type: "text", max: 300, half: true },
  { name: "cover_credit_url", type: "url", max: 500, half: true },
];

export const collections = {
  faq: {
    table: "faqs", trTable: "faq_translations", title: "question", complete: ["question", "answer"],
    item: [{ name: "category_id", type: "category", kind: "faq" }],
    tr: [
      { name: "question", type: "text", max: 300 },
      { name: "answer", type: "textarea", max: 4000, rows: 7 },
    ],
    links: [], review: true, publish: true, featured: true, ordered: true,
  },
  services: {
    table: "services", trTable: "service_translations", title: "title", image: "image_path", complete: ["title", "description"],
    item: [slug, { name: "icon", type: "select", options: SERVICE_ICONS, required: true }, { name: "image_path", type: "image" }],
    tr: [
      { name: "title", type: "text", max: 120 },
      { name: "description", type: "textarea", max: 1500, rows: 4 },
    ],
    links: [], publish: true, featured: true, ordered: true,
  },
  blog: {
    table: "blog_posts", trTable: "blog_post_translations", title: "title", image: "cover_path", complete: ["title", "body"],
    item: [
      slug,
      { name: "category_id", type: "category", kind: "blog" },
      ...cover,
      { name: "og_image_path", type: "image" },
      { name: "last_verified_on", type: "date" },
    ],
    tr: [
      { name: "title", type: "text", max: 200 },
      { name: "excerpt", type: "textarea", max: 500, rows: 3 },
      { name: "body", type: "richtext", max: 200000 },
      { name: "faqs", type: "faqs" },
      { name: "cover_alt", type: "text", max: 300 },
      { name: "whatsapp_message", type: "textarea", max: 500, rows: 2 },
      ...seo,
    ],
    links: [
      { table: "blog_post_tags", column: "tag_id", source: "tags" },
      { table: "blog_post_destinations", column: "destination_id", source: "destinations" },
      { table: "blog_post_vehicles", column: "vehicle_id", source: "vehicles" },
      { table: "blog_post_related", column: "post_id", source: "posts" },
    ],
    sources: true, review: true, publish: true, featured: true, scheduled: true, autosave: true,
  },
  destinations: {
    table: "destinations", trTable: "destination_translations", title: "name", image: "cover_path", complete: ["name", "summary"],
    item: [
      slug,
      ...cover,
      { name: "distance_km", type: "number", min: 0, max: 5000, half: true },
      { name: "duration_minutes", type: "number", min: 0, max: 2880, integer: true, half: true },
      { name: "distance_source_url", type: "url", max: 500 },
      { name: "maps_url", type: "url", max: 500 },
      { name: "latitude", type: "number", min: -90, max: 90, half: true },
      { name: "longitude", type: "number", min: -180, max: 180, half: true },
      { name: "recommended_categories", type: "vehicleCategories" },
      { name: "last_verified_on", type: "date" },
    ],
    tr: [
      { name: "name", type: "text", max: 120 },
      { name: "summary", type: "textarea", max: 400, rows: 3 },
      { name: "start_location", type: "text", max: 160, half: true },
      { name: "best_season", type: "text", max: 400, half: true },
      { name: "road_conditions", type: "textarea", max: 1000, rows: 3 },
      { name: "body", type: "richtext", max: 60000 },
      { name: "tips", type: "textarea", max: 4000, rows: 4 },
      { name: "faqs", type: "faqs" },
      { name: "cover_alt", type: "text", max: 300 },
      { name: "whatsapp_message", type: "textarea", max: 500, rows: 2 },
      ...seo,
    ],
    links: [{ table: "destination_vehicles", column: "vehicle_id", source: "vehicles" }],
    sources: true, review: true, publish: true, featured: true, ordered: true, autosave: true,
  },
  offers: {
    table: "special_offers", trTable: "special_offer_translations", title: "title", image: "image_path", complete: ["title", "description"],
    item: [
      slug,
      { name: "image_path", type: "image" },
      { name: "discount_percent", type: "number", min: 0.1, max: 100 },
      { name: "starts_at", type: "datetime", half: true },
      { name: "ends_at", type: "datetime", half: true },
    ],
    tr: [
      { name: "title", type: "text", max: 160 },
      { name: "description", type: "textarea", max: 2000, rows: 4 },
      { name: "terms", type: "textarea", max: 5000, rows: 4 },
    ],
    links: [{ table: "special_offer_vehicles", column: "vehicle_id", source: "vehicles" }],
    publish: true, featured: true, ordered: true,
  },
  reviews: {
    table: "reviews", title: "author_name", image: "photo_path", complete: [],
    item: [
      { name: "author_name", type: "text", required: true, max: 80, half: true },
      { name: "rating", type: "number", required: true, min: 1, max: 5, integer: true, half: true },
      { name: "body", type: "textarea", required: true, max: 3000, rows: 6 },
      { name: "locale", type: "select", options: ["tr", "ar", "en"], required: true, half: true },
      { name: "review_date", type: "date", required: true, half: true },
      { name: "source", type: "select", options: REVIEW_SOURCES, required: true, half: true },
      { name: "source_url", type: "url", max: 500, half: true },
      { name: "photo_path", type: "image" },
    ],
    tr: [], links: [], publish: true, featured: true, ordered: true,
  },
  gallery: {
    table: "gallery_items", trTable: "gallery_item_translations", title: "alt", image: "image_path", complete: ["alt"],
    item: [
      { name: "image_path", type: "image", required: true },
      { name: "category_id", type: "category", kind: "gallery", half: true },
      { name: "video_url", type: "url", max: 500, half: true },
      { name: "destination_id", type: "destination", half: true },
      { name: "post_id", type: "post", half: true },
      { name: "credit", type: "text", max: 300, half: true },
      { name: "credit_url", type: "url", max: 500, half: true },
    ],
    tr: [
      { name: "alt", type: "text", max: 300 },
      { name: "caption", type: "text", max: 400 },
    ],
    links: [], publish: true, ordered: true,
  },
  "content-categories": {
    table: "content_categories", title: "name_tr", complete: [],
    item: [
      { name: "kind", type: "select", options: CATEGORY_KINDS, required: true },
      { name: "name_tr", type: "text", required: true, max: 80 },
      { name: "name_ar", type: "text", required: true, max: 80 },
      { name: "name_en", type: "text", required: true, max: 80 },
      { ...slug, max: 80 },
    ],
    tr: [], links: [], ordered: true,
  },
} satisfies Record<string, CollectionDef>;

export type CollectionKey = keyof typeof collections;
export const collectionKeys = Object.keys(collections) as CollectionKey[];

export function getCollection(key: string): CollectionDef | null {
  return Object.hasOwn(collections, key) ? (collections[key as CollectionKey] as CollectionDef) : null;
}

export type SourceRow = {
  title: string; url: string; publisher: string; language: string; claim: string;
  published_on: string; verified_on: string | null; status: string; notes: string; is_public: boolean;
};
export type FaqEntry = { q: string; a: string };
export type FieldValue = string | number | boolean | null | string[] | FaqEntry[];
export type ContentValues = Record<string, FieldValue>;
export type ContentPayload = {
  item: ContentValues;
  translations: Record<string, ContentValues>;
  links: Record<string, string[]>;
  sources: SourceRow[];
};
