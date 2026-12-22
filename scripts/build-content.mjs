/**
 * Turns the researched content (Markdown + metadata) into the files the
 * website ships with:
 *
 *   node scripts/build-content.mjs /path/to/content-research
 *
 *   src/content/library/*.json   texts, read by /admin/library
 *   public/content/*.webp        photos, at most 1600 px wide
 *
 * Nothing is published by this: the administrator adds the items to the
 * database as drafts from /admin/library. Incomplete folders are skipped and
 * every problem is listed at the end.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { marked } from "marked";
import sharp from "sharp";
import { parse } from "yaml";

const root = process.argv[2];
if (!root || !existsSync(root)) throw new Error("Usage: node scripts/build-content.mjs <content-research folder>");
const LOCALES = ["tr", "ar", "en"];
const IMAGES = "public/content";
const OUT = "src/content/library";
const problems = [];
const json = (file, fallback) => (existsSync(path.join(root, file)) ? JSON.parse(readFileSync(path.join(root, file), "utf8")) : fallback);

const registry = new Map(asList(json("images/registry.json", [])).map((r) => [path.basename(r.file), r]));
const usedImages = new Set();
function asList(x) {
  return Array.isArray(x) ? x : (x.images ?? Object.entries(x).map(([file, r]) => ({ file, ...r })));
}

/** Web path of a photo, with the credit its licence asks for. */
function image(ref, where) {
  if (!ref) return null;
  const file = path.basename(typeof ref === "string" ? ref : ref.file);
  const source = path.join(root, "images", file);
  const record = registry.get(file);
  if (!existsSync(source)) return void problems.push(`${where}: photo ${file} is missing`);
  if (!record) return void problems.push(`${where}: photo ${file} has no licence record, so it is not used`);
  usedImages.add(file);
  return { path: `/content/${path.parse(file).name}.webp`, credit: record.credit ?? [record.author, record.licence].filter(Boolean).join(", "), creditUrl: https(record.source_url), alt: record.alt ?? null };
}
const https = (url) => (typeof url === "string" && url.startsWith("https://") ? url : null);
const escape = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function toHtml(markdown, where) {
  // Internal schemes such as destination:uzungol stay as they are; the site resolves them.
  const html = marked.parse(markdown, { gfm: true, async: false });
  return html.replace(/<img src="([^"]*)" alt="([^"]*)"[^>]*>/g, (_, src, alt) => {
    const img = image(decodeURIComponent(src), where);
    return img ? `<img src="${img.path}" alt="${alt}" title="${escape(img.credit)}">` : "";
  }).replace(/<p>\s*<\/p>/g, "").replace(/\n+/g, "\n").trim();
}

function document(file) {
  const [, head, body] = readFileSync(file, "utf8").match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/) ?? [];
  if (!head) throw new Error("no front matter");
  return { ...parse(head), body };
}

const pick = (value, locale) => (value && typeof value === "object" ? value[locale] : value) ?? "";
const lines = (v) => (Array.isArray(v) ? v.join("\n") : (v ?? ""));
const sources = (list = []) => list.filter((s) => /^https?:\/\//.test(s.url ?? "")).map((s) => ({
  title: s.title ?? s.url, url: s.url, publisher: s.publisher ?? "", language: s.language ?? "", claim: s.claim ?? "", published_on: String(s.published ?? ""),
  verified_on: /^\d{4}-\d{2}-\d{2}$/.test(s.verified ?? "") ? s.verified : null, status: s.status ?? "verified", notes: s.notes ?? "", is_public: Boolean(s.public),
}));
const LIMITS = { title: 200, name: 120, excerpt: 500, summary: 400, seo_title: 120, seo_description: 320, cover_alt: 300, whatsapp_message: 500, best_season: 400, road_conditions: 1000, start_location: 160 };

