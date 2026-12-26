import { addDays, isDate, isTime, minutesBetween, type Moment } from "./dates.ts";
import { SERVICES, type ServiceDefinition, type ServiceId } from "./services.ts";

/** Where the search leads: the list of cars on the vehicles page. */
export const FLEET_ANCHOR = "fleet-list";

/* -------------------------------- places -------------------------------- */

export const PLACE_TYPES = ["tzx", "rzv", "ist", "saw", "hotel", "other"] as const;
export type PlaceType = (typeof PLACE_TYPES)[number];
export type AirportType = Exclude<PlaceType, "hotel" | "other">;
export type PlaceGroup = "airports" | "hotels" | "others";
/** The places the company serves. These are not branches or offices. */
export const PLACES: { type: PlaceType; group: PlaceGroup }[] = [
  { type: "tzx", group: "airports" },
  { type: "rzv", group: "airports" },
  { type: "ist", group: "airports" },
  { type: "saw", group: "airports" },
  { type: "hotel", group: "hotels" },
  { type: "other", group: "others" },
];
export const isAirport = (type: PlaceType | null): type is AirportType => type !== null && type !== "hotel" && type !== "other";

export type Place = {
  type: PlaceType | null;
  /** City or district, for a hotel or another place. */
  city: string;
  hotel: string;
  hotelUndecided: boolean;
  /** Address or Google Maps link, optional. */
  address: string;
};
export type ChildDetails = { age: string; height: string; weight: string };

/* --------------------------------- state -------------------------------- */

export type InquiryState = {
  pickup: Place;
  different: boolean;
  dropoff: Place;
  pickupDate: string | null;
  pickupTime: string | null;
  returnDate: string | null;
  returnTime: string | null;
  /** Slug of the chosen car. */
  vehicle: string | null;
  /** Quantities of the services that do not follow the places. */
  services: Partial<Record<ServiceId, number>>;
  /** One entry per child seat. */
  children: ChildDetails[];
  name: string;
  adults: number;
  kids: number;
  bags: number;
  flight: string;
  notes: string;
  /** Dates from an earlier visit had passed and were removed. */
  datesExpired: boolean;
};

const emptyPlace: Place = { type: null, city: "", hotel: "", hotelUndecided: false, address: "" };
export const EMPTY_INQUIRY: InquiryState = {
  pickup: emptyPlace, different: false, dropoff: emptyPlace,
  pickupDate: null, pickupTime: null, returnDate: null, returnTime: null,
  vehicle: null, services: {}, children: [],
  name: "", adults: 0, kids: 0, bags: 0, flight: "", notes: "", datesExpired: false,
};
export const LIMITS = { name: 80, city: 60, hotel: 100, address: 300, flight: 10, notes: 600, people: 20, bags: 20 } as const;

export const returnPlace = (s: InquiryState): Place => (s.different ? s.dropoff : s.pickup);
export const hasSearch = (s: InquiryState) => s.pickup.type !== null || s.pickupDate !== null;

/* -------------------------------- changes ------------------------------- */

export function setPickupType(s: InquiryState, type: PlaceType | null, city?: string): InquiryState {
  const next = { ...s, pickup: { ...s.pickup, type, ...(city === undefined ? {} : { city }) } };
  // The return airport has become the pickup airport: it is the same place again.
  return s.different && isAirport(type) && s.dropoff.type === type ? { ...next, different: false, dropoff: { ...s.dropoff, type: null } } : next;
}
export function setReturnType(s: InquiryState, type: PlaceType | null, city?: string): InquiryState {
  if (isAirport(type) && type === s.pickup.type) return { ...s, different: false, dropoff: { ...s.dropoff, type: null } };
  return { ...s, different: true, dropoff: { ...s.dropoff, type, ...(city === undefined ? {} : { city }) } };
}

/**
 * Hotel delivery, hotel collection and a different return place are the places
 * themselves, seen as services. Switching them changes the places, so the
 * same wish can never be stored in two states.
 */
export function serviceQuantity(s: InquiryState, def: ServiceDefinition): number {
  if (def.follows === "pickup_hotel") return s.pickup.type === "hotel" ? 1 : 0;
  if (def.follows === "return_hotel") return returnPlace(s).type === "hotel" ? 1 : 0;
  if (def.follows === "different_return") return s.different ? 1 : 0;
  if (!serviceVisible(s, def)) return 0;
  return Math.min(s.services[def.id] ?? 0, def.maxQuantity ?? 1);
}
export function serviceVisible(s: InquiryState, def: ServiceDefinition): boolean {
  return def.visibleWhen === "airport_pickup" ? isAirport(s.pickup.type) : true;
}
export function setServiceQuantity(s: InquiryState, def: ServiceDefinition, quantity: number): InquiryState {
  const on = quantity > 0;
  if (def.follows === "pickup_hotel") return setPickupType(s, on ? "hotel" : null);
  if (def.follows === "return_hotel") {
    if (on) return setReturnType(s, "hotel");
    // Back to the pickup place, or to another place when the pickup is the hotel itself.
    return s.pickup.type === "hotel" ? setReturnType(s, null) : { ...s, different: false, dropoff: { ...s.dropoff, type: null } };
  }
  if (def.follows === "different_return") return { ...s, different: on };
  const services = { ...s.services };
  if (on) services[def.id] = Math.min(quantity, def.maxQuantity ?? 1);
  else delete services[def.id];
  const children = def.id === "child_seat" ? Array.from({ length: services.child_seat ?? 0 }, (_, i) => s.children[i] ?? { age: "", height: "", weight: "" }) : s.children;
  return { ...s, services, children };
}

