import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GalleryGrid } from "@/components/content/gallery-grid";
import { getContentCategories, getGallery } from "@/lib/data/content";
import { WhatsAppBand } from "@/components/content/whatsapp-band";
import { PageHero } from "@/components/site/page-hero";
import { getSiteSettings } from "@/lib/data/public";
import { getDictionary } from "@/lib/i18n";
import { isLocale, localeMeta } from "@/lib/i18n/config";
import { breadcrumbLd, buildMetadata, getSiteUrl, jsonLd } from "@/lib/seo";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export async function generateMetadata({ params }: PageProps<"/[locale]/gallery">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale).content.gallery;
  return buildMetadata({ locale, path: "/gallery", title: t.title, description: t.description });
}

export default async function GalleryPage({ params }: PageProps<"/[locale]/gallery">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const { gallery: t, common, whatsapp, blog } = dict.content;
  const [all, categories, settings, siteUrl] = await Promise.all([getGallery(locale), getContentCategories("gallery", locale), getSiteSettings(), getSiteUrl()]);
  const items = all.filter((g) => g.categoryId);
  if (!items.length) notFound();
  return (
    <>
      <PageHero title={t.title} description={t.description} />
      <section className="bg-white py-14 md:py-20">
        <div className="container-x"><GalleryGrid items={items} categories={categories} allLabel={common.all} t={t} creditLabel={common.photo} rtl={localeMeta[locale].dir === "rtl"} /></div>
      </section>
      <WhatsAppBand title={blog.ctaTitle} text={blog.ctaText} label={dict.common.inquire} href={buildWhatsAppUrl(settings.contact.whatsappNumber, whatsapp.gallery)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumbLd(siteUrl, [{ name: dict.nav.home, path: `/${locale}` }, { name: t.title, path: `/${locale}/gallery` }]))} />
    </>
  );
}
