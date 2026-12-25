import { Calendar, Cog, Fuel, Luggage, Snowflake, Users } from "lucide-react";
import type { VehicleView } from "@/lib/data/types";
import { fmt } from "@/lib/i18n/format";
import { luggageText } from "@/lib/vehicles/luggage";
import type { VehicleLabels } from "./labels";

/** Compact spec row. Renders only values that exist in the database. */
export function VehicleSpecRow({ vehicle, labels }: { vehicle: VehicleView; labels: VehicleLabels }) {
  const items = [
    vehicle.modelYear != null && { key: "year", Icon: Calendar, label: labels.vehicle.year, value: String(vehicle.modelYear) },
    vehicle.transmission && { key: "tr", Icon: Cog, label: labels.vehicle.transmission, value: labels.transmissions[vehicle.transmission] },
    vehicle.fuelType && { key: "fuel", Icon: Fuel, label: labels.vehicle.fuel, value: labels.fuels[vehicle.fuelType] },
    vehicle.passengerCapacity != null && {
      key: "pax",
      Icon: Users,
      label: labels.vehicle.passengers,
      value: fmt(labels.vehicle.passengersValue, { n: vehicle.passengerCapacity }),
    },
    luggageText(vehicle, labels.vehicle) && { key: "bags", Icon: Luggage, label: labels.vehicle.luggage, value: luggageText(vehicle, labels.vehicle)! },
    vehicle.airConditioning && { key: "ac", Icon: Snowflake, label: labels.vehicle.airConditioning, value: labels.vehicle.airConditioning },
  ].filter(Boolean) as { key: string; Icon: typeof Calendar; label: string; value: string }[];

  if (!items.length) return null;
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[0.82rem] text-muted">
      {items.map(({ key, Icon, label, value }) => (
        <li key={key} className="flex items-center gap-1.5" title={label}>
          <Icon className="size-3.5 text-muted" aria-hidden />
          <span className="sr-only">{label}: </span>
          <span dir={key === "year" ? "ltr" : undefined}>{value}</span>
        </li>
      ))}
    </ul>
  );
}
