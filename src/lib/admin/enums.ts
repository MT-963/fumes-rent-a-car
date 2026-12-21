export const CATEGORY_VALUES = [
  "economy", "compact", "hatchback", "sedan", "suv", "crossover",
  "station_wagon", "minivan", "van", "luxury", "convertible", "pickup",
] as const;
export const TRANSMISSION_VALUES = ["manual", "automatic", "semi_automatic"] as const;
export const FUEL_VALUES = ["petrol", "diesel", "hybrid", "plug_in_hybrid", "electric", "lpg"] as const;
export const CURRENCY_VALUES = ["TRY", "EUR", "USD", "GBP"] as const;

export const IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"] as const;
export const MAX_SOURCE_IMAGE_BYTES = 15 * 1024 * 1024;
