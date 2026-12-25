import type { VehicleView } from "@/lib/data/types";

/**
 * "Find my car": fixed rules over the specifications in the database.
 * - A recorded number of seats that is too small removes the vehicle.
 * - Nothing missing is guessed: it becomes a question for the customer to ask.
 */
export const JOURNEYS = ["city", "highway", "mountain", "mixed"] as const;
export const PRIORITIES = ["economy", "comfort", "family", "luggage", "suv", "city"] as const;
export type Journey = (typeof JOURNEYS)[number];
export type Priority = (typeof PRIORITIES)[number];
/** An empty category or transmission means "no preference". */
export type Answers = { passengers: number; luggage: number; journey: Journey; category: string; transmission: string; priority: Priority };

export type Reason = "capacity" | "category" | "transmission" | "hybrid" | "suvMountain" | "compactCity" | "suvFamily" | "suvComfort" | "ac" | "luggage" | "bags";
export type Warning = "capacity" | "luggage" | "bags" | "category" | "transmission";
export type Match = { slug: string; score: number; reasons: Reason[]; warnings: Warning[] };
type Specs = Pick<VehicleView, "slug" | "category" | "transmission" | "fuelType" | "passengerCapacity" | "luggageCapacity" | "bags" | "airConditioning" | "displayOrder">;

const COMPACT = ["economy", "compact", "hatchback"];
const ROOMY = ["suv", "minivan", "van", "station_wagon"];
const LOW_FUEL = ["hybrid", "plug_in_hybrid", "electric"];

export function matchVehicles(vehicles: Specs[], a: Answers): Match[] {
  const matches = vehicles.flatMap((v): (Match & { order: number })[] => {
    if (v.passengerCapacity !== null && v.passengerCapacity < a.passengers) return [];
    let score = 0;
    const reasons: Reason[] = [];
    const warnings: Warning[] = [];
    const add = (points: number, reason?: Reason) => {
      score += points;
      if (reason && !reasons.includes(reason)) reasons.push(reason);
    };
    const suv = v.category === "suv";
    const compact = COMPACT.includes(v.category ?? "");
    const roomy = ROOMY.includes(v.category ?? "");
    const lowFuel = LOW_FUEL.includes(v.fuelType ?? "");

    if (v.passengerCapacity !== null) add(10, "capacity");
    else warnings.push("capacity");

    if (a.category) {
      if (v.category === a.category) add(12, "category");
      else warnings.push("category");
    }
    if (a.transmission) {
      if (v.transmission === a.transmission) add(8, "transmission");
      else warnings.push("transmission");
    }

    if ((a.journey === "mountain" || a.journey === "mixed") && (suv || v.category === "crossover")) add(suv ? 6 : 4, suv ? "suvMountain" : undefined);
    if (a.journey === "city" && compact) add(5, "compactCity");
    if (a.journey === "city" && lowFuel) add(3, "hybrid");
    if (a.journey === "highway" && suv) add(3, "suvComfort");

    if (a.priority === "economy" && lowFuel) add(8, "hybrid");
    if (a.priority === "economy" && compact) add(4);
    if (a.priority === "comfort" && suv) add(6, "suvComfort");
    if (a.priority === "family" && roomy) add(7, suv ? "suvFamily" : undefined);
    if (a.priority === "suv" && suv) add(9, a.category ? undefined : "category");
    if (a.priority === "city" && compact) add(7, "compactCity");
    if (a.priority === "city" && v.category === "crossover") add(3);

    if (v.bags) {
      const pieces = v.bags.large + v.bags.small;
      const asked = a.luggage > 0 || a.priority === "luggage";
      if (a.luggage > pieces) warnings.push("bags");
      else add(a.priority === "luggage" ? pieces * 1.5 : a.luggage > 0 ? 2 : 0, asked ? "bags" : undefined);
    } else if (v.luggageCapacity !== null) add(a.priority === "luggage" ? v.luggageCapacity / 60 : a.luggage > 0 ? v.luggageCapacity / 200 : 0, a.luggage > 0 || a.priority === "luggage" ? "luggage" : undefined);
    else {
      if (a.luggage > 0) warnings.push("luggage");
      if (a.priority === "luggage" && roomy) add(4);
    }
    if (v.airConditioning) add(1, "ac");
    return [{ slug: v.slug, score, reasons, warnings, order: v.displayOrder }];
  });
  return matches.sort((x, y) => y.score - x.score || x.order - y.order).map(({ slug, score, reasons, warnings }) => ({ slug, score, reasons, warnings }));
}
