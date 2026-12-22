import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries/tr";
import type { FooterContent, SiteSettings } from "@/content/types";
import { Logo } from "./logo";
import { SocialLinks, hasSocial } from "./social-links";
import { PageWhatsAppLink } from "./page-whatsapp";
import { WhatsAppIcon } from "@/components/icons/brand";

type Props = {
  locale: Locale;
  dict: Dictionary;
  settings: SiteSettings;
  content: FooterContent;
  logoUrl: string | null;
};

export function Footer({ locale, dict, settings, content, logoUrl }: Props) {
  const { contact, general, social } = settings;
  const year = new Date().getFullYear();
  const links = [
    { href: `/${locale}`, label: dict.nav.home },
    { href: `/${locale}/vehicles`, label: dict.nav.fleet },
    { href: `/${locale}/about`, label: dict.nav.about },
    { href: `/${locale}/contact`, label: dict.nav.contact },
  ];

  return (
    <footer className="on-dark bg-night text-white">
      <div className="container-x grid gap-14 py-20 md:grid-cols-2 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <Logo variant="white" size="large" logoUrl={logoUrl} />
          <p className="mt-8 max-w-sm leading-relaxed text-white/70">{content.description}</p>
          <PageWhatsAppLink
            className="mt-8 inline-flex h-12 items-center gap-3 rounded-xs border border-white/40 px-6 text-sm font-semibold transition-colors hover:border-white hover:bg-white hover:text-coal"
          >
            <WhatsAppIcon className="size-5" />
            {dict.common.whatsapp}
          </PageWhatsAppLink>
          {hasSocial(social) && (
            <div className="mt-10">
              <p className="mb-3 text-xs font-semibold text-white/60">{dict.footer.followUs}</p>
              <SocialLinks social={social} tone="dark" />
            </div>
          )}
        </div>

        <div className="lg:col-span-2">
          <h2 className="text-xs font-semibold text-white/60">{dict.footer.quickLinks}</h2>
          <ul className="mt-6 space-y-3.5">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-white/75 transition-colors hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h2 className="text-xs font-semibold text-white/60">{dict.footer.contact}</h2>
          <ul className="mt-6 space-y-4 text-white/75">
            <li>
              <PageWhatsAppLink className="flex items-center gap-3 hover:text-white">
                <WhatsAppIcon className="size-4 shrink-0 text-white/60" />
                <span dir="ltr">{contact.phone || `+${contact.whatsappNumber}`}</span>
              </PageWhatsAppLink>
            </li>
            {contact.phone && contact.phone.replace(/\D/g, "") !== contact.whatsappNumber && (
              <li>
                <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="flex items-center gap-3 hover:text-white">
                  <Phone className="size-4 shrink-0 text-white/60" />
                  <span dir="ltr">{contact.phone}</span>
                </a>
              </li>
            )}
            {contact.email && (
              <li>
                <a href={`mailto:${contact.email}`} className="flex items-center gap-3 break-all hover:text-white">
                  <Mail className="size-4 shrink-0 text-white/60" />
                  {contact.email}
                </a>
              </li>
            )}
            {contact.address && (
              <li className="flex items-start gap-3">
                <MapPin className="mt-1 size-4 shrink-0 text-white/60" />
                <span>{contact.address}</span>
              </li>
            )}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h2 className="text-xs font-semibold text-white/60">{dict.footer.legal}</h2>
          <ul className="mt-6 space-y-3.5">
            <li>
              <Link href={`/${locale}/privacy`} className="text-white/75 hover:text-white">
                {dict.footer.privacy}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/terms`} className="text-white/75 hover:text-white">
                {dict.footer.terms}
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-2 py-6 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <span dir="ltr">{year}</span> {general.companyName}. {dict.footer.rights}
          </p>
        </div>
      </div>
    </footer>
  );
}
