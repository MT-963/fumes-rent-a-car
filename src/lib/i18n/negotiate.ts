import { isLocale, type Locale } from "./config.ts";

/** Shown to visitors whose device uses none of the website's languages. */
export const INTERNATIONAL_LOCALE: Locale = "en";

/**
 * The website language for an Accept-Language header, in the visitor's own order
 * of preference. Null when the header names no language at all, as with most
 * search engines and link previews: the site default applies to them.
 */
export function localeFromHeader(header: string | null | undefined): Locale | null {
  const wanted = (header ?? "")
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().toLowerCase().split(";");
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      return { language: tag.trim().split("-")[0], q: q ? Number(q.slice(2)) || 0 : 1 };
    })
    .filter((x) => /^[a-z]{2,8}$/.test(x.language) && x.q > 0)
    .sort((a, b) => b.q - a.q);
  if (!wanted.length) return null;
  return wanted.map((x) => x.language).find(isLocale) ?? INTERNATIONAL_LOCALE;
}
