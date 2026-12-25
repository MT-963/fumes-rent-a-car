import type { VehicleView } from "@/lib/data/types";
import { fmt } from "@/lib/i18n/format";

type Labels = { luggageValue: string; bagsValue: string };

/** Luggage space in words: suitcases when they are recorded, otherwise litres, otherwise nothing. */
export function luggageText(v: Pick<VehicleView, "bags" | "luggageCapacity">, t: Labels): string | null {
  if (v.bags) return fmt(t.bagsValue, v.bags);
  return v.luggageCapacity !== null ? fmt(t.luggageValue, { n: v.luggageCapacity }) : null;
}
