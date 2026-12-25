/** Rules of "Find my car": node --experimental-strip-types --test tests/match.test.mjs */
import { test } from "node:test";
import assert from "node:assert/strict";
import { matchVehicles } from "../src/lib/vehicles/match.ts";

const car = (slug, o = {}) => ({ slug, category: null, transmission: "automatic", fuelType: "petrol", passengerCapacity: null, luggageCapacity: null, bags: null, airConditioning: true, displayOrder: 0, ...o });
const fleet = [
  car("duster", { category: "suv", passengerCapacity: 5, displayOrder: 1 }),
  car("sandero", { category: "crossover", passengerCapacity: 5, displayOrder: 2 }),
  car("bayon", { category: "crossover", displayOrder: 3 }),
  car("c5", { category: "suv", fuelType: "hybrid", displayOrder: 4 }),
];
const ask = (o) => matchVehicles(fleet, { passengers: 4, luggage: 2, journey: "mixed", category: "", transmission: "", priority: "comfort", ...o });
const find = (list, slug) => list.find((m) => m.slug === slug);

test("recorded seats that are too few exclude a car", () => {
  const slugs = ask({ passengers: 6 }).map((m) => m.slug);
  assert.deepEqual(slugs.sort(), ["bayon", "c5"]);
});
test("unknown seats stay, but as something to ask", () => {
  const c5 = find(ask({ passengers: 6 }), "c5");
  assert.ok(c5.warnings.includes("capacity") && !c5.reasons.includes("capacity"));
});
test("no car is left when every recorded capacity is too small", () => {
  assert.deepEqual(matchVehicles(fleet.slice(0, 2), { passengers: 7, luggage: 0, journey: "city", category: "", transmission: "", priority: "city" }), []);
});
test("missing luggage space is never presented as a reason", () => {
  for (const m of ask({ priority: "luggage" })) assert.ok(!m.reasons.includes("luggage") && m.warnings.includes("luggage"));
  for (const m of ask({ luggage: 0 })) assert.ok(!m.warnings.includes("luggage"));
});
test("a chosen category wins and the others say they differ", () => {
  const list = ask({ category: "crossover" });
  assert.equal(list[0].slug, "sandero");
  assert.ok(find(list, "duster").warnings.includes("category"));
});
test("mountain family trip prefers the SUV with recorded seats", () => assert.equal(ask({ journey: "mountain", priority: "family" })[0].slug, "duster"));
test("fuel economy explains the hybrid", () => assert.ok(find(ask({ priority: "economy" }), "c5").reasons.includes("hybrid")));
test("same answers always give the same order", () => assert.deepEqual(ask({}), ask({})));

test("recorded suitcases count for a car, or against it when there are more pieces", () => {
  const cars = [car("big", { bags: { large: 4, small: 2 } }), car("little", { bags: { large: 1, small: 2 } })];
  const [first, second] = matchVehicles(cars, { passengers: 2, luggage: 5, journey: "mixed", category: "", transmission: "", priority: "luggage" });
  assert.equal(first.slug, "big");
  assert.ok(first.reasons.includes("bags") && !first.warnings.includes("bags"));
  assert.ok(second.warnings.includes("bags") && !second.reasons.includes("bags"));
});
