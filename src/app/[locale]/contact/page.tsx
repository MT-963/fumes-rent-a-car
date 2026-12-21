import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Clock, ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import { getPageContent, getSiteSettings } from "@/lib/data/public";
import { buildMetadata } from "@/lib/seo";
import { buildWhatsAppUrl, generalWhatsAppMessage } from "@/lib/whatsapp";
import { PageHero } from "@/components/site/page-hero";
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
  const [content, settings] = await Promise.all([getPageContent("contact", locale), getSiteSettings()]);
  const { contact, social } = settings;
  const waUrl = buildWhatsAppUrl(contact.whatsappNumber, generalWhatsAppMessage(dict));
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
      <section className="bg-paper py-20 md:py-28">
        <div className="container-x grid gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal className="relative overflow-hidden bg-ink p-8 text-white md:p-12">
            <div aria-hidden className="absolute inset-0 bg-[radial-gradient(70%_80%_at_100%_0%,rgba(37,211,102,0.16)_0%,rgba(13,14,17,0)_60%)]" />
            <div className="relative">
              <WhatsAppIcon className="size-10 text-whatsapp" />
              <h2 className="mt-8 text-3xl font-semibold tracking-tight">{t.whatsappTitle}</h2>
              <p className="mt-3 max-w-md text-white/65">{t.whatsappText}</p>
              <p className="mt-8 text-2xl font-semibold tracking-wide" dir="ltr">
                {contact.phone || `+${contact.whatsappNumber}`}
              </p>
              <a href={waUrl} target="_blank" rel="noopener noreferrer" className={buttonClasses("whatsapp", "lg", "mt-8 w-full sm:w-auto")}>
                <WhatsAppIcon className="size-5" />
                {t.whatsappButton}
              </a>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            {rows.length > 0 && (
              <dl className="divide-y divide-ink/10 border-y border-ink/10">
                {rows.map(({ Icon, label, value, href, ltr }) => (
                  <div key={label} className="flex gap-5 py-6">
                    <Icon className="mt-1 size-5 shrink-0 text-gold-deep" aria-hidden />
                    <div className="min-w-0">
                      <dt className="text-xs font-semibold tracking-[0.2em] text-steel uppercase">{label}</dt>
                      <dd className="mt-1.5 text-lg break-words">
                        {href ? (
                          <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 hover:text-gold-deep" dir={ltr ? "ltr" : undefined}>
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
              <div className="mt-8 bg-ink p-6">
                <p className="mb-4 text-xs font-semibold tracking-[0.2em] text-white/50 uppercase">{dict.footer.followUs}</p>
                <SocialLinks social={social} />
              </div>
            )}
          </Reveal>
        </div>
      </section>
    </>
  );
}
