import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DestinationCard } from "@/components/content/destination-card";
import { Reveal } from "@/components/site/reveal";
import { getDestinations } from "@/lib/data/content";
import { WhatsAppBand } from "@/components/content/whatsapp-band";
import { PageHero } from "@/components/site/page-hero";
import { getSiteSettings } from "@/lib/data/public";
import { getDictionary } from "@/lib/i18n";
import { isLocale } from "@/lib/i18n/config";
import { breadcrumbLd, buildMetadata, getSiteUrl, jsonLd } from "@/lib/seo";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export async function generateMetadata({ params }: PageProps<"/[locale]/destinations">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale).content.destinations;
  return buildMetadata({ locale, path: "/destinations", title: t.title, description: t.description });
}

export default async function DestinationsPage({ params }: PageProps<"/[locale]/destinations">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const { destinations: t, whatsapp, blog } = dict.content;
  const [destinations, settings, siteUrl] = await Promise.all([getDestinations(locale), getSiteSettings(), getSiteUrl()]);
  if (!destinations.length) notFound();
  return (
    <>
      <PageHero title={t.title} description={t.description} />
      <section className="bg-white py-14 md:py-20">
        <ul className="container-x grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {destinations.map((d, i) => (
            <Reveal as="li" key={d.id} delay={(i % 3) * 0.06}><DestinationCard destination={d} locale={locale} t={t} as="h2" priority={i < 3} /></Reveal>
          ))}
        </ul>
      </section>
      <WhatsAppBand title={blog.ctaTitle} text={blog.ctaText} label={dict.common.inquire} href={buildWhatsAppUrl(settings.contact.whatsappNumber, whatsapp.destinations)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumbLd(siteUrl, [{ name: dict.nav.home, path: `/${locale}` }, { name: t.title, path: `/${locale}/destinations` }]))} />
    </>
  );
}
