import Link from "next/link";
import { ArrowRight, Armchair, Headset, MessagesSquare, ShieldCheck, Smile } from "lucide-react";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import { getFeaturedVehicles, getPageContent, getSiteSettings, assetUrl } from "@/lib/data/public";
import { buildWhatsAppUrl, generalWhatsAppMessage } from "@/lib/whatsapp";
import { Hero } from "@/components/home/hero";
import { SectionHeading } from "@/components/site/section-heading";
import { Reveal } from "@/components/site/reveal";
import { VehicleCard } from "@/components/vehicles/vehicle-card";
import { vehicleLabels } from "@/components/vehicles/labels";
import { buttonClasses } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/icons/brand";
import { notFound } from "next/navigation";

const whyIcons = [ShieldCheck, Armchair, MessagesSquare, Headset, Smile];

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const [content, settings, featured] = await Promise.all([
    getPageContent("home", locale),
    getSiteSettings(),
    getFeaturedVehicles(locale, 6),
  ]);
  const whatsappUrl = buildWhatsAppUrl(settings.contact.whatsappNumber, generalWhatsAppMessage(dict));
  const heroImage =
    assetUrl(settings.general.heroImagePath) ?? featured.find((v) => v.primaryImage)?.primaryImage?.url ?? null;
  const labels = vehicleLabels(dict);

  return (
    <>
      <Hero
        content={content.hero}
        imageUrl={heroImage}
        fleetHref={`/${locale}/vehicles`}
        whatsappUrl={whatsappUrl}
      />

      {/* Why choose FUMES */}
      <section id="why" className="scroll-mt-20 bg-paper py-24 md:py-32">
        <div className="container-x grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-32">
              <SectionHeading eyebrow={content.why.eyebrow} title={content.why.title} description={content.why.description} />
            </div>
          </div>
          <ul className="grid gap-px bg-ink/10 sm:grid-cols-2 lg:col-span-7">
            {content.why.items.map((it, i) => {
              const Icon = whyIcons[i] ?? ShieldCheck;
              return (
                <Reveal
                  as="li"
                  key={i}
                  delay={i * 0.06}
                  className={`group bg-paper p-8 transition-colors duration-500 hover:bg-white md:p-10 ${i === 4 ? "sm:col-span-2" : ""}`}
                >
                  <div className="flex items-start justify-between">
                    <Icon className="size-7 stroke-[1.3] text-gold-deep" aria-hidden />
                    <span className="text-xs font-semibold text-ink/25" dir="ltr">0{i + 1}</span>
                  </div>
                  <h3 className="mt-8 text-lg font-semibold tracking-tight">{it.title}</h3>
                  <p className="mt-3 leading-relaxed text-slate">{it.description}</p>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Featured vehicles */}
      <section className="bg-white py-24 md:py-32">
        <div className="container-x">
          <SectionHeading
            eyebrow={content.fleet.eyebrow}
            title={content.fleet.title}
            description={content.fleet.description}
            action={
              <Link href={`/${locale}/vehicles`} className={buttonClasses("outline", "md")}>
                {dict.common.viewAll}
                <ArrowRight className="flip-rtl size-4" />
              </Link>
            }
          />
          {featured.length > 0 ? (
            <ul className={`mt-14 grid gap-6 md:grid-cols-2 ${featured.length % 4 === 0 ? "xl:grid-cols-4" : "xl:grid-cols-3"}`}>
              {featured.map((v, i) => (
                <Reveal as="li" key={v.id} delay={(i % 3) * 0.08}>
                  <VehicleCard
                    vehicle={v}
                    locale={locale}
                    labels={labels}
                    whatsappNumber={settings.contact.whatsappNumber}
                  />
                </Reveal>
              ))}
            </ul>
          ) : (
            <div className="mt-14 border border-dashed border-ink/15 p-12 text-center">
              <p className="text-lg font-semibold">{dict.fleet.noVehiclesTitle}</p>
              <p className="mt-2 text-slate">{dict.fleet.noVehiclesDescription}</p>
            </div>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="relative overflow-hidden bg-charcoal py-24 text-white md:py-32">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_80%_at_0%_100%,rgba(200,169,107,0.12)_0%,rgba(22,24,29,0)_60%)]" />
        <div className="container-x relative">
          <SectionHeading eyebrow={content.how.eyebrow} title={content.how.title} tone="light" />
          <ol className="mt-16 grid gap-12 md:grid-cols-3 md:gap-8">
            {content.how.steps.map((s, i) => (
              <Reveal as="li" key={i} delay={i * 0.12} className="relative">
                <div className="flex items-center gap-5">
                  <span className="font-display text-5xl font-light text-gold md:text-6xl" dir="ltr">
                    0{i + 1}
                  </span>
                  {i < 2 && <span aria-hidden className="hidden h-px flex-1 bg-gradient-to-r from-gold/50 to-transparent md:block rtl:bg-gradient-to-l" />}
                </div>
                <h3 className="mt-6 text-xl font-semibold">{s.title}</h3>
                <p className="mt-3 max-w-sm leading-relaxed text-white/60">{s.description}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* About */}
      <section className="bg-paper py-24 md:py-32">
        <div className="container-x grid items-center gap-14 lg:grid-cols-2 lg:gap-24">
          <Reveal className="relative order-2 lg:order-1">
            <div className="relative aspect-[4/3] overflow-hidden bg-ink">
              <div aria-hidden className="absolute inset-0 bg-[radial-gradient(80%_70%_at_30%_30%,rgba(200,169,107,0.28)_0%,rgba(13,14,17,0)_65%)]" />
              <div className="absolute inset-0 flex items-center justify-center" dir="ltr">
                <span className="font-[family-name:var(--font-manrope)] text-[clamp(3.5rem,9vw,7.5rem)] leading-none font-extrabold tracking-[0.12em] text-white/[0.06]">
                  FUMES
                </span>
              </div>
              <div className="absolute inset-6 border border-gold/30" />
              <div className="absolute start-10 bottom-10 text-white">
                <p className="text-xs font-semibold tracking-[0.3em] text-gold uppercase" dir="ltr">Rent a Car</p>
                <p className="mt-2 text-2xl font-semibold">{settings.general.companyName}</p>
              </div>
            </div>
          </Reveal>
          <div className="order-1 lg:order-2">
            <SectionHeading eyebrow={content.about.eyebrow} title={content.about.title} />
            <Reveal delay={0.1}>
              <div className="mt-6 space-y-4 text-lg leading-relaxed text-slate">
                {content.about.body.split(/\n{2,}/).map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
              <Link href={`/${locale}/about`} className={buttonClasses("dark", "md", "mt-10")}>
                {dict.nav.about}
                <ArrowRight className="flip-rtl size-4" />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-ink py-24 text-white md:py-32">
        <div className="container-x">
          <Reveal className="relative overflow-hidden border border-gold/25 px-6 py-16 text-center md:px-16 md:py-24">
            <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_100%_at_50%_100%,rgba(200,169,107,0.18)_0%,rgba(13,14,17,0)_70%)]" />
            <div className="relative">
              <h2 className="font-display mx-auto max-w-3xl text-[length:var(--text-headline)] leading-[var(--text-headline--line-height)] font-semibold tracking-[-0.03em] text-balance">
                {content.cta.title}
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-lg text-white/65">{content.cta.description}</p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses("whatsapp", "lg", "mt-10 w-full sm:w-auto")}
              >
                <WhatsAppIcon className="size-5" />
                {content.cta.button}
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
