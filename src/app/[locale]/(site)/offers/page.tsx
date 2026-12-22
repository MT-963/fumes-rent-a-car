import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OfferCard } from "@/components/content/offer-card";
import { PageHero } from "@/components/site/page-hero";
import { getOffers } from "@/lib/data/content";
import { getSiteSettings, getVehicles } from "@/lib/data/public";
import { getDictionary } from "@/lib/i18n";
import { isLocale } from "@/lib/i18n/config";
import { breadcrumbLd, buildMetadata, getSiteUrl, jsonLd } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/offers">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale).content.offers;
  return buildMetadata({ locale, path: "/offers", title: t.title, description: t.description });
}

export default async function OffersPage({ params }: PageProps<"/[locale]/offers">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const t = dict.content.offers;
  const [offers, vehicles, settings, siteUrl] = await Promise.all([getOffers(locale), getVehicles(locale), getSiteSettings(), getSiteUrl()]);
  if (!offers.length) notFound();
  return (
    <>
      <PageHero title={t.title} description={t.description} />
      <section className="bg-white py-14 md:py-20">
        <div className="container-x space-y-16">
          {offers.map((o) => <OfferCard key={o.id} offer={o} vehicles={vehicles} locale={locale} dict={dict} whatsappNumber={settings.contact.whatsappNumber} as="h2" />)}
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumbLd(siteUrl, [{ name: dict.nav.home, path: `/${locale}` }, { name: t.title, path: `/${locale}/offers` }]))} />
    </>
  );
}
