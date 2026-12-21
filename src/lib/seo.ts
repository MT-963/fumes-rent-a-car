import "server-only";
import type { Metadata } from "next";
import { locales, localeMeta, type Locale } from "@/lib/i18n/config";
import { getSiteSettings, assetUrl } from "@/lib/data/public";

export async function getSiteUrl(): Promise<string> {
  const settings = await getSiteSettings();
  const fromSettings = settings.seo.siteUrl;
  const fromEnv =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "");
  return (fromSettings || fromEnv || "http://localhost:3000").replace(/\/+$/, "");
}

type BuildArgs = {
  locale: Locale;
  /** Path after the locale, e.g. "/vehicles/renault-duster" ("" for home) */
  path: string;
  title?: string;
  description?: string;
  image?: string | null;
  noIndex?: boolean;
};

/** Canonical, hreflang alternates, Open Graph and Twitter metadata for a page. */
export async function buildMetadata({ locale, path, title, description, image, noIndex }: BuildArgs): Promise<Metadata> {
  const settings = await getSiteSettings();
  const siteUrl = await getSiteUrl();
  const siteTitle = settings.seo.title[locale] || settings.general.companyName;
  const desc = description || settings.seo.description[locale] || undefined;
  const ogImage = image || assetUrl(settings.seo.ogImagePath) || assetUrl(settings.general.heroImagePath);

  const languages: Record<string, string> = {};
  for (const l of locales) languages[l] = `${siteUrl}/${l}${path}`;
  languages["x-default"] = `${siteUrl}/${settings.general.defaultLocale}${path}`;

  const fullTitle = title ? `${title} | ${settings.general.companyName}` : siteTitle;

  return {
    metadataBase: new URL(siteUrl),
    title: { absolute: fullTitle },
    description: desc,
    alternates: { canonical: `${siteUrl}/${locale}${path}`, languages },
    openGraph: {
      type: "website",
      siteName: settings.general.companyName,
      title: fullTitle,
      description: desc,
      url: `${siteUrl}/${locale}${path}`,
      locale: localeMeta[locale].ogLocale,
      alternateLocale: locales.filter((l) => l !== locale).map((l) => localeMeta[l].ogLocale),
      images: ogImage ? [{ url: ogImage, width: 1200, height: 630, alt: fullTitle }] : undefined,
    },
    twitter: {
      card: ogImage ? "summary_large_image" : "summary",
      title: fullTitle,
      description: desc,
      images: ogImage ? [ogImage] : undefined,
    },
    robots: noIndex ? { index: false, follow: false } : { index: true, follow: true },
  };
}

/** Serialises JSON-LD safely for a <script> tag. */
export function jsonLd(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
