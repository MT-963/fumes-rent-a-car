import "server-only";
import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/public";
import { STORAGE_BUCKETS, storagePublicUrl } from "@/lib/supabase/env";
import { getDictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import { defaultPages, defaultSettings, withDefaults } from "@/content/defaults";
import {
  pageSchemas,
  settingSchemas,
  type PageContentMap,
  type PageKey,
  type SiteSettings,
} from "@/content/types";
import type { VehicleView, Availability, Transmission, FuelType } from "./types";

// `*` keeps the site working while a newer migration (e.g. availability) is not applied yet.
const VEHICLE_SELECT = `
  *,
  vehicle_translations ( locale, name, description, features ),
  vehicle_images ( id, storage_path, width, height, is_primary, display_order )
`;

type VehicleRow = {
  id: string;
  slug: string;
  brand: string;
  model: string;
  model_year: number | null;
  category: string | null;
  availability?: string | null;
  transmission: string | null;
  fuel_type: string | null;
  passenger_capacity: number | null;
  doors: number | null;
  luggage_capacity: number | null;
  air_conditioning: boolean | null;
  daily_price: number | null;
  currency: string;
  show_price: boolean;
  is_featured: boolean;
  display_order: number;
  vehicle_translations: { locale: string; name: string; description: string | null; features: string[] }[];
  vehicle_images: { id: string; storage_path: string; width: number | null; height: number | null; is_primary: boolean; display_order: number }[];
};

export function toVehicleView(row: VehicleRow, locale: Locale, luggage: SiteSettings["inquiry"]["luggage"] = {}): VehicleView {
  const t =
    row.vehicle_translations.find((x) => x.locale === locale) ??
    row.vehicle_translations.find((x) => x.locale === "tr") ??
    null;

  const images = [...row.vehicle_images]
    .sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.display_order - b.display_order)
    .map((img) => ({
      id: img.id,
      url: storagePublicUrl(STORAGE_BUCKETS.vehicles, img.storage_path)!,
      width: img.width,
      height: img.height,
      isPrimary: img.is_primary,
    }));

  return {
    id: row.id,
    slug: row.slug,
    brand: row.brand,
    model: row.model,
    name: t?.name || `${row.brand} ${row.model}`,
    description: t?.description || null,
    features: (t?.features ?? []).filter(Boolean),
    modelYear: row.model_year,
    category: row.category,
    availability: (row.availability ?? null) as Availability | null,
    transmission: row.transmission as Transmission | null,
    fuelType: row.fuel_type as FuelType | null,
    passengerCapacity: row.passenger_capacity,
    doors: row.doors,
    luggageCapacity: row.luggage_capacity,
    bags: luggage[row.slug] ?? null,
    airConditioning: row.air_conditioning,
    dailyPrice: row.show_price && row.daily_price != null ? Number(row.daily_price) : null,
    currency: row.currency,
    isFeatured: row.is_featured,
    displayOrder: row.display_order,
    images,
    primaryImage: images[0] ?? null,
  };
}

const fetchActiveVehicleRows = cache(async (): Promise<VehicleRow[]> => {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("vehicles")
    .select(VEHICLE_SELECT)
    .eq("is_active", true)
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Failed to load vehicles: ${error.message}`);
  return (data ?? []) as unknown as VehicleRow[];
});

export async function getVehicles(locale: Locale): Promise<VehicleView[]> {
  const [rows, settings] = await Promise.all([fetchActiveVehicleRows(), getSiteSettings()]);
  return rows.map((r) => toVehicleView(r, locale, settings.inquiry.luggage));
}

export async function getFeaturedVehicles(locale: Locale, limit = 6): Promise<VehicleView[]> {
  const all = await getVehicles(locale);
  const featured = all.filter((v) => v.isFeatured);
  return (featured.length ? featured : all).slice(0, limit);
}

export async function getVehicleBySlug(locale: Locale, slug: string): Promise<VehicleView | null> {
  const all = await getVehicles(locale);
  return all.find((v) => v.slug === slug) ?? null;
}

export async function getActiveVehicleSlugs(): Promise<{ slug: string; updatedAt: string }[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("vehicles")
    .select("slug, updated_at")
    .eq("is_active", true);
  if (error) throw new Error(`Failed to load vehicle slugs: ${error.message}`);
  return (data ?? []).map((r) => ({ slug: r.slug, updatedAt: r.updated_at }));
}

/* ---------------------------- categories ---------------------------- */

/** Category names for a locale. Built-in names are used until the categories migration is applied. */
export const getCategoryNames = cache(async (locale: Locale): Promise<Record<string, string>> => {
  const builtIn: Record<string, string> = getDictionary(locale).categories;
  const { data, error } = await createPublicClient()
    .from("vehicle_categories")
    .select("slug, name_tr, name_ar, name_en")
    .order("display_order");
  if (error || !data?.length) return builtIn;
  return Object.fromEntries(data.map((c) => [c.slug, c[`name_${locale}`]]));
});

/* ----------------------------- settings ----------------------------- */

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  const supabase = createPublicClient();
  const { data, error } = await supabase.from("site_settings").select("setting_key, setting_value");
  if (error) throw new Error(`Failed to load settings: ${error.message}`);

  const result: SiteSettings = structuredClone(defaultSettings);
  for (const row of data ?? []) {
    const key = row.setting_key as keyof SiteSettings;
    if (!(key in settingSchemas)) continue;
    const parsed = settingSchemas[key].safeParse(row.setting_value);
    if (parsed.success) (result as Record<string, unknown>)[key] = parsed.data;
  }
  return result;
});

/* ------------------------------- pages ------------------------------ */

const fetchPageRows = cache(async (locale: Locale) => {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("page_translations")
    .select("page_key, content")
    .eq("locale", locale);
  if (error) throw new Error(`Failed to load page content: ${error.message}`);
  return data ?? [];
});

export async function getPageContent<K extends PageKey>(key: K, locale: Locale): Promise<PageContentMap[K]> {
  const rows = await fetchPageRows(locale);
  const row = rows.find((r) => r.page_key === key);
  if (row) {
    const parsed = pageSchemas[key].safeParse(withDefaults(defaultPages[locale][key], row.content));
    if (parsed.success) return parsed.data as PageContentMap[K];
  }
  return defaultPages[locale][key];
}

export function assetUrl(path: string | null | undefined) {
  return storagePublicUrl(STORAGE_BUCKETS.assets, path);
}