function folder(kind) {
  const base = path.join(root, kind);
  if (!existsSync(base)) return [];
  return readdirSync(base).sort().flatMap((key) => {
    const dir = path.join(base, key);
    if (!statSync(dir).isDirectory()) return [];
    const missing = ["meta.json", ...LOCALES.map((l) => `${l}.md`)].filter((f) => !existsSync(path.join(dir, f)));
    if (missing.length) return void problems.push(`${kind}/${key}: not finished (${missing.join(", ")})`) ?? [];
    const meta = JSON.parse(readFileSync(path.join(dir, "meta.json"), "utf8"));
    const translations = Object.fromEntries(LOCALES.map((l) => {
      const where = `${kind}/${key}/${l}.md`;
      const d = document(path.join(dir, `${l}.md`));
      const common = {
        slug: d.slug ?? key, body: toHtml(d.body, where), faqs: (d.faqs ?? []).map(({ q, a }) => ({ q, a })), cover_alt: d.cover_alt ?? "",
        whatsapp_message: (d.whatsapp_message ?? "").trim(), seo_title: d.seo_title ?? "", seo_description: d.meta_description ?? "",
      };
      const t = kind === "articles"
        ? { ...common, title: d.title, excerpt: d.summary ?? "" }
        : { ...common, name: d.name ?? d.title, summary: d.summary ?? "", tips: lines(d.tips ?? pick(meta.tips, l)), best_season: pick(meta.best_season, l), road_conditions: pick(meta.road_conditions, l), start_location: pick(meta.start_point, l) };
      for (const [f, max] of Object.entries(LIMITS)) if (t[f]?.length > max) problems.push(`${where}: ${f} is ${t[f].length} characters, the limit is ${max}`);
      return [l, t];
    }));
    const cover = image(meta.cover ?? meta.cover_image, `${kind}/${key}`);
    const shared = {
      key, cover, reviewStatus: meta.review_status ?? "draft", lastVerified: meta.last_verified ?? null, sources: sources(meta.sources), translations,
      relatedVehicles: meta.related_vehicles ?? [],
      gallery: (meta.gallery ?? []).flatMap((g) => {
        const img = image(g, `${kind}/${key}`);
        const alt = (typeof g === "object" && g.alt) || img?.alt;
        return img && alt ? [{ ...img, alt: Object.fromEntries(LOCALES.map((l) => [l, pick(alt, l)])) }] : [];
      }),
    };
    if (kind === "articles") return [{ ...shared, category: meta.category, tags: meta.tags ?? [], relatedArticles: meta.related_articles ?? [], relatedDestinations: meta.related_destinations ?? [] }];
    const [lat, lng] = Array.isArray(meta.coordinates) ? meta.coordinates : [meta.coordinates?.lat ?? null, meta.coordinates?.lng ?? meta.coordinates?.lon ?? null];
    return [{ ...shared, latitude: lat, longitude: lng, mapsUrl: https(meta.maps_url), distanceKm: meta.distance_km ?? null, durationMinutes: meta.duration_min ?? null, distanceSource: https(meta.route_source), vehicleCategories: meta.vehicle_categories ?? [], featured: Boolean(meta.featured) }];
  });
}

const articles = folder("articles");
const destinations = folder("destinations");
const faq = json("faq/faq.json", []).map((f) => ({
  key: f.key, category: f.category, reviewStatus: f.review_status ?? "draft", featured: Boolean(f.featured),
  translations: Object.fromEntries(LOCALES.map((l) => [l, { question: f[l]?.q ?? "", answer: f[l]?.a ?? "" }])),
}));
const tags = json("tags.json", []);

// Links inside texts must lead to something that exists.
const keys = { article: new Set(articles.map((a) => a.key)), destination: new Set(destinations.map((d) => d.key)) };
for (const item of [...articles, ...destinations]) for (const [l, t] of Object.entries(item.translations))
  for (const [, scheme, key] of t.body.matchAll(/href="(article|destination):([^"]*)"/g)) if (!keys[scheme].has(key)) problems.push(`${item.key}/${l}: link to ${scheme}:${key}, which is not ready (shown as plain text)`);

mkdirSync(OUT, { recursive: true });
mkdirSync(IMAGES, { recursive: true });
for (const [name, data] of Object.entries({ articles, destinations, faq, tags })) writeFileSync(path.join(OUT, `${name}.json`), `${JSON.stringify(data, null, 1)}\n`);
await Promise.all([...usedImages].map(async (file) => {
  const target = path.join(IMAGES, `${path.parse(file).name}.webp`);
  await sharp(path.join(root, "images", file)).rotate().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 74 }).toFile(target);
}));

console.log(`${articles.length} articles, ${destinations.length} destinations, ${faq.length} questions, ${tags.length} tags, ${usedImages.size} photos`);
if (problems.length) console.log(`\n${problems.length} notes:\n${problems.map((p) => `- ${p}`).join("\n")}`);
