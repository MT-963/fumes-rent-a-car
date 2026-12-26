import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Clock, ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import { getPageContent, getSiteSettings, getVehicles } from "@/lib/data/public";
import { buildMetadata } from "@/lib/seo";
import { buildWhatsAppUrl, pageWhatsAppMessage } from "@/lib/whatsapp";
import { PageHero } from "@/components/site/page-hero";
import { ContactForm } from "@/components/site/contact-form";
import { OfficeMap } from "@/components/site/office-map";
import { Reveal } from "@/components/site/reveal";
import { SocialLinks, hasSocial } from "@/components/site/social-links";
import { WhatsAppIcon } from "@/components/icons/brand";
import { buttonClasses } from "@/components/ui/button";

export async function generateMetadata({ params }: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const content = await getPageContent("contact", locale);
  return buildMetadata({ locale, path: "/contact", title: content.title, description: content.description.slice(0, 160) });
}

export default async function ContactPage({ params }: PageProps<"/[locale]/contact">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const [content, settings, vehicles] = await Promise.all([getPageContent("contact", locale), getSiteSettings(), getVehicles(locale)]);
  const { contact, social } = settings;
  const waUrl = buildWhatsAppUrl(contact.whatsappNumber, pageWhatsAppMessage(dict, "contact"));
  const t = dict.contactPage;
  const hours = contact.workingHours[locale];

  const rows = [
    contact.phone && { Icon: Phone, label: t.phone, value: contact.phone, href: `tel:${contact.phone.replace(/\s/g, "")}`, ltr: true },
    contact.email && { Icon: Mail, label: t.email, value: contact.email, href: `mailto:${contact.email}` },
    contact.address && { Icon: MapPin, label: t.address, value: contact.address, href: contact.mapUrl || undefined },
    hours && { Icon: Clock, label: t.hours, value: hours },
  ].filter(Boolean) as { Icon: typeof Phone; label: string; value: string; href?: string; ltr?: boolean }[];

  return (
    <>
      <PageHero eyebrow={dict.nav.contact} title={content.title} description={content.description} />
      <section className="bg-soft py-20 md:py-28">
        <div className="container-x grid gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal className="border border-coal/12 bg-white shadow-[0_10px_40px_-20px_rgba(21,23,26,0.18)] p-6 md:p-10">
            <h2 className="font-display text-2xl">{dict.contactForm.title}</h2>
            <p className="mt-3 mb-8 max-w-lg leading-relaxed text-muted">{dict.contactForm.text}</p>
            <ContactForm t={dict.contactForm} vehicles={vehicles.map((v) => v.name)} whatsappNumber={contact.whatsappNumber} />
          </Reveal>
          <Reveal delay={0.1}>
            <WhatsAppIcon className="size-8" />
            <h2 className="mt-6 text-lg font-semibold">{t.whatsappTitle}</h2>
            <p className="mt-2 text-muted">{t.whatsappText}</p>
            <a href={waUrl} target="_blank" rel="noopener noreferrer" className={buttonClasses("line", "lg", "mt-6 mb-12 w-full sm:w-auto")}>
              <WhatsAppIcon className="size-5" />
              {t.whatsappButton}
            </a>
            {rows.length > 0 && (
              <dl className="divide-y divide-coal/12 border-y border-coal/12">
                {rows.map(({ Icon, label, value, href, ltr }) => (
                  <div key={label} className="flex gap-5 py-6">
                    <Icon className="mt-1 size-5 shrink-0 stroke-[1.5]" aria-hidden />
                    <div className="min-w-0">
                      <dt className="text-xs font-semibold text-muted">{label}</dt>
                      <dd className="mt-1.5 text-lg break-words">
                        {href ? (
                          <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 hover:underline" dir={ltr ? "ltr" : undefined}>
                            {value}
                            {href.startsWith("http") && <ExternalLink className="size-4" />}
                          </a>
                        ) : (
                          <span className="whitespace-pre-line">{value}</span>
                        )}
                      </dd>
                    </div>
                  </div>
                ))}
              </dl>
            )}
            {hasSocial(social) && (
              <div className="mt-8">
                <p className="mb-4 text-xs font-semibold text-muted">{dict.footer.followUs}</p>
                <SocialLinks social={social} />
              </div>
            )}
          </Reveal>
          <OfficeMap address={contact.address} mapUrl={contact.mapUrl} locale={locale} title={dict.contactPage.address} openLabel={dict.contactPage.openMap} className="lg:col-span-2" />
        </div>
      </section>
    </>
  );
}
