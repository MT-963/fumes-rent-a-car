import type { Locale } from "./config";

/** Replace {placeholders} in a translated string. */
export function fmt(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    key in values ? String(values[key]) : `{${key}}`,
  );
}

const numberLocales: Record<Locale, string> = { tr: "tr-TR", ar: "ar", en: "en-US" };

export function formatPrice(value: number, currency: string, locale: Locale): string {
  return new Intl.NumberFormat(numberLocales[locale], {
    style: "currency",
    currency,
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
    // Western digits keep prices consistent across the three languages.
    numberingSystem: "latn",
  }).format(value);
}

export function formatDate(value: string | Date, locale: Locale): string {
  return new Intl.DateTimeFormat(numberLocales[locale], {
    dateStyle: "medium",
    numberingSystem: "latn",
  }).format(new Date(value));
}

/** Date and time in Türkiye. */
export function formatDateTime(value: string, locale: Locale): string {
  return new Intl.DateTimeFormat(numberLocales[locale], { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Istanbul", numberingSystem: "latn" }).format(new Date(value));
}

/** Build a localized public path, e.g. lp("en", "/vehicles") => "/en/vehicles" */
export function lp(locale: Locale, path = ""): string {
  const clean = path === "/" ? "" : path;
  return `/${locale}${clean}`;
}
