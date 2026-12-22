import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { DestinationView } from "@/components/content/destination-view";
import { getDestination, getDestinations } from "@/lib/data/content";
import { isLocale } from "@/lib/i18n/config";
import { buildMetadata } from "@/lib/seo";

/** The rest are rendered on their first visit. */
export async function generateStaticParams({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) return [];
  return getDestinations(params.locale).then((list) => list.map(({ slug }) => ({ slug })), () => []);
}

export async function generateMetadata({ params }: PageProps<"/[locale]/destinations/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const found = isLocale(locale) ? await getDestination(locale, slug) : null;
  if (!isLocale(locale) || !found || "redirect" in found) return { robots: { index: false } };
  const { view } = found;
  return buildMetadata({
    locale, path: `/destinations/${view.slug}`, paths: view.paths,
    title: view.seoTitle || view.name, description: view.seoDescription || view.summary, image: view.coverUrl,
  });
}

export default async function Page({ params }: PageProps<"/[locale]/destinations/[slug]">) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const found = await getDestination(locale, slug);
  if (!found) notFound();
  if ("redirect" in found) redirect(found.redirect);
  return <DestinationView destination={found.view} locale={locale} />;
}
