import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogExplorer } from "@/components/content/blog-explorer";
import { postSummary } from "@/components/content/post-card";
import { getContentCategories, getPosts } from "@/lib/data/content";
import { WhatsAppBand } from "@/components/content/whatsapp-band";
import { PageHero } from "@/components/site/page-hero";
import { getSiteSettings } from "@/lib/data/public";
import { getDictionary } from "@/lib/i18n";
import { isLocale } from "@/lib/i18n/config";
import { breadcrumbLd, buildMetadata, getSiteUrl, jsonLd } from "@/lib/seo";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export async function generateMetadata({ params }: PageProps<"/[locale]/blog">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale).content.blog;
  return buildMetadata({ locale, path: "/blog", title: t.title, description: t.description });
}

export default async function BlogPage({ params }: PageProps<"/[locale]/blog">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const { blog: t, common, whatsapp } = dict.content;
  const [posts, categories, settings, siteUrl] = await Promise.all([getPosts(locale), getContentCategories("blog", locale), getSiteSettings(), getSiteUrl()]);
  if (!posts.length) notFound();
  return (
    <>
      <PageHero title={t.title} description={t.description} />
      <section className="bg-white py-14 md:py-20">
        <div className="container-x"><BlogExplorer posts={posts.map(postSummary)} categories={categories} locale={locale} t={t} common={common} /></div>
      </section>
      <WhatsAppBand title={t.ctaTitle} text={t.ctaText} label={dict.common.inquire} href={buildWhatsAppUrl(settings.contact.whatsappNumber, whatsapp.blog)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumbLd(siteUrl, [{ name: dict.nav.home, path: `/${locale}` }, { name: t.title, path: `/${locale}/blog` }]))} />
    </>
  );
}
