import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ServiceIcon } from "@/components/content/service-icon";
import { WhatsAppBand } from "@/components/content/whatsapp-band";
import { WhatsAppIcon } from "@/components/icons/brand";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/reveal";
import { getServices } from "@/lib/data/content";
import { getSiteSettings } from "@/lib/data/public";
import { getDictionary } from "@/lib/i18n";
import { isLocale } from "@/lib/i18n/config";
import { fmt } from "@/lib/i18n/format";
import { breadcrumbLd, buildMetadata, getSiteUrl, jsonLd } from "@/lib/seo";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export async function generateMetadata({ params }: PageProps<"/[locale]/services">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale).content.services;
  return buildMetadata({ locale, path: "/services", title: t.title, description: t.description });
}

export default async function ServicesPage({ params }: PageProps<"/[locale]/services">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const { services: t, whatsapp, faq } = dict.content;
  const [services, settings, siteUrl] = await Promise.all([getServices(locale), getSiteSettings(), getSiteUrl()]);
  if (!services.length) notFound();
  const number = settings.contact.whatsappNumber;
  return (
    <>
      <PageHero title={t.title} description={t.description} />
      <section className="bg-white py-14 md:py-20">
        <ul className="container-x grid gap-x-16 md:grid-cols-2">
          {services.map((s) => (
            <Reveal as="li" key={s.id} className="flex flex-col border-b border-coal/12 py-10">
              {s.imageUrl && (
                <div className="relative mb-8 aspect-[16/9] overflow-hidden bg-mist">
                  <Image src={s.imageUrl} alt="" fill sizes="(min-width: 768px) 45vw, 100vw" quality={80} className="object-cover" />
                </div>
              )}
              <div className="flex flex-1 gap-6">
                <ServiceIcon name={s.icon} className="mt-1 size-7 shrink-0 stroke-[1.3] text-gold" />
                <div className="flex flex-col items-start">
                  <h2 className="text-xl font-semibold">{s.title}</h2>
                  <p className="mt-2 max-w-md leading-relaxed whitespace-pre-line text-muted">{s.description}</p>
                  <a href={buildWhatsAppUrl(number, fmt(whatsapp.service, { service: s.title }))} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline decoration-gold decoration-2 underline-offset-4 hover:decoration-coal">
                    <WhatsAppIcon className="size-4" /> {t.ask}
                  </a>
                </div>
              </div>
            </Reveal>
          ))}
        </ul>
      </section>
      <WhatsAppBand title={faq.ctaTitle} text={faq.ctaText} label={dict.contactPage.whatsappButton} href={buildWhatsAppUrl(number, whatsapp.services)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumbLd(siteUrl, [{ name: dict.nav.home, path: `/${locale}` }, { name: t.title, path: `/${locale}/services` }]))} />
    </>
  );
}
