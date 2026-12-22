import type { Dictionary } from "@/lib/i18n/dictionaries/tr";
import type { Locale } from "@/lib/i18n/config";
import type { getSections } from "@/lib/data/content";

export type MenuLink = { href: string; label: string; exact?: boolean };
type Sections = Awaited<ReturnType<typeof getSections>>;

/** Sections without published content are left out, so no link leads to an empty page. */
export function siteMenus(locale: Locale, dict: Dictionary, has: Sections): { main: MenuLink[]; footer: MenuLink[] } {
  const c = dict.content.nav;
  const link = (path: string, label: string, exact?: boolean): MenuLink => ({ href: `/${locale}${path}`, label, exact });
  const about = link("/about", dict.nav.about);
  const secondary = has.services && has.destinations && has.blog;
  return {
    main: [
      link("", dict.nav.home, true),
      link("/vehicles", dict.nav.fleet),
      ...(has.services ? [link("/services", c.services)] : []),
      ...(has.destinations ? [link("/destinations", c.explore)] : []),
      ...(has.blog ? [link("/blog", c.blog)] : []),
      ...(secondary ? [] : [about]),
      link("/contact", dict.nav.contact),
    ],
    footer: [
      link("/vehicles", dict.nav.fleet),
      link("/find-my-car", c.find),
      link("/compare", c.compare),
      ...(has.services ? [link("/services", c.services)] : []),
      ...(has.offers ? [link("/offers", dict.content.offers.title)] : []),
      ...(has.destinations ? [link("/destinations", c.explore)] : []),
      ...(has.blog ? [link("/blog", c.blog)] : []),
      ...(has.gallery ? [link("/gallery", c.gallery)] : []),
      ...(has.faq ? [link("/faq", c.faq)] : []),
      about,
      link("/contact", dict.nav.contact),
    ],
  };
}
