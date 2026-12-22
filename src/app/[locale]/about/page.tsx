import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { BadgeCheck, Armchair, MessagesSquare } from "lucide-react";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import { getPageContent, getSiteSettings } from "@/lib/data/public";
import { buildMetadata } from "@/lib/seo";
import { buildWhatsAppUrl, pageWhatsAppMessage } from "@/lib/whatsapp";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/reveal";
import { WhatsAppIcon } from "@/components/icons/brand";
import { buttonClasses } from "@/components/ui/button";

const icons = [BadgeCheck, Armchair, MessagesSquare];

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
  const [content, settings] = await Promise.all([getPageContent("about", locale), getSiteSettings()]);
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
    </>
  );
}
