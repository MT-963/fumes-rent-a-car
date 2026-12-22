import type { Dictionary } from "@/lib/i18n/dictionaries/tr";

/** The subset of translations vehicle UI needs (safe to pass to client components). */
export function vehicleLabels(dict: Dictionary, categories: Record<string, string>) {
  return {
    categories,
    availability: dict.availability,
    transmissions: dict.transmissions,
    fuels: dict.fuels,
    vehicle: dict.vehicle,
    viewDetails: dict.common.viewDetails,
    inquire: dict.common.inquire,
    perDay: dict.common.perDay,
    compare: { add: dict.content.compare.add, added: dict.content.compare.added, remove: dict.content.compare.remove, max: dict.content.compare.max },
    whatsappTemplate: dict.whatsapp.vehicle,
  };
}
export type VehicleLabels = ReturnType<typeof vehicleLabels>;
