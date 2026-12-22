import Image from "next/image";
import { ExternalLink, MapPin } from "lucide-react";
import { getDestinations, getGallery, getPosts, type DestinationView as Destination } from "@/lib/data/content";
import { getCategoryNames, getSiteSettings, getVehicles } from "@/lib/data/public";
import { renderBody } from "@/lib/content/render";
import { getDictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import { fmt } from "@/lib/i18n/format";
import { breadcrumbLd, faqLd, getSiteUrl, jsonLd } from "@/lib/seo";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { PageWhatsAppMessage } from "@/components/site/page-whatsapp";
import { buttonClasses } from "@/components/ui/button";
import { Accordion } from "./accordion";
import { Breadcrumbs } from "./breadcrumbs";
import { PhotoCredit } from "./credit";
import { DestinationCard, driveTime } from "./destination-card";
import { GalleryGrid } from "./gallery-grid";
import { PostCard } from "./post-card";
import { ShareLinks } from "./reading";
import { pickVehicles, RelatedSection, RelatedVehicles, SourceList } from "./related";
import { WhatsAppBand } from "./whatsapp-band";

export async function DestinationView({ destination: d, locale }: { destination: Destination; locale: Locale }) {
  const dict = getDictionary(locale);
  const { destinations: t, whatsapp, nav, common, blog } = dict.content;
  const [posts, destinations, vehicles, gallery, settings, categories, siteUrl] = await Promise.all([
    getPosts(locale), getDestinations(locale), getVehicles(locale), getGallery(locale), getSiteSettings(), getCategoryNames(locale), getSiteUrl(),
  ]);
  const number = settings.contact.whatsappNumber;
  const message = d.whatsappMessage || fmt(whatsapp.destination, { place: d.name });
  const whatsappUrl = buildWhatsAppUrl(number, message);
  const { html } = renderBody(d.body, { locale, posts, destinations, vehicles, whatsappUrl, creditLabel: common.photo });
  const photos = gallery.filter((g) => g.destinationId === d.id);
  const articles = posts.filter((p) => p.destinationIds.includes(d.id)).slice(0, 3);
  const others = destinations.filter((x) => x.id !== d.id).slice(0, 3);
  const mapUrl = d.mapsUrl ?? (d.latitude !== null && d.longitude !== null ? `https://www.google.com/maps/search/?api=1&query=${d.latitude},${d.longitude}` : null);

  // Only verified details exist in the database; empty ones are not shown.
  const facts = [
    d.distanceKm !== null && { label: t.distance, value: fmt(t.km, { n: Math.round(d.distanceKm) }), note: d.startLocation && fmt(t.from, { place: d.startLocation }) },
    d.durationMinutes && { label: t.duration, value: driveTime(d.durationMinutes, t), note: t.distanceNote },
    d.bestSeason && { label: t.season, value: d.bestSeason, note: "" },
    d.categories.length && { label: t.suitable, value: d.categories.map((c) => categories[c]).filter(Boolean).join(", "), note: "" },
  ].filter((f): f is { label: string; value: string; note: string } => Boolean(f && f.value));

  const path = `/${locale}${d.paths[locale]}`;
  const crumbs = [{ name: dict.nav.home, path: `/${locale}` }, { name: nav.explore, path: `/${locale}/destinations` }, { name: d.name, path }];
  const placeLd = {
    "@context": "https://schema.org", "@type": "TouristAttraction", name: d.name, description: d.summary, url: `${siteUrl}${path}`,
    ...(d.coverUrl ? { image: d.coverUrl.startsWith("/") ? `${siteUrl}${d.coverUrl}` : d.coverUrl } : {}),
    ...(d.latitude !== null && d.longitude !== null ? { geo: { "@type": "GeoCoordinates", latitude: d.latitude, longitude: d.longitude } } : {}),
    ...(mapUrl ? { hasMap: mapUrl } : {}),
  };

  return (
    <>
      <PageWhatsAppMessage message={message} />
      <article data-track={`destination:${d.key}`} className="bg-white pt-28 pb-16 md:pt-36 md:pb-24">
        <header className="container-x">
          <Breadcrumbs items={crumbs} label={nav.breadcrumb} />
          <div className="mt-10 grid items-end gap-6 md:mt-14 lg:grid-cols-12 lg:gap-14">
            <h1 className="font-display text-[length:var(--text-headline)] leading-[var(--text-headline--line-height)] text-balance lg:col-span-5">{d.name}</h1>
            <p className="text-lg leading-relaxed text-muted md:text-xl lg:col-span-7">{d.summary}</p>
          </div>
        </header>
        {d.coverUrl && (
          <figure className="mt-10 mx-auto max-w-[88rem] md:px-10 xl:px-16 md:mt-12">
            <div className="relative aspect-[4/3] overflow-hidden bg-mist md:aspect-[21/9]">
              <Image src={d.coverUrl} alt={d.coverAlt} fill priority quality={80} sizes="(min-width: 768px) 92vw, 100vw" className="object-cover" />
            </div>
            <figcaption className="max-md:px-5"><PhotoCredit label={common.photo} credit={d.coverCredit} url={d.coverCreditUrl} className="mt-2" /></figcaption>
          </figure>
        )}
        {facts.length > 0 && (
          <dl className="container-x mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:flex lg:gap-14">
            {facts.map((f) => (
              <div key={f.label} className="border-t border-coal/12 pt-4 lg:flex-1">
                <dt className="text-sm text-muted">{f.label}</dt>
                <dd className="mt-1 text-lg leading-snug font-semibold">{f.value}{f.note && <span className="mt-1 block text-sm leading-normal font-normal text-muted">{f.note}</span>}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="container-x mt-14 grid gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="min-w-0 max-w-[46rem] lg:col-span-7">
            <div className="rich-content text-[1.0625rem] text-coal/90 md:text-lg" dangerouslySetInnerHTML={{ __html: html }} />
            {d.faqs.length > 0 && (
              <section className="mt-16">
                <h2 className="text-2xl font-semibold">{blog.faqs}</h2>
                <Accordion className="mt-6" items={d.faqs.map((f, i) => ({ id: String(i), question: f.q, answer: f.a }))} />
              </section>
            )}
            <SourceList sources={d.sources} verifiedOn={d.verifiedOn} locale={locale} dict={dict} />
          </div>
          <aside className="lg:col-span-4 lg:col-start-9">
            <div className="space-y-8 bg-soft p-6 md:p-8 lg:sticky lg:top-28">
              <h2 className="text-lg font-semibold">{t.facts}</h2>
              {d.roadConditions && (
                <div>
                  <h3 className="text-sm font-semibold">{t.road}</h3>
                  <p className="mt-2 leading-relaxed whitespace-pre-line text-muted">{d.roadConditions}</p>
                </div>
              )}
              {d.tips.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold">{t.tips}</h3>
                  <ul className="mt-2 list-disc space-y-2 ps-5 leading-relaxed text-muted marker:text-gold">{d.tips.map((x) => <li key={x}>{x}</li>)}</ul>
                </div>
              )}
              {mapUrl && <a href={mapUrl} target="_blank" rel="noopener noreferrer" className={buttonClasses("line", "md", "w-full whitespace-normal")}><MapPin className="size-4" /> {t.map}</a>}
              {d.distanceSourceUrl && d.distanceKm !== null && <a href={d.distanceSourceUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-muted underline underline-offset-4 hover:text-coal"><ExternalLink className="size-3.5" /> {t.source}</a>}
              <p className="text-sm leading-relaxed text-muted">{t.note}</p>
              <ShareLinks title={d.name} labels={blog} />
            </div>
          </aside>
        </div>
      </article>
      {photos.length > 0 && <RelatedSection title={t.gallery}><GalleryGrid items={photos} t={dict.content.gallery} creditLabel={common.photo} rtl={locale === "ar"} /></RelatedSection>}
      <RelatedVehicles vehicles={pickVehicles(vehicles, d.vehicleIds, d.categories)} locale={locale} dict={dict} categories={categories} whatsappNumber={number} title={t.vehicles} note={blog.vehiclesNote} />
      <WhatsAppBand title={fmt(t.ctaTitle, { place: d.name })} text={t.ctaText} label={dict.common.inquire} href={whatsappUrl} />
      {articles.length > 0 && (
        <RelatedSection title={t.articles}>
          <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{articles.map((p) => <li key={p.id}><PostCard post={p} locale={locale} t={blog} /></li>)}</ul>
        </RelatedSection>
      )}
      {others.length > 0 && (
        <RelatedSection title={t.others} tone={articles.length ? "soft" : "white"}>
          <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{others.map((x) => <li key={x.id}><DestinationCard destination={x} locale={locale} t={t} /></li>)}</ul>
        </RelatedSection>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(placeLd)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumbLd(siteUrl, crumbs))} />
      {d.faqs.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(faqLd(d.faqs))} />}
    </>
  );
}
