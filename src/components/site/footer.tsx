import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries/tr";
import type { FooterContent, SiteSettings } from "@/content/types";
import { Logo } from "./logo";
import { SocialLinks, hasSocial } from "./social-links";
import { WhatsAppIcon } from "@/components/icons/brand";

type Props = {
  locale: Locale;
  dict: Dictionary;
  settings: SiteSettings;
  content: FooterContent;
  whatsappUrl: string;
  logoUrl: string | null;
};

export function Footer({ locale, dict, settings, content, whatsappUrl, logoUrl }: Props) {
  const { contact, general, social } = settings;
  const year = new Date().getFullYear();
  const links = [
    { href: `/${locale}`, label: dict.nav.home },
    { href: `/${locale}/vehicles`, label: dict.nav.fleet },
    { href: `/${locale}/about`, label: dict.nav.about },
    { href: `/${locale}/contact`, label: dict.nav.contact },
  ];

  return (
    <footer className="border-t border-white/10 bg-ink text-white">
      <div className="container-x grid gap-14 py-20 md:grid-cols-2 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <Logo logoUrl={logoUrl} companyName={general.companyName} />
          <p className="mt-6 max-w-sm leading-relaxed text-white/60">{content.description}</p>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex h-12 items-center gap-3 rounded-xs bg-whatsapp px-6 text-sm font-semibold text-white transition hover:brightness-95"
          >
            <WhatsAppIcon className="size-5" />
            {dict.common.whatsapp}
          </a>
          {hasSocial(social) && (
            <div className="mt-10">
              <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-white/40 uppercase">{dict.footer.followUs}</p>
              <SocialLinks social={social} />
            </div>
          )}
        </div>

        <div className="lg:col-span-2">
          <h2 className="text-xs font-semibold tracking-[0.2em] text-gold uppercase">{dict.footer.quickLinks}</h2>
          <ul className="mt-6 space-y-3.5">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-white/70 transition-colors hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h2 className="text-xs font-semibold tracking-[0.2em] text-gold uppercase">{dict.footer.contact}</h2>
          <ul className="mt-6 space-y-4 text-white/70">
            <li>
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 hover:text-white">
                <WhatsAppIcon className="size-4 shrink-0 text-gold" />
                <span dir="ltr">{contact.phone || `+${contact.whatsappNumber}`}</span>
              </a>
            </li>
            {contact.phone && contact.phone.replace(/\D/g, "") !== contact.whatsappNumber && (
              <li>
                <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="flex items-center gap-3 hover:text-white">
                  <Phone className="size-4 shrink-0 text-gold" />
                  <span dir="ltr">{contact.phone}</span>
                </a>
              </li>
            )}
            {contact.email && (
              <li>
                <a href={`mailto:${contact.email}`} className="flex items-center gap-3 break-all hover:text-white">
                  <Mail className="size-4 shrink-0 text-gold" />
                  {contact.email}
                </a>
              </li>
            )}
            {contact.address && (
              <li className="flex items-start gap-3">
                <MapPin className="mt-1 size-4 shrink-0 text-gold" />
                <span>{contact.address}</span>
              </li>
            )}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h2 className="text-xs font-semibold tracking-[0.2em] text-gold uppercase">{dict.footer.legal}</h2>
          <ul className="mt-6 space-y-3.5">
            <li>
              <Link href={`/${locale}/privacy`} className="text-white/70 hover:text-white">
                {dict.footer.privacy}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/terms`} className="text-white/70 hover:text-white">
                {dict.footer.terms}
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-2 py-6 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <span dir="ltr">{year}</span> {general.companyName}. {dict.footer.rights}
          </p>
        </div>
      </div>
    </footer>
  );
}
