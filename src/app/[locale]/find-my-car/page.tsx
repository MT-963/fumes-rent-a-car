import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FindMyCar } from "@/components/find/find-my-car";
import { PageHero } from "@/components/site/page-hero";
import { vehicleLabels } from "@/components/vehicles/labels";
import { getCategoryNames, getSiteSettings, getVehicles } from "@/lib/data/public";
import { getDictionary } from "@/lib/i18n";
import { isLocale } from "@/lib/i18n/config";
import { breadcrumbLd, buildMetadata, getSiteUrl, jsonLd } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/find-my-car">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale).content.find;
  return buildMetadata({ locale, path: "/find-my-car", title: t.title, description: t.description });
}

export default async function FindMyCarPage({ params }: PageProps<"/[locale]/find-my-car">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const { find: t, whatsapp } = dict.content;
  const [vehicles, categories, settings, siteUrl] = await Promise.all([getVehicles(locale), getCategoryNames(locale), getSiteSettings(), getSiteUrl()]);
  return (
    <>
      <PageHero title={t.title} description={t.description} />
      <section className="bg-white py-14 md:py-20">
        <div className="container-x">
          <FindMyCar vehicles={vehicles} locale={locale} labels={vehicleLabels(dict, categories)} whatsappNumber={settings.contact.whatsappNumber} t={t} messages={{ findResult: whatsapp.findResult, findNone: whatsapp.findNone }} />
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumbLd(siteUrl, [{ name: dict.nav.home, path: `/${locale}` }, { name: t.title, path: `/${locale}/find-my-car` }]))} />
    </>
  );
}
