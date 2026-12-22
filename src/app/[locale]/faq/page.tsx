import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FaqExplorer } from "@/components/content/faq-explorer";
import { WhatsAppBand } from "@/components/content/whatsapp-band";
import { PageHero } from "@/components/site/page-hero";
import { getContentCategories, getFaqs } from "@/lib/data/content";
import { getSiteSettings } from "@/lib/data/public";
import { getDictionary } from "@/lib/i18n";
import { isLocale } from "@/lib/i18n/config";
import { breadcrumbLd, buildMetadata, faqLd, getSiteUrl, jsonLd } from "@/lib/seo";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export async function generateMetadata({ params }: PageProps<"/[locale]/faq">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale).content.faq;
  return buildMetadata({ locale, path: "/faq", title: t.title, description: t.description });
}

export default async function FaqPage({ params }: PageProps<"/[locale]/faq">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const { faq: t, common, whatsapp } = dict.content;
  const [faqs, categories, settings, siteUrl] = await Promise.all([getFaqs(locale), getContentCategories("faq", locale), getSiteSettings(), getSiteUrl()]);
  if (!faqs.length) notFound();
  return (
    <>
      <PageHero title={t.title} description={t.description} />
      <section className="bg-white py-14 md:py-20">
        <div className="container-x"><FaqExplorer faqs={faqs} categories={categories} locale={locale} t={t} common={common} /></div>
      </section>
      <WhatsAppBand title={t.ctaTitle} text={t.ctaText} label={dict.contactPage.whatsappButton} href={buildWhatsAppUrl(settings.contact.whatsappNumber, whatsapp.faq)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(faqLd(faqs.map((f) => ({ q: f.question, a: f.answer }))))} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumbLd(siteUrl, [{ name: dict.nav.home, path: `/${locale}` }, { name: t.title, path: `/${locale}/faq` }]))} />
    </>
  );
}
