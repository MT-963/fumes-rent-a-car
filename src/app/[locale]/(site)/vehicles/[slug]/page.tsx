import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Check } from "lucide-react";
import { isLocale, localeMeta } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import { fmt, formatPrice } from "@/lib/i18n/format";
import { luggageText } from "@/lib/vehicles/luggage";
import { getActiveVehicleSlugs, getCategoryNames, getSiteSettings, getVehicleBySlug, getVehicles } from "@/lib/data/public";
import { buildMetadata, getSiteUrl, jsonLd } from "@/lib/seo";
import { buildWhatsAppUrl, vehicleWhatsAppMessage } from "@/lib/whatsapp";
import { VehicleGallery } from "@/components/vehicles/vehicle-gallery";
import { VehicleCard } from "@/components/vehicles/vehicle-card";
import { vehicleLabels } from "@/components/vehicles/labels";
import { SelectVehicleButton } from "@/components/inquiry/select-vehicle-button";
import { CompareButton } from "@/components/compare/compare-button";
import { Reveal } from "@/components/site/reveal";
import { WhatsAppIcon } from "@/components/icons/brand";
import { buttonClasses } from "@/components/ui/button";
import type { VehicleView } from "@/lib/data/types";

export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    const slugs = await getActiveVehicleSlugs();
    return slugs.map(({ slug }) => ({ slug }));
  } catch {
    return []; // rendered on demand if the database is unreachable at build time
  }
}

export async function generateMetadata({ params }: PageProps<"/[locale]/vehicles/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const vehicle = await getVehicleBySlug(locale, slug);
  if (!vehicle) return { title: "404", robots: { index: false } };
  const dict = getDictionary(locale);
  const description =
    vehicle.description?.slice(0, 160) || fmt(dict.meta.vehicleDescription, { vehicle: vehicle.name });
  return buildMetadata({
    locale,
    path: `/vehicles/${vehicle.slug}`,
    title: vehicle.modelYear ? `${vehicle.name} ${vehicle.modelYear}` : vehicle.name,
    description,
    image: vehicle.primaryImage?.url,
  });
}

function similarVehicles(all: VehicleView[], current: VehicleView, limit = 3) {
  const score = (v: VehicleView) =>
    (v.category && v.category === current.category ? 3 : 0) +
    (v.transmission && v.transmission === current.transmission ? 1 : 0) +
    (v.fuelType && v.fuelType === current.fuelType ? 1 : 0) +
    (v.isFeatured ? 0.5 : 0);
  return all
    .filter((v) => v.id !== current.id)
    .sort((a, b) => score(b) - score(a) || a.displayOrder - b.displayOrder)
    .slice(0, limit);
}

