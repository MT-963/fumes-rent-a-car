import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ArticleView } from "@/components/content/article-view";
import { getPost, getPosts } from "@/lib/data/content";
import { isLocale } from "@/lib/i18n/config";
import { buildMetadata } from "@/lib/seo";

/** The rest are rendered on their first visit. */
export async function generateStaticParams({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) return [];
  return getPosts(params.locale).then((list) => list.map(({ slug }) => ({ slug })), () => []);
}

export async function generateMetadata({ params }: PageProps<"/[locale]/blog/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const found = isLocale(locale) ? await getPost(locale, slug) : null;
  if (!isLocale(locale) || !found || "redirect" in found) return { robots: { index: false } };
  const { view } = found;
  return buildMetadata({
    locale, path: `/blog/${view.slug}`, paths: view.paths,
    title: view.seoTitle || view.title, description: view.seoDescription || view.excerpt, image: view.ogImageUrl ?? view.coverUrl,
    article: { publishedTime: view.publishedAt, modifiedTime: view.updatedAt, section: view.category?.name },
  });
}

export default async function Page({ params }: PageProps<"/[locale]/blog/[slug]">) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const found = await getPost(locale, slug);
  if (!found) notFound();
  if ("redirect" in found) redirect(found.redirect);
  return <ArticleView post={found.view} locale={locale} />;
}
