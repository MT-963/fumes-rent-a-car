import { z } from "zod";
import { locales } from "@/lib/i18n/config";

export const FORMATS = {
  portrait: { width: 1080, height: 1350, safeTop: 72, safeBottom: 72 },
  square: { width: 1080, height: 1080, safeTop: 64, safeBottom: 64 },
  story: { width: 1080, height: 1920, safeTop: 250, safeBottom: 340 },
  status: { width: 1080, height: 1920, safeTop: 250, safeBottom: 340 },
} as const;
export type FormatKey = keyof typeof FORMATS;
export const FORMAT_KEYS = Object.keys(FORMATS) as [FormatKey, ...FormatKey[]];

export const LAYOUT_KEYS = ["showcase", "editorial", "specs", "inquiry", "offer"] as const;
export type LayoutKey = (typeof LAYOUT_KEYS)[number];

/** Everything needed to draw a design again. Stored in marketing_campaigns.design. */
export const designSchema = z.object({
  layout: z.enum(LAYOUT_KEYS),
  format: z.enum(FORMAT_KEYS),
  locale: z.enum(locales),
  imageId: z.uuid().nullable(),
  headline: z.string().max(90),
  text: z.string().max(220),
  cta: z.string().max(60),
  caption: z.string().max(2200),
  showSpecs: z.boolean(),
  focusX: z.number().min(0).max(100),
  focusY: z.number().min(0).max(100),
  zoom: z.number().min(1).max(2.5),
});
export type Design = z.infer<typeof designSchema>;

export const campaignInputSchema = z.object({
  name: z.string().trim().min(1).max(120),
  vehicle_id: z.uuid().nullable(),
  design: designSchema,
});
export type CampaignInput = z.infer<typeof campaignInputSchema>;
export type Campaign = CampaignInput & { id: string; updated_at: string };
