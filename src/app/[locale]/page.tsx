import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Armchair, Clock, Headset, Mail, MapPin, MessagesSquare, ShieldCheck, Smile } from "lucide-react";
import { isLocale, localeMeta } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import { assetUrl, getCategoryNames, getFeaturedVehicles, getPageContent, getSiteSettings } from "@/lib/data/public";
import { buildWhatsAppUrl, pageWhatsAppMessage } from "@/lib/whatsapp";
import { Hero } from "@/components/home/hero";
import { SectionHeading } from "@/components/site/section-heading";
import { Reveal } from "@/components/site/reveal";
import { HorizonField } from "@/components/site/horizon-field";
import { VehicleCard } from "@/components/vehicles/vehicle-card";
import { vehicleLabels } from "@/components/vehicles/labels";
import { buttonClasses } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/icons/brand";

/** Its photo faces the other way, which leaves the right side free for Arabic text. */
const RTL_HERO_SLUG = "hyundai-bayon";
const whyIcons = [ShieldCheck, Armchair, MessagesSquare, Headset, Smile];

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const [content, settings, featured, categories] = await Promise.all([
    getPageContent("home", locale),
    getSiteSettings(),
    getFeaturedVehicles(locale, 6),
    getCategoryNames(locale),
  ]);
  const { contact } = settings;
  const whatsappUrl = buildWhatsAppUrl(contact.whatsappNumber, pageWhatsAppMessage(dict, "home"));
  const withPhoto = featured.filter((v) => v.primaryImage);
  const rtlHero = localeMeta[locale].dir === "rtl" ? withPhoto.find((v) => v.slug === RTL_HERO_SLUG) : undefined;
  const heroVehicle = settings.general.heroImagePath ? null : (rtlHero ?? withPhoto[0] ?? null);
  const heroImage = assetUrl(settings.general.heroImagePath) ?? heroVehicle?.primaryImage?.url ?? null;
  // A second car from the fleet, so the page does not repeat the hero photo.
  const aboutVehicle = withPhoto.at(-1) ?? null;
  const labels = vehicleLabels(dict, categories);
  const hours = contact.workingHours[locale];

  return (
    <>
      <Hero content={content.hero} imageUrl={heroImage} fleetHref={`/${locale}/vehicles`} whatsappUrl={whatsappUrl} />

      {/* Featured vehicles */}
      <section id="fleet" className="scroll-mt-20 bg-soft py-24 md:py-32">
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

      {/* Service highlights */}
      <section className="bg-white py-24 md:py-32">
        <div className="container-x">
          <SectionHeading eyebrow={content.services.eyebrow} title={content.services.title} description={content.services.description} />
          <ul className="mt-16 grid gap-12 md:grid-cols-3 md:gap-8">
            {content.services.items.map((it, i) => (
              <Reveal as="li" key={i} delay={i * 0.08} className="border-t border-coal/12 pt-8">
                <h3 className="font-display text-xl">{it.title}</h3>
                <p className="mt-3 max-w-sm leading-relaxed text-muted">{it.description}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* Why choose FUMES */}
      <section id="why" className="scroll-mt-20 bg-mist py-24 md:py-32">
        <div className="container-x grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-36">
              <SectionHeading eyebrow={content.why.eyebrow} title={content.why.title} description={content.why.description} />
            </div>
          </div>
          <ul className="divide-y divide-coal/12 border-y border-coal/12 lg:col-span-7">
            {content.why.items.map((it, i) => {
              const Icon = whyIcons[i] ?? ShieldCheck;
              return (
                <Reveal as="li" key={i} className="flex gap-6 py-8 md:gap-8">
                  <Icon className="mt-0.5 size-6 shrink-0 stroke-[1.5] text-gold" aria-hidden />
                  <div>
                    <h3 className="text-lg font-semibold">{it.title}</h3>
                    <p className="mt-2 leading-relaxed text-muted">{it.description}</p>
                  </div>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </section>

      {/* About */}
      <section className="bg-white">
        <div className="grid lg:grid-cols-2">
          <div className="relative aspect-[4/3] overflow-hidden bg-mist lg:aspect-auto lg:min-h-[36rem]">
            {aboutVehicle?.primaryImage ? (
              <Image src={aboutVehicle.primaryImage.url} alt={aboutVehicle.name} fill sizes="(min-width: 1024px) 50vw, 100vw" quality={80} className="object-cover" />
            ) : (
              <HorizonField />
            )}
          </div>
          <div className="px-5 py-20 md:px-10 lg:px-20 lg:py-32">
            <SectionHeading eyebrow={content.about.eyebrow} title={content.about.title} />
            <Reveal delay={0.1}>
              <div className="mt-6 max-w-xl space-y-4 text-lg leading-relaxed text-muted">
                {content.about.body.split(/\n{2,}/).map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
              <Link href={`/${locale}/about`} className={buttonClasses("line", "md", "mt-10")}>
                {dict.nav.about}
                <ArrowRight className="flip-rtl size-4" />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-soft py-24 md:py-32">
        <div className="container-x">
          <SectionHeading eyebrow={content.how.eyebrow} title={content.how.title} />
          <ol className="mt-16 grid gap-12 md:grid-cols-3 md:gap-8">
            {content.how.steps.map((s, i) => (
              <Reveal as="li" key={i} delay={i * 0.08}>
                <span className="font-display text-5xl text-gold" dir="ltr">{i + 1}</span>
                <h3 className="mt-6 text-xl font-semibold">{s.title}</h3>
                <p className="mt-3 max-w-sm leading-relaxed text-muted">{s.description}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Customer experience: the one dark section before the footer */}
      <section className="on-dark bg-night py-24 text-white md:py-28">
        <div className="container-x">
          <SectionHeading tone="dark" eyebrow={content.trust.eyebrow} title={content.trust.title} />
          <ul className="mt-16 grid gap-10 md:grid-cols-3 md:gap-8">
            {content.trust.items.map((it, i) => (
              <Reveal as="li" key={i} delay={i * 0.08} className="border-t border-white/20 pt-8">
                <h3 className="text-lg font-semibold">{it.title}</h3>
                <p className="mt-3 max-w-sm leading-relaxed text-white/75">{it.description}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="relative overflow-hidden bg-white py-24 md:py-32">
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
        </div>
      </section>
    </>
  );
}
