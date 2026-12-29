import { z } from "zod";

/* ---------------------------------------------------------------------------
 * Editable page content (stored in public.page_translations.content).
 * The schemas are used both to validate admin input and to parse DB rows.
 * ------------------------------------------------------------------------- */

const text = (max = 300) => z.string().trim().min(1).max(max);
const longText = (max = 8000) => z.string().trim().min(1).max(max);

export const homeContentSchema = z.object({
  hero: z.object({
    eyebrow: text(80),
    title: text(120),
    description: text(400),
    primaryCta: text(60),
    secondaryCta: text(60),
  }),
  why: z.object({
    eyebrow: text(80),
    title: text(140),
    description: text(400),
    items: z
      .array(z.object({ title: text(80), description: text(300) }))
      .length(5),
  }),
  fleet: z.object({ eyebrow: text(80), title: text(140), description: text(400) }),
  how: z.object({
    eyebrow: text(80),
    title: text(140),
    steps: z.array(z.object({ title: text(100), description: text(300) })).length(3),
  }),
  services: z.object({
    eyebrow: text(80),
    title: text(140),
    description: text(400),
    items: z.array(z.object({ title: text(80), description: text(300) })).length(3),
  }),
  about: z.object({ eyebrow: text(80), title: text(140), body: longText(2000) }),
  trust: z.object({
    eyebrow: text(80),
    title: text(140),
    items: z.array(z.object({ title: text(80), description: text(300) })).length(3),
  }),
  contact: z.object({ eyebrow: text(80), title: text(140), description: text(400) }),
  cta: z.object({ title: text(140), description: text(400), button: text(60) }),
});

export const aboutContentSchema = z.object({
  title: text(140),
  intro: text(600),
  body: longText(6000),
  values: z.array(z.object({ title: text(80), description: text(300) })).length(3),
});

export const contactContentSchema = z.object({
  title: text(140),
  description: text(600),
});

export const footerContentSchema = z.object({
  description: text(400),
});

export const legalContentSchema = z.object({
  title: text(140),
  body: longText(20000),
  needsReview: z.boolean(),
});

export type HomeContent = z.infer<typeof homeContentSchema>;
export type AboutContent = z.infer<typeof aboutContentSchema>;
export type ContactContent = z.infer<typeof contactContentSchema>;
export type FooterContent = z.infer<typeof footerContentSchema>;
export type LegalContent = z.infer<typeof legalContentSchema>;

export const pageSchemas = {
  home: homeContentSchema,
  about: aboutContentSchema,
  contact: contactContentSchema,
  footer: footerContentSchema,
  privacy: legalContentSchema,
  terms: legalContentSchema,
} as const;

export type PageKey = keyof typeof pageSchemas;
export const PAGE_KEYS = Object.keys(pageSchemas) as PageKey[];

export type PageContentMap = {
  home: HomeContent;
  about: AboutContent;
  contact: ContactContent;
  footer: FooterContent;
  privacy: LegalContent;
  terms: LegalContent;
};

/* ---------------------------------------------------------------------------
 * Site settings (public.site_settings, one JSON value per key)
 * ------------------------------------------------------------------------- */

const optionalUrl = z
  .string()
  .trim()
  .max(300)
  .refine((v) => v === "" || /^https:\/\/[^\s]+$/i.test(v), "https URL required")
  .default("");

const localized = (max: number) =>
  z.object({ tr: z.string().trim().max(max), ar: z.string().trim().max(max), en: z.string().trim().max(max) });

export const generalSettingsSchema = z.object({
  companyName: z.string().trim().min(1).max(80),
  defaultLocale: z.enum(["tr", "ar", "en"]),
  logoPath: z.string().max(400).nullable().default(null),
  heroImagePath: z.string().max(400).nullable().default(null),
});

export const contactSettingsSchema = z.object({
  whatsappNumber: z
    .string()
    .trim()
    .regex(/^[1-9]\d{7,14}$/, "International format without + or spaces, e.g. 905616119228"),
  phone: z.string().trim().max(40).default(""),
  email: z
    .string()
    .trim()
    .max(160)
    .refine((v) => v === "" || z.email().safeParse(v).success, "Invalid email")
    .default(""),
  address: z.string().trim().max(300).default(""),
  workingHours: localized(160).default({ tr: "", ar: "", en: "" }),
  mapUrl: optionalUrl,
});

export const socialSettingsSchema = z.object({
  instagram: optionalUrl,
  facebook: optionalUrl,
  x: optionalUrl,
  tiktok: optionalUrl,
  youtube: optionalUrl,
  linkedin: optionalUrl,
});

export const seoSettingsSchema = z.object({
  siteUrl: optionalUrl,
  title: localized(70),
  description: localized(170),
  ogImagePath: z.string().max(400).nullable().default(null),
});

/** Visitor statistics stay off until the administrator switches them on. */
export const analyticsSettingsSchema = z.object({ enabled: z.boolean() });

const suitcases = z.number().int().min(0).max(20);
export const inquirySettingsSchema = z.object({
  /** Optional services (ids from src/lib/inquiry/services.ts) that are switched off. */
  disabledServices: z.array(z.string().regex(/^[a-z_]{1,40}$/)).max(40).default([]),
  /** Suitcases that fit in each car, by vehicle slug. */
  luggage: z.record(z.string().max(120), z.object({ large: suitcases, small: suitcases })).default({}),
});

/** The company's rating on Google, typed in by an administrator from the Google listing. */
export const reviewsSettingsSchema = z.object({
  enabled: z.boolean(),
  rating: z.number().min(1).max(5),
  count: z.number().int().min(1).max(1_000_000),
  /** The day the numbers were read on Google; shown beside them above the reviews. */
  asOf: z.iso.date().or(z.literal("")).default(""),
  url: optionalUrl,
});

export type GeneralSettings = z.infer<typeof generalSettingsSchema>;
export type ContactSettings = z.infer<typeof contactSettingsSchema>;
export type SocialSettings = z.infer<typeof socialSettingsSchema>;
export type SeoSettings = z.infer<typeof seoSettingsSchema>;

export const settingSchemas = {
  general: generalSettingsSchema,
  contact: contactSettingsSchema,
  social: socialSettingsSchema,
  seo: seoSettingsSchema,
  analytics: analyticsSettingsSchema,
  inquiry: inquirySettingsSchema,
  reviews: reviewsSettingsSchema,
} as const;

export type SettingKey = keyof typeof settingSchemas;

export type SiteSettings = {
  general: GeneralSettings;
  contact: ContactSettings;
  social: SocialSettings;
  seo: SeoSettings;
  analytics: z.infer<typeof analyticsSettingsSchema>;
  inquiry: z.infer<typeof inquirySettingsSchema>;
  reviews: z.infer<typeof reviewsSettingsSchema>;
};
