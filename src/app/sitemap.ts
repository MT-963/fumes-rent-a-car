import type { MetadataRoute } from "next";
import { defaultLocale, locales, type Locale } from "@/lib/i18n/config";
import { getDestinations, getPosts, getSections, type LocalePaths } from "@/lib/data/content";
import { getActiveVehicleSlugs } from "@/lib/data/public";
import { getSiteUrl } from "@/lib/seo";

export const dynamic = "force-static";
export const revalidate = 86400;

const STATIC_PATHS = ["", "/vehicles", "/find-my-car", "/compare", "/about", "/contact", "/privacy", "/terms"];
/** Index pages exist in a language only when something is published in it. */
const SECTION_PATHS = { services: "/services", destinations: "/destinations", blog: "/blog", faq: "/faq", gallery: "/gallery", offers: "/offers" } as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = await getSiteUrl();
  const vehicles = await getActiveVehicleSlugs().catch(() => []);

  const entry = (path: string, lastModified?: string, priority = 0.7): MetadataRoute.Sitemap[number][] =>
    locales.map((l) => ({
      url: `${siteUrl}/${l}${path}`,
      lastModified: lastModified ? new Date(lastModified) : undefined,
      changeFrequency: "weekly",
      priority,
      alternates: { languages: Object.fromEntries(locales.map((x) => [x, `${siteUrl}/${x}${path}`])) },
    }));

  const localized = (paths: LocalePaths, lastModified?: string, priority = 0.7): MetadataRoute.Sitemap[number][] => {
    const languages = Object.fromEntries(Object.entries(paths).map(([l, p]) => [l, `${siteUrl}/${l}${p}`]));
    return Object.values(languages).map((url) => ({
      url, lastModified: lastModified ? new Date(lastModified) : undefined, changeFrequency: "weekly", priority, alternates: { languages },
    }));
  };
  const sections = await Promise.all(locales.map((l) => getSections(l).catch(() => null)));
  // Every item carries the addresses of all its languages, so it is listed once per item.
  const unique = <T extends { id: string }>(lists: T[][]) => [...new Map(lists.flat().map((x) => [x.id, x])).values()];
  const each = <T,>(load: (l: Locale) => Promise<T[]>) => Promise.all([defaultLocale, ...locales].map((l) => load(l).catch(() => [])));
  const [posts, destinations] = await Promise.all([each(getPosts), each(getDestinations)]);

  return [
    ...STATIC_PATHS.flatMap((p) => entry(p, undefined, p === "" ? 1 : p === "/vehicles" ? 0.9 : 0.5)),
    ...vehicles.flatMap((v) => entry(`/vehicles/${v.slug}`, v.updatedAt, 0.8)),
    ...Object.entries(SECTION_PATHS).flatMap(([key, path]) =>
      localized(Object.fromEntries(locales.filter((_, i) => sections[i]?.[key as keyof typeof SECTION_PATHS]).map((l) => [l, path])), undefined, 0.7)),
    ...unique(destinations).flatMap((d) => localized(d.paths, d.updatedAt, 0.7)),
    ...unique(posts).flatMap((p) => localized(p.paths, p.updatedAt, 0.7)),
  ];
}
