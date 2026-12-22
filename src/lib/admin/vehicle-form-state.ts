import type { Locale } from "@/lib/i18n/config";

export type VehicleFormState = {
  brand: string;
  model: string;
  slug: string;
  model_year: string;
  category: string;
  availability: string;
  transmission: string;
  fuel_type: string;
  passenger_capacity: string;
  doors: string;
  luggage_capacity: string;
  air_conditioning: "" | "yes" | "no";
  daily_price: string;
  currency: string;
  show_price: boolean;
  is_active: boolean;
  is_featured: boolean;
  display_order: string;
  translations: Record<Locale, { name: string; description: string; features: string }>;
};

export type VehicleFormInitial = VehicleFormState;

export const emptyVehicleForm = (displayOrder = 0): VehicleFormState => ({
  brand: "", model: "", slug: "", model_year: "", category: "", availability: "", transmission: "", fuel_type: "",
  passenger_capacity: "", doors: "", luggage_capacity: "", air_conditioning: "", daily_price: "",
  currency: "TRY", show_price: false, is_active: true, is_featured: false, display_order: String(displayOrder),
  translations: { tr: { name: "", description: "", features: "" }, ar: { name: "", description: "", features: "" }, en: { name: "", description: "", features: "" } },
});

