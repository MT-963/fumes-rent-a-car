import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Clock, Mail, MapPin } from "lucide-react";
import { isLocale, localeMeta } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import { assetUrl, getCategoryNames, getFeaturedVehicles, getPageContent, getSiteSettings, getVehicles } from "@/lib/data/public";
import { buildWhatsAppUrl, pageWhatsAppMessage } from "@/lib/whatsapp";
import { Hero } from "@/components/home/hero";
import { getDestinations, getFaqs, getOffers, getPosts, getReviews, getServices } from "@/lib/data/content";
import { Accordion } from "@/components/content/accordion";
import { Carousel } from "@/components/content/carousel";
import { DestinationCard } from "@/components/content/destination-card";
import { OfferCard } from "@/components/content/offer-card";
import { PostCard } from "@/components/content/post-card";
import { ReviewCard } from "@/components/content/review-card";
import { ServiceIcon } from "@/components/content/service-icon";
import { SectionHeading } from "@/components/site/section-heading";
import { OfficeMap } from "@/components/site/office-map";
import { GoogleRating } from "@/components/site/google-rating";
import { Reveal } from "@/components/site/reveal";
import { HorizonField } from "@/components/site/horizon-field";
import { VehicleCard } from "@/components/vehicles/vehicle-card";
import { vehicleLabels } from "@/components/vehicles/labels";
import { buttonClasses } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/icons/brand";