export type DatePatch = Partial<Pick<InquiryState, "pickupDate" | "pickupTime" | "returnDate" | "returnTime">>;
/** Applies dates and times and drops a return that would no longer be after the pickup. */
export function setDates(s: InquiryState, patch: DatePatch): InquiryState {
  const n: InquiryState = { ...s, ...patch, datesExpired: false };
  if (n.pickupDate && n.returnDate && n.returnDate < n.pickupDate) n.returnDate = null;
  // The return time starts as the pickup time, which gives whole days, and stays free to change.
  if (patch.pickupTime && !n.returnTime) n.returnTime = patch.pickupTime;
  if (n.pickupDate && n.returnDate === n.pickupDate && n.pickupTime && n.returnTime && n.returnTime <= n.pickupTime) n.returnTime = null;
  return n;
}
export function applyShortcut(s: InquiryState, days: number): InquiryState {
  if (!s.pickupDate) return s;
  return setDates(s, { returnDate: addDays(s.pickupDate, days), returnTime: s.pickupTime ?? s.returnTime });
}

/** Elapsed minutes, or null until both ends are chosen and in order. */
export function rentalMinutes(s: InquiryState): number | null {
  if (!s.pickupDate || !s.pickupTime || !s.returnDate || !s.returnTime) return null;
  const minutes = minutesBetween({ date: s.pickupDate, time: s.pickupTime }, { date: s.returnDate, time: s.returnTime });
  return minutes > 0 ? minutes : null;
}

/* ------------------------------- validation ------------------------------ */

export type Field =
  | "pickup" | "pickupCity" | "pickupHotel" | "dropoff" | "dropoffCity" | "dropoffHotel"
  | "pickupDate" | "pickupTime" | "returnDate" | "returnTime";
export type ErrorKey = "place" | "city" | "hotel" | "pickupDate" | "pickupTime" | "returnDate" | "returnTime" | "past" | "order";
export type InquiryErrors = Partial<Record<Field, ErrorKey>>;

export function validateRental(s: InquiryState, now: Moment): InquiryErrors {
  const e: InquiryErrors = {};
  const place = (p: Place, field: "pickup" | "dropoff") => {
    if (!p.type) e[field] = "place";
    if ((p.type === "hotel" || p.type === "other") && !p.city.trim()) e[`${field}City`] = "city";
    if (p.type === "hotel" && !p.hotelUndecided && !p.hotel.trim()) e[`${field}Hotel`] = "hotel";
  };
  place(s.pickup, "pickup");
  if (s.different) place(s.dropoff, "dropoff");

  if (!s.pickupDate) e.pickupDate = "pickupDate";
  else if (s.pickupDate < now.date) e.pickupDate = "past";
  if (!s.pickupTime) e.pickupTime = "pickupTime";
  else if (s.pickupDate === now.date && s.pickupTime <= now.time) e.pickupTime = "past";
  if (!s.returnDate) e.returnDate = "returnDate";
  if (!s.returnTime) e.returnTime = "returnTime";
  if (s.pickupDate && s.returnDate && s.pickupTime && s.returnTime && rentalMinutes(s) === null) e[s.returnDate < s.pickupDate ? "returnDate" : "returnTime"] = "order";
  return e;
}

/* ------------------------------- restoring ------------------------------ */

const text = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
const whole = (v: unknown, max: number) => (typeof v === "number" && Number.isInteger(v) && v > 0 ? Math.min(v, max) : 0);
const record = (v: unknown): Record<string, unknown> => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});

function restorePlace(v: unknown): Place {
  const p = record(v);
  return {
    type: PLACE_TYPES.find((t) => t === p.type) ?? null,
    city: text(p.city, LIMITS.city), hotel: text(p.hotel, LIMITS.hotel), hotelUndecided: p.hotelUndecided === true, address: text(p.address, LIMITS.address),
  };
}

/** Rebuilds a stored inquiry: damaged values are dropped and dates that have passed are removed. */
export function restoreInquiry(value: unknown, now: Moment): InquiryState {
  const v = record(value);
  const quantities = record(v.services);
  const services: InquiryState["services"] = {};
  for (const def of SERVICES) {
    const n = def.follows ? 0 : whole(quantities[def.id], def.maxQuantity ?? 1);
    if (n) services[def.id] = n;
  }
  const children = Array.isArray(v.children) ? v.children : [];
  const s: InquiryState = {
    pickup: restorePlace(v.pickup), different: v.different === true, dropoff: restorePlace(v.dropoff),
    pickupDate: isDate(v.pickupDate) ? v.pickupDate : null, pickupTime: isTime(v.pickupTime) ? v.pickupTime : null,
    returnDate: isDate(v.returnDate) ? v.returnDate : null, returnTime: isTime(v.returnTime) ? v.returnTime : null,
    vehicle: typeof v.vehicle === "string" ? v.vehicle.slice(0, 160) : null,
    services,
    children: Array.from({ length: services.child_seat ?? 0 }, (_, i) => {
      const c = record(children[i]);
      return { age: text(c.age, 3), height: text(c.height, 3), weight: text(c.weight, 3) };
    }),
    name: text(v.name, LIMITS.name), adults: whole(v.adults, LIMITS.people), kids: whole(v.kids, LIMITS.people), bags: whole(v.bags, LIMITS.bags),
    flight: text(v.flight, LIMITS.flight), notes: text(v.notes, LIMITS.notes), datesExpired: v.datesExpired === true,
  };
  if (s.pickupDate && s.pickupDate < now.date) return { ...s, pickupDate: null, returnDate: null, datesExpired: true };
  // Today, but the hour has passed.
  if (s.pickupDate === now.date && s.pickupTime && s.pickupTime <= now.time) return { ...s, pickupTime: null };
  return s;
}
