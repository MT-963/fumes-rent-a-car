import type { VehicleView } from "@/lib/data/types";
import type { Dictionary } from "@/lib/i18n";
import { fmt } from "@/lib/i18n/format";
import { luggageText } from "@/lib/vehicles/luggage";
import type { InquiryVehicle } from "./provider";

/** A published car as the rental request shows it. Specifications that are not recorded are left out. */
export function inquiryVehicle(v: VehicleView, dict: Dictionary): InquiryVehicle {
  return {
    slug: v.slug,
    name: v.name,
    imageUrl: v.primaryImage?.url ?? null,
    seats: v.passengerCapacity,
    bags: v.bags,
    specs: [
      v.transmission && dict.transmissions[v.transmission],
      v.fuelType && dict.fuels[v.fuelType],
      v.passengerCapacity != null && fmt(dict.vehicle.passengersValue, { n: v.passengerCapacity }),
      luggageText(v, dict.vehicle),
      v.airConditioning && dict.vehicle.airConditioning,
    ].filter((x): x is string => !!x),
  };
}