/** Its photo faces the other way, which leaves the right side free for Arabic text. */
const RTL_HERO_SLUG = "hyundai-bayon";

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const c = dict.content;
  const [content, settings, featured, categories, vehicles, services, offers, destinations, reviews, posts, faqs] = await Promise.all([
    getPageContent("home", locale),
    getSiteSettings(),
    getFeaturedVehicles(locale, 6),
    getCategoryNames(locale),
    getVehicles(locale),
    getServices(locale),
    getOffers(locale),
    getDestinations(locale),
    getReviews(locale),
    getPosts(locale),
    getFaqs(locale),
  ]);
  const vehicleCount = vehicles.length;
  const benefits = services.filter((x) => x.featured).slice(0, 6);
  const homeOffers = offers.filter((x) => x.featured).slice(0, 2);
  const homeDestinations = destinations.filter((x) => x.featured).slice(0, 9);
  const homeFaqs = faqs.filter((x) => x.featured).slice(0, 7);
  const { contact } = settings;
  const whatsappUrl = buildWhatsAppUrl(contact.whatsappNumber, pageWhatsAppMessage(dict, "home"));
  const withPhoto = featured.filter((v) => v.primaryImage);
  const rtlHero = localeMeta[locale].dir === "rtl" ? withPhoto.find((v) => v.slug === RTL_HERO_SLUG) : undefined;
  const heroVehicle = settings.general.heroImagePath ? null : (rtlHero ?? withPhoto[0] ?? null);
  const heroImage = assetUrl(settings.general.heroImagePath) ?? heroVehicle?.primaryImage?.url ?? null;
  // A second car from the fleet, so the page does not repeat the hero photo.
  const finderVehicle = withPhoto.at(-1) ?? null;
  const labels = vehicleLabels(dict, categories);
  const hours = contact.workingHours[locale];

  return (
    <>
      <Hero content={content.hero} imageUrl={heroImage} fleetHref={`/${locale}/vehicles`} whatsappUrl={whatsappUrl}
        rating={<GoogleRating value={settings.reviews} locale={locale} t={c.reviews} />} />

      {/* Confirmed benefits, managed under Services */}
      {benefits.length > 0 && (
        <section aria-label={c.services.title} className="border-b border-coal/8 bg-white">
          <ul className="container-x grid grid-cols-2 gap-x-6 gap-y-5 py-8 md:flex md:justify-between md:py-9">
            {benefits.map((b) => (
              <li key={b.id} className="flex items-center gap-3 text-sm font-semibold md:text-[0.95rem]"><ServiceIcon name={b.icon} className="size-6 shrink-0 stroke-[1.4] text-gold" />{b.title}</li>
            ))}
          </ul>
        </section>
      )}

      {/* Featured vehicles */}
      <section id="fleet" className="scroll-mt-20 bg-soft py-20 md:py-28">
        <div className="container-x">
          <SectionHeading
            eyebrow={content.fleet.eyebrow}
            title={content.fleet.title}
            description={content.fleet.description}
            action={
              <Link href={`/${locale}/vehicles`} className={buttonClasses("line", "md")}>
                {dict.common.viewAll}
                <ArrowRight className="flip-rtl size-4" />
              </Link>
            }
          />
          {featured.length > 0 ? (
            <ul className={`mt-16 grid gap-6 md:grid-cols-2 ${featured.length % 3 === 0 ? "xl:grid-cols-3" : ""}`}>
              {featured.map((v, i) => (
                <Reveal as="li" key={v.id} delay={(i % 2) * 0.08}>
                  <VehicleCard vehicle={v} locale={locale} labels={labels} whatsappNumber={contact.whatsappNumber} />
                </Reveal>
              ))}
            </ul>
          ) : (
            <div className="mt-16 border border-coal/12 p-12 text-center">
              <p className="text-lg font-semibold">{dict.fleet.noVehiclesTitle}</p>
              <p className="mt-2 text-muted">{dict.fleet.noVehiclesDescription}</p>
            </div>
          )}
        </div>
      </section>

      {/* Find my car */}
      {vehicleCount > 1 && (
        <section className="bg-white py-20 md:py-28">
          <div className="container-x grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
            <div className="relative aspect-[16/10] overflow-hidden bg-mist max-lg:order-last">
              {finderVehicle?.primaryImage ? <Image src={finderVehicle.primaryImage.url} alt={finderVehicle.name} fill sizes="(min-width: 1024px) 45vw, 100vw" quality={80} className="object-cover" /> : <HorizonField />}
            </div>
            <div>
              <SectionHeading title={c.find.homeTitle} description={c.find.homeText} />
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href={`/${locale}/find-my-car`} className={buttonClasses("gold", "lg")}>{c.find.start}<ArrowRight className="flip-rtl size-4" /></Link>
                <Link href={`/${locale}/compare`} className={buttonClasses("line", "lg")}>{c.compare.title}</Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Services from the database, or the texts of the page editor until some are published */}
      <section className="bg-mist py-20 md:py-28">
        <div className="container-x">
          {services.length > 0 ? (
            <>
              <SectionHeading title={c.services.homeTitle} action={<Link href={`/${locale}/services`} className={buttonClasses("line", "md")}>{c.services.all}<ArrowRight className="flip-rtl size-4" /></Link>} />
              <ul className="mt-14 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                {services.slice(0, 6).map((s, i) => (
                  <Reveal as="li" key={s.id} delay={(i % 3) * 0.06} className="border-t border-coal/15 pt-6">
                    <h3 className="text-lg font-semibold">{s.title}</h3>
                    <p className="mt-2 leading-relaxed text-muted">{s.description}</p>
                  </Reveal>
                ))}
              </ul>
            </>
          ) : (
            <>
              <SectionHeading eyebrow={content.services.eyebrow} title={content.services.title} description={content.services.description} />
              <ul className="mt-14 grid gap-12 md:grid-cols-3 md:gap-8">
                {content.services.items.map((it, i) => (
                  <Reveal as="li" key={i} delay={i * 0.08} className="border-t border-coal/12 pt-8">
                    <h3 className="font-display text-xl">{it.title}</h3>
                    <p className="mt-3 max-w-sm leading-relaxed text-muted">{it.description}</p>
                  </Reveal>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>

      {homeOffers.length > 0 && (
        <section className="bg-white py-20 md:py-28">
          <div className="container-x">
            <SectionHeading title={c.offers.homeTitle} />
            <div className="mt-12 space-y-14">
              {homeOffers.map((o) => <OfferCard key={o.id} offer={o} vehicles={vehicles} locale={locale} dict={dict} whatsappNumber={contact.whatsappNumber} />)}
            </div>
          </div>
        </section>
      )}

      {homeDestinations.length > 0 && (
        <section className="overflow-hidden bg-white py-20 md:py-28">
          <div className="container-x">
            <SectionHeading title={c.destinations.homeTitle} description={c.destinations.description} action={<Link href={`/${locale}/destinations`} className={buttonClasses("line", "md")}>{c.destinations.all}<ArrowRight className="flip-rtl size-4" /></Link>} />
            <div className="mt-12">
              <Carousel label={c.destinations.homeTitle} previous={c.common.previous} next={c.common.next} itemClass="w-[78vw] sm:w-[44vw] lg:w-[calc((100%-4rem)/3)]">
                {homeDestinations.map((d) => <DestinationCard key={d.id} destination={d} locale={locale} t={c.destinations} />)}
              </Carousel>
            </div>
          </div>
        </section>
      )}

      {reviews.length > 0 && (
        <section className="overflow-hidden bg-soft py-20 md:py-28">
          <div className="container-x">
            <SectionHeading title={c.reviews.homeTitle} />
            <GoogleRating value={settings.reviews} locale={locale} t={c.reviews} showDate className="mt-4 text-base" />
            <div className="mt-12">
              <Carousel label={c.reviews.homeTitle} previous={c.common.previous} next={c.common.next} itemClass="w-[82vw] sm:w-[60vw] lg:w-[calc((100%-4rem)/3)]">
                {reviews.map((r) => <ReviewCard key={r.id} review={r} locale={locale} t={c.reviews} />)}
              </Carousel>
            </div>
          </div>
        </section>
      )}

      {posts.length > 0 && (
        <section className="bg-soft py-20 md:py-28">
          <div className="container-x">
            <SectionHeading title={c.blog.homeTitle} action={<Link href={`/${locale}/blog`} className={buttonClasses("line", "md")}>{c.blog.all}<ArrowRight className="flip-rtl size-4" /></Link>} />
            <ul className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {posts.slice(0, 3).map((p) => <li key={p.id}><PostCard post={p} locale={locale} t={c.blog} /></li>)}
            </ul>
          </div>
        </section>
      )}

      {homeFaqs.length > 0 && (
        <section className="bg-white py-20 md:py-28">
          <div className="container-x grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <SectionHeading title={c.faq.homeTitle} />
              <Link href={`/${locale}/faq`} className={buttonClasses("line", "md", "mt-8")}>{c.faq.all}<ArrowRight className="flip-rtl size-4" /></Link>
            </div>
            <Accordion className="lg:col-span-8" items={homeFaqs} />
          </div>
        </section>
      )}

      {/* Contact */}
      <section id="contact" className="relative overflow-hidden bg-mist py-20 md:py-28">
        <div className="container-x grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionHeading title={content.cta.title} description={content.cta.description} />
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={buttonClasses("whatsapp", "lg", "mt-10 w-full sm:w-auto")}>
              <WhatsAppIcon className="size-5" />
              {content.cta.button}
            </a>
          </div>
          <div className="lg:col-span-5">
            <h2 className="text-lg font-semibold">{content.contact.title}</h2>
            <p className="mt-3 leading-relaxed text-muted">{content.contact.description}</p>
            <ul className="mt-8 divide-y divide-coal/12 border-y border-coal/12">
              <li className="flex items-center gap-4 py-5">
                <WhatsAppIcon className="size-5 shrink-0" />
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" dir="ltr" className="text-lg font-semibold hover:underline">
                  {contact.phone || `+${contact.whatsappNumber}`}
                </a>
              </li>
              {contact.email && (
                <li className="flex items-center gap-4 py-5">
                  <Mail className="size-5 shrink-0 stroke-[1.5]" aria-hidden />
                  <a href={`mailto:${contact.email}`} className="break-all hover:underline">{contact.email}</a>
                </li>
              )}
              {contact.address && (
                <li className="flex items-start gap-4 py-5">
                  <MapPin className="mt-0.5 size-5 shrink-0 stroke-[1.5]" aria-hidden />
                  {contact.mapUrl ? (
                    <a href={contact.mapUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">{contact.address}</a>
                  ) : (
                    <span>{contact.address}</span>
                  )}
                </li>
              )}
              {hours && (
                <li className="flex items-start gap-4 py-5">
                  <Clock className="mt-0.5 size-5 shrink-0 stroke-[1.5]" aria-hidden />
                  <span className="whitespace-pre-line">{hours}</span>
                </li>
              )}
            </ul>
          </div>
          <OfficeMap address={contact.address} mapUrl={contact.mapUrl} locale={locale} title={dict.contactPage.address} openLabel={dict.contactPage.openMap} className="lg:col-span-12" />
        </div>
      </section>
    </>
  );
}
