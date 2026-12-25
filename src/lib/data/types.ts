export const VEHICLE_CATEGORIES = [
  "economy", "compact", "hatchback", "sedan", "suv", "crossover",
  "station_wagon", "minivan", "van", "luxury", "convertible", "pickup",
] as const;
export const TRANSMISSIONS = ["manual", "automatic", "semi_automatic"] as const;
export const FUEL_TYPES = ["petrol", "diesel", "hybrid", "plug_in_hybrid", "electric", "lpg"] as const;
export const CURRENCIES = ["TRY", "EUR", "USD", "GBP"] as const;

/** Slug of a row in vehicle_categories (managed from /admin/categories). */
export type VehicleCategory = string;
export const AVAILABILITIES = ["available", "rented", "unavailable"] as const;
export type Availability = (typeof AVAILABILITIES)[number];
export type Transmission = (typeof TRANSMISSIONS)[number];
export type FuelType = (typeof FUEL_TYPES)[number];

export type VehicleImageView = {
  id: string;
  url: string;
  width: number | null;
  height: number | null;
  isPrimary: boolean;
};

/** A vehicle as shown on the public site, already localized. */
export type VehicleView = {
  id: string;
  slug: string;
  brand: string;
  model: string;
  name: string;
  description: string | null;
  features: string[];
  modelYear: number | null;
  category: VehicleCategory | null;
  /** Only set when the administrator manages it. */
  availability: Availability | null;
  transmission: Transmission | null;
  fuelType: FuelType | null;
  passengerCapacity: number | null;
  doors: number | null;
  /** Litres. */
  luggageCapacity: number | null;
  /** Suitcases that fit, from the rental request settings. */
  bags: { large: number; small: number } | null;
  airConditioning: boolean | null;
  /** Only set when the admin enabled "show price" and a price exists. */
  dailyPrice: number | null;
  currency: string;
  isFeatured: boolean;
  displayOrder: number;
  images: VehicleImageView[];
  primaryImage: VehicleImageView | null;
};
