import { z } from "zod";
import { AVAILABILITY_VALUES, CURRENCY_VALUES, FUEL_VALUES, TRANSMISSION_VALUES } from "./enums";

const optionalInt = (min: number, max: number) =>
  z.union([z.number().int().min(min).max(max), z.null()]);

export const translationSchema = z.object({
  locale: z.enum(["tr", "ar", "en"]),
  name: z.string().trim().min(1, "required").max(120),
  description: z.string().trim().max(5000).default(""),
  features: z.array(z.string().trim().min(1).max(160)).max(50).default([]),
});

export const vehicleInputSchema = z.object({
  brand: z.string().trim().min(1, "required").max(60),
  model: z.string().trim().min(1, "required").max(80),
  slug: z
    .string()
    .trim()
    .min(1, "required")
    .max(120)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "slug"),
  model_year: optionalInt(1980, 2100),
  category: z.union([z.string().regex(/^[a-z0-9]+(_[a-z0-9]+)*$/).max(60), z.null()]),
  availability: z.union([z.enum(AVAILABILITY_VALUES), z.null()]),
  transmission: z.union([z.enum(TRANSMISSION_VALUES), z.null()]),
  fuel_type: z.union([z.enum(FUEL_VALUES), z.null()]),
  passenger_capacity: optionalInt(1, 60),
  doors: optionalInt(1, 10),
  luggage_capacity: optionalInt(0, 5000),
  air_conditioning: z.union([z.boolean(), z.null()]),
  daily_price: z.union([z.number().min(0).max(99_999_999), z.null()]),
  currency: z.enum(CURRENCY_VALUES),
  show_price: z.boolean(),
  is_active: z.boolean(),
  is_featured: z.boolean(),
  display_order: z.number().int().min(-100000).max(100000),
  translations: z
    .array(translationSchema)
    .length(3)
    .refine((arr) => new Set(arr.map((t) => t.locale)).size === 3, "locales"),
});

export type VehicleInput = z.infer<typeof vehicleInputSchema>;
