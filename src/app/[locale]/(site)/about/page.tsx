import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Armchair, BadgeCheck, Headset, MessagesSquare, ShieldCheck, Smile } from "lucide-react";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import { getPageContent, getSiteSettings } from "@/lib/data/public";
import { buildMetadata } from "@/lib/seo";
import { buildWhatsAppUrl, pageWhatsAppMessage } from "@/lib/whatsapp";
import { PageHero } from "@/components/site/page-hero";
import { SectionHeading } from "@/components/site/section-heading";
import { Reveal } from "@/components/site/reveal";
import { WhatsAppIcon } from "@/components/icons/brand";
import { buttonClasses } from "@/components/ui/button";

const icons = [BadgeCheck, Armchair, MessagesSquare];
const whyIcons = [ShieldCheck, Armchair, MessagesSquare, Headset, Smile];

export async function generateMetadata({ params }: PageProps<"/[locale]/about">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const content = await getPageContent("about", locale);
  return buildMetadata({ locale, path: "/about", title: content.title, description: content.intro.slice(0, 160) });
}

export default async function AboutPage({ params }: PageProps<"/[locale]/about">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const [content, home, settings] = await Promise.all([getPageContent("about", locale), getPageContent("home", locale), getSiteSettings()]);
  const waUrl = buildWhatsAppUrl(settings.contact.whatsappNumber, pageWhatsAppMessage(dict, "about"));

  return (
    <>
      <PageHero eyebrow={settings.general.companyName} title={content.title} description={content.intro} />
      <section className="bg-white py-20 md:py-28">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <div className="prose-fumes text-lg text-muted">
              {content.body.split(/\n{2,}/).map((p, i) => (
                <p key={i} className="whitespace-pre-line">{p}</p>
              ))}
            </div>
            <a href={waUrl} target="_blank" rel="noopener noreferrer" className={buttonClasses("whatsapp", "lg", "mt-8")}>
              <WhatsAppIcon className="size-5" />
              {dict.contactPage.whatsappButton}
            </a>
          </Reveal>
          <ul className="divide-y divide-coal/12 border border-coal/12 bg-white lg:col-span-5">
            {content.values.map((v, i) => {
              const Icon = icons[i] ?? BadgeCheck;
              return (
                <Reveal as="li" key={i} delay={i * 0.08} className="bg-white p-8">
                  <Icon className="size-7 stroke-[1.3] text-gold" aria-hidden />
                  <h2 className="mt-5 text-lg font-semibold">{v.title}</h2>
                  <p className="mt-2 leading-relaxed text-muted">{v.description}</p>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Why choose FUMES */}
      <section id="why" className="scroll-mt-20 bg-mist py-20 md:py-28">
        <div className="container-x grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-36">
              <SectionHeading eyebrow={home.why.eyebrow} title={home.why.title} description={home.why.description} />
            </div>
          </div>
          <ul className="divide-y divide-coal/12 border-y border-coal/12 lg:col-span-7">
            {home.why.items.map((it, i) => {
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

      {/* How it works */}
      <section className="bg-soft py-20 md:py-28">
        <div className="container-x">
          <SectionHeading eyebrow={home.how.eyebrow} title={home.how.title} />
          <ol className="mt-16 grid gap-12 md:grid-cols-3 md:gap-8">
            {home.how.steps.map((s, i) => (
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
          <SectionHeading tone="dark" eyebrow={home.trust.eyebrow} title={home.trust.title} />
          <ul className="mt-16 grid gap-10 md:grid-cols-3 md:gap-8">
            {home.trust.items.map((it, i) => (
              <Reveal as="li" key={i} delay={i * 0.08} className="border-t border-white/20 pt-8">
                <h3 className="text-lg font-semibold">{it.title}</h3>
                <p className="mt-3 max-w-sm leading-relaxed text-white/75">{it.description}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
