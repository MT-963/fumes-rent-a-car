export const locales = ["tr", "ar", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "tr";

export const localeMeta: Record<Locale, { label: string; short: string; dir: "ltr" | "rtl"; htmlLang: string; ogLocale: string }> = {
  tr: { label: "Türkçe", short: "TR", dir: "ltr", htmlLang: "tr", ogLocale: "tr_TR" },
  ar: { label: "العربية", short: "العربية", dir: "rtl", htmlLang: "ar", ogLocale: "ar_AR" },
  en: { label: "English", short: "EN", dir: "ltr", htmlLang: "en", ogLocale: "en_US" },
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (locales as readonly string[]).includes(value);
}
