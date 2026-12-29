import "server-only";
import type { Metadata } from "next";
import { locales, localeMeta, type Locale } from "@/lib/i18n/config";
import { INTERNATIONAL_LOCALE } from "@/lib/i18n/negotiate";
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
  /** Addresses of the languages this page exists in, when they differ from `path`. */
  paths?: Partial<Record<Locale, string>>;
  article?: { publishedTime?: string | null; modifiedTime?: string; section?: string };
};

/** Canonical, hreflang alternates, Open Graph and Twitter metadata for a page. */
export async function buildMetadata({ locale, path, title, description, image, noIndex, paths, article }: BuildArgs): Promise<Metadata> {
  const settings = await getSiteSettings();
  const siteUrl = await getSiteUrl();
  const siteTitle = settings.seo.title[locale] || settings.general.companyName;
  const desc = description || settings.seo.description[locale] || undefined;
  const absolute = (url: string) => (url.startsWith("/") ? `${siteUrl}${url}` : url);
  const ogImage = (image && absolute(image)) || assetUrl(settings.seo.ogImagePath) || `${siteUrl}/brand/og-default.png`;

  const languages: Record<string, string> = {};
  for (const l of locales) {
    const own = paths ? paths[l] : path;
    if (own !== undefined) languages[l] = `${siteUrl}/${l}${own}`;
  }
  // For people whose language the site does not have, as in src/proxy.ts.
  languages["x-default"] = languages[INTERNATIONAL_LOCALE] ?? languages[settings.general.defaultLocale] ?? Object.values(languages)[0];

  const fullTitle = title ? `${title} | ${settings.general.companyName}` : siteTitle;

  return {
    metadataBase: new URL(siteUrl),
    title: { absolute: fullTitle },
    description: desc,
    alternates: { canonical: `${siteUrl}/${locale}${path}`, languages },
    openGraph: {
      ...(article
        ? { type: "article" as const, publishedTime: article.publishedTime ?? undefined, modifiedTime: article.modifiedTime, section: article.section }
        : { type: "website" as const }),
      siteName: settings.general.companyName,
      title: fullTitle,
      description: desc,
      url: `${siteUrl}/${locale}${path}`,
      locale: localeMeta[locale].ogLocale,
      alternateLocale: locales.filter((l) => l !== locale && languages[l]).map((l) => localeMeta[l].ogLocale),
      images: [{ url: ogImage, alt: fullTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: desc,
      images: [ogImage],
    },
    robots: noIndex ? { index: false, follow: false } : { index: true, follow: true },
  };
}

/** Serialises JSON-LD safely for a <script> tag. */
export function jsonLd(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}

/** Breadcrumb structured data. Paths include the locale, e.g. "/tr/blog". */
export function breadcrumbLd(siteUrl: string, items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${siteUrl}${it.path}` })),
  };
}

export function faqLd(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}
