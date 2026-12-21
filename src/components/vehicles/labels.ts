import type { Dictionary } from "@/lib/i18n/dictionaries/tr";

/** The subset of translations vehicle UI needs (safe to pass to client components). */
export function vehicleLabels(dict: Dictionary) {
  return {
    categories: dict.categories,
    transmissions: dict.transmissions,
    fuels: dict.fuels,
    vehicle: dict.vehicle,
    viewDetails: dict.common.viewDetails,
    inquire: dict.common.inquire,
    perDay: dict.common.perDay,
    whatsappTemplate: dict.whatsapp.vehicle,
  };
}
export type VehicleLabels = ReturnType<typeof vehicleLabels>;
