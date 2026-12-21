import type { MetadataRoute } from "next";
import { locales } from "@/lib/i18n/config";
import { getActiveVehicleSlugs } from "@/lib/data/public";
import { getSiteUrl } from "@/lib/seo";

export const dynamic = "force-static";
export const revalidate = 3600;

const STATIC_PATHS = ["", "/vehicles", "/about", "/contact", "/privacy", "/terms"];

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

  return [
    ...STATIC_PATHS.flatMap((p) => entry(p, undefined, p === "" ? 1 : p === "/vehicles" ? 0.9 : 0.5)),
    ...vehicles.flatMap((v) => entry(`/vehicles/${v.slug}`, v.updatedAt, 0.8)),
  ];
}
