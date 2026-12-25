import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import { getCategoryNames, getSiteSettings, getVehicles } from "@/lib/data/public";
import { buildMetadata, getSiteUrl, jsonLd } from "@/lib/seo";
import { PageHero } from "@/components/site/page-hero";
import { RequestBar } from "@/components/inquiry/request-bar";
import { FLEET_ANCHOR } from "@/lib/inquiry/state";
import { FleetExplorer } from "@/components/vehicles/fleet-explorer";
import { vehicleLabels } from "@/components/vehicles/labels";
import { FleetGridSkeleton } from "@/components/vehicles/fleet-skeleton";

export async function generateMetadata({ params }: PageProps<"/[locale]/vehicles">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return buildMetadata({ locale, path: "/vehicles", title: dict.meta.fleetTitle, description: dict.meta.fleetDescription });
}

export default async function FleetPage({ params }: PageProps<"/[locale]/vehicles">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const [vehicles, settings, siteUrl, categories] = await Promise.all([
    getVehicles(locale),
    getSiteSettings(),
    getSiteUrl(),
    getCategoryNames(locale),
  ]);

  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: dict.meta.fleetTitle,
    itemListElement: vehicles.map((v, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${siteUrl}/${locale}/vehicles/${v.slug}`,
      name: v.name,
    })),
  };

  return (
    <>
      <PageHero eyebrow={dict.fleet.eyebrow} title={dict.fleet.title} description={dict.fleet.description} />
      <section id={FLEET_ANCHOR} className="scroll-mt-16 bg-soft pb-12 md:pb-16 lg:scroll-mt-20">
        <RequestBar />
        <div className="container-x pt-8 md:pt-10">
          <Suspense fallback={<FleetGridSkeleton />}>
            <FleetExplorer
              vehicles={vehicles}
              locale={locale}
              labels={vehicleLabels(dict, categories)}
              t={dict.fleet}
              whatsappNumber={settings.contact.whatsappNumber}
              whatsappMessage={dict.whatsapp.fleet}
            />
          </Suspense>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(itemList)} />
    </>
  );
}