export default async function VehicleDetailPage({ params }: PageProps<"/[locale]/vehicles/[slug]">) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const [vehicle, all, settings, siteUrl, categories] = await Promise.all([
    getVehicleBySlug(locale, slug),
    getVehicles(locale),
    getSiteSettings(),
    getSiteUrl(),
    getCategoryNames(locale),
  ]);
  if (!vehicle) notFound();

  const dict = getDictionary(locale);
  const labels = vehicleLabels(dict, categories);
  const t = dict.vehicle;
  const waUrl = buildWhatsAppUrl(settings.contact.whatsappNumber, vehicleWhatsAppMessage(dict, vehicle.name));
  const similar = similarVehicles(all, vehicle);

  // Only specifications that exist in the database are shown.
  const specs = [
    { label: t.brand, value: vehicle.brand },
    { label: t.model, value: vehicle.model },
    vehicle.modelYear != null && { label: t.year, value: String(vehicle.modelYear), ltr: true },
    vehicle.availability && { label: dict.availability.label, value: dict.availability[vehicle.availability] },
    vehicle.category && { label: t.category, value: categories[vehicle.category] },
    vehicle.transmission && { label: t.transmission, value: dict.transmissions[vehicle.transmission] },
    vehicle.fuelType && { label: t.fuel, value: dict.fuels[vehicle.fuelType] },
    vehicle.passengerCapacity != null && { label: t.passengers, value: fmt(t.passengersValue, { n: vehicle.passengerCapacity }) },
    vehicle.doors != null && { label: t.doors, value: String(vehicle.doors) },
    luggageText(vehicle, t) && { label: t.luggage, value: luggageText(vehicle, t)! },
    vehicle.airConditioning != null && { label: t.airConditioning, value: vehicle.airConditioning ? t.yes : t.no },
  ].filter(Boolean) as { label: string; value: string; ltr?: boolean }[];

  const productLd = {
    "@context": "https://schema.org",
    "@type": "Car",
    name: vehicle.name,
    brand: { "@type": "Brand", name: vehicle.brand },
    model: vehicle.model,
    url: `${siteUrl}/${locale}/vehicles/${vehicle.slug}`,
    ...(vehicle.modelYear ? { vehicleModelDate: String(vehicle.modelYear) } : {}),
    ...(vehicle.description ? { description: vehicle.description } : {}),
    ...(vehicle.images.length ? { image: vehicle.images.map((i) => new URL(i.url, siteUrl).href) } : {}),
    ...(vehicle.passengerCapacity ? { seatingCapacity: vehicle.passengerCapacity } : {}),
    ...(vehicle.doors ? { numberOfDoors: vehicle.doors } : {}),
    ...(vehicle.transmission ? { vehicleTransmission: dict.transmissions[vehicle.transmission] } : {}),
    ...(vehicle.fuelType ? { fuelType: dict.fuels[vehicle.fuelType] } : {}),
    ...(vehicle.dailyPrice != null
      ? {
          offers: {
            "@type": "Offer",
            priceCurrency: vehicle.currency,
            price: vehicle.dailyPrice,
            businessFunction: "http://purl.org/goodrelations/v1#LeaseOut",
            priceSpecification: {
              "@type": "UnitPriceSpecification",
              price: vehicle.dailyPrice,
              priceCurrency: vehicle.currency,
              unitCode: "DAY",
            },
          },
        }
      : {}),
  };
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: dict.common.home, item: `${siteUrl}/${locale}` },
      { "@type": "ListItem", position: 2, name: dict.nav.fleet, item: `${siteUrl}/${locale}/vehicles` },
      { "@type": "ListItem", position: 3, name: vehicle.name, item: `${siteUrl}/${locale}/vehicles/${vehicle.slug}` },
    ],
  };

  return (
    <>
      <div data-track={`vehicle:${vehicle.slug}`} className="bg-white pt-16 lg:pt-20" />
      <section className="bg-white pt-8 pb-20 md:pt-12 md:pb-28">
        <div className="container-x">
          <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-sm text-muted">
            <Link href={`/${locale}/vehicles`} className="inline-flex min-h-11 items-center gap-2 font-semibold text-coal hover:underline">
              <ArrowLeft className="flip-rtl size-4" />
              {dict.common.backToFleet}
            </Link>
          </nav>

          <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="min-w-0 lg:col-span-7">
              <VehicleGallery
                images={vehicle.images}
                vehicleName={vehicle.name}
                rtl={localeMeta[locale].dir === "rtl"}
                labels={{
                  noImage: t.noImage,
                  openFullscreen: t.openFullscreen,
                  closeViewer: t.closeViewer,
                  next: t.next,
                  previous: t.previous,
                  imageCounter: t.imageCounter,
                  imageAlt: t.imageAlt,
                }}
              />
            </div>

            <aside className="min-w-0 lg:col-span-5">
              <div className="lg:sticky lg:top-32">
                <p className="text-xs font-semibold text-muted">
                  {vehicle.brand}
                  {vehicle.category && <span> · {categories[vehicle.category]}</span>}
                </p>
                <h1 className="font-display mt-3 text-4xl md:text-5xl">{vehicle.name}</h1>
                {vehicle.modelYear != null && (
                  <p className="mt-3 text-lg text-muted">
                    {t.year}: <span dir="ltr">{vehicle.modelYear}</span>
                  </p>
                )}

                {vehicle.dailyPrice != null && (
                  <div className="mt-8 border-y border-coal/12 py-6">
                    <p className="text-xs font-semibold text-muted">{t.dailyPrice}</p>
                    <p className="mt-2">
                      <span className="text-4xl font-semibold" dir="ltr">
                        {formatPrice(vehicle.dailyPrice, vehicle.currency, locale)}
                      </span>
                      <span className="ms-2 text-muted">{dict.common.perDay}</span>
                    </p>
                    <p className="mt-2 text-sm text-muted">{t.priceNote}</p>
                  </div>
                )}

                <div className="mt-8 border border-coal/12 bg-soft p-6 text-coal md:p-8">
                  <p className="text-lg font-semibold">{t.inquireTitle}</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{t.inquireText}</p>
                  <SelectVehicleButton slug={vehicle.slug} name={vehicle.name} className="mt-6 h-14 w-full bg-gold text-[0.95rem] text-ink hover:bg-gold-soft" />
                  <a href={waUrl} target="_blank" rel="noopener noreferrer" className={buttonClasses("line", "lg", "mt-3 h-12 w-full px-4 text-sm")}>
                    <WhatsAppIcon className="size-5" />
                    {dict.inquiry.select.quickAsk}
                  </a>
                  <CompareButton slug={vehicle.slug} name={vehicle.name} labels={labels.compare} className="mt-3" />
                </div>
              </div>
            </aside>
          </div>

          <div className="mt-16 grid gap-14 lg:grid-cols-12 lg:gap-14">
            <div className="space-y-14 lg:col-span-7">
              {vehicle.description && (
                <Reveal>
                  <h2 className="eyebrow">{t.overview}</h2>
                  <div className="prose-fumes mt-6 text-lg text-muted">
                    {vehicle.description.split(/\n{2,}/).map((p, i) => (
                      <p key={i} className="whitespace-pre-line">{p}</p>
                    ))}
                  </div>
                </Reveal>
              )}
              {vehicle.features.length > 0 && (
                <Reveal>
                  <h2 className="eyebrow">{t.features}</h2>
                  <ul className="mt-6 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                    {vehicle.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-3 border-b border-coal/12 pb-3">
                        <Check className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              )}
            </div>
            <Reveal className="lg:col-span-5">
              <h2 className="eyebrow">{t.specs}</h2>
              <dl className="mt-6 divide-y divide-coal/12 border-y border-coal/12">
                {specs.map((s) => (
                  <div key={s.label} className="flex items-center justify-between gap-6 py-4">
                    <dt className="text-muted">{s.label}</dt>
                    <dd className="text-end font-semibold" dir={s.ltr ? "ltr" : undefined}>{s.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </div>
      </section>

      {similar.length > 0 && (
        <section className="bg-soft py-20 md:py-28">
          <div className="container-x">
            <div className="flex items-end justify-between gap-6">
              <h2 className="font-display text-3xl md:text-4xl">{t.similar}</h2>
              <Link href={`/${locale}/vehicles`} className={buttonClasses("line", "sm", "hidden sm:inline-flex")}>
                {dict.common.viewAll}
              </Link>
            </div>
            <ul className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {similar.map((v) => (
                <li key={v.id}>
                  <VehicleCard vehicle={v} locale={locale} labels={labels} whatsappNumber={settings.contact.whatsappNumber} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Sticky mobile inquiry bar */}
      <div className="h-20 lg:hidden" aria-hidden />
      <div data-inquiry-bar className="fixed inset-x-0 bottom-0 z-30 border-t border-coal/12 bg-white/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
        <div className="flex gap-2">
          <SelectVehicleButton slug={vehicle.slug} name={vehicle.name} className="h-14 flex-1 bg-gold text-[0.95rem] text-ink hover:bg-gold-soft" />
          <a href={waUrl} target="_blank" rel="noopener noreferrer" aria-label={dict.inquiry.select.quickAsk} title={dict.inquiry.select.quickAsk} className={buttonClasses("line", "lg", "w-14 px-0")}>
            <WhatsAppIcon className="size-6" />
          </a>
        </div>
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(productLd)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumbLd)} />
    </>
  );
}
