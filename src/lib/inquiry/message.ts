import type { InquiryDictionary } from "@/lib/i18n/dictionaries/inquiry-tr";
import { countLabel, formatDuration, formatMessageDate, type DateLocale } from "./dates.ts";
import type { ServiceDefinition } from "./services.ts";
import { isAirport, rentalMinutes, returnPlace, serviceQuantity, type InquiryState, type Place, type PlaceType } from "./state.ts";

/** One line, without the spaces and line breaks a customer may have pasted. */
const line = (s: string) => s.replace(/\s+/g, " ").trim();

export type TripEnd = "pickup" | "return";
/** The name of a kind of place. A car is delivered to a hotel and collected from one. */
export const placeLabel = (type: PlaceType, t: InquiryDictionary, end: TripEnd) => (type === "hotel" && end === "return" ? t.place.hotelReturn : t.places[type]);

/** What the customer chose, or null while nothing is chosen. `short` leaves out the word "airport". */
export function placeName(p: Place, t: InquiryDictionary, end: TripEnd, short = false): string | null {
  if (!p.type) return null;
  const own = p.type === "hotel" ? (p.hotelUndecided ? "" : line(p.hotel)) : p.type === "other" ? line(p.city) : "";
  if (own) return own;
  return short && isAirport(p.type) ? t.airportsShort[p.type as "tzx" | "rzv"] : placeLabel(p.type, t, end);
}

function placeLines(p: Place, t: InquiryDictionary): string[] {
  if (!p.type) return [];
  if (isAirport(p.type)) return [t.places[p.type]];
  const hotel = p.type === "hotel" && (p.hotelUndecided || !line(p.hotel) ? t.message.hotelUndecided : `${t.message.hotel}: ${line(p.hotel)}`);
  return [hotel, line(p.city) && `${t.message.city}: ${line(p.city)}`, line(p.address) && `${t.message.address}: ${line(p.address)}`].filter((x): x is string => !!x);
}

const moment = (date: string | null, time: string | null, locale: DateLocale) => [date && formatMessageDate(date, locale), time].filter(Boolean).join(" — ");

/** The chosen services in words, with quantities. Each service appears once. */
export function serviceLines(s: InquiryState, services: ServiceDefinition[], t: InquiryDictionary, locale: DateLocale): string[] {
  return services.flatMap((def) => {
    const n = serviceQuantity(s, def);
    if (!n) return [];
    if (def.id === "child_seat" || def.id === "baby_seat") {
      const label = countLabel(n, t.message[def.id], locale);
      const details = def.id === "child_seat" ? s.children.slice(0, n).map((c, i) => {
        const parts = [
          c.age && `${t.child.age}: ${c.age}`, c.height && `${t.child.height}: ${c.height} ${t.child.cm}`, c.weight && `${t.child.weight}: ${c.weight} ${t.child.kg}`,
        ].filter(Boolean);
        return parts.length ? `   ${t.child.title.replace("{n}", String(i + 1))}: ${parts.join(t.message.comma)}` : "";
      }).filter(Boolean) : [];
      return [[label, ...details].join("\n")];
    }
    if (def.id === "different_return") return [isAirport(s.pickup.type) && isAirport(s.dropoff.type) ? t.message.differentAirport : t.message.differentPlace];
    return [t.services[def.id].title];
  });
}

export type MessageInput = { state: InquiryState; vehicleName: string; services: ServiceDefinition[]; t: InquiryDictionary; locale: DateLocale };

/** The WhatsApp message, in the language of the website. Only fields with a value are included. */
export function buildInquiryMessage({ state: s, vehicleName, services, t, locale }: MessageInput): string {
  const m = t.message;
  const minutes = rentalMinutes(s);
  const extras = serviceLines(s, services, t, locale);
  const back = returnPlace(s);
  const flight = isAirport(s.pickup.type) || isAirport(back.type) ? line(s.flight) : "";
  const trip = [
    s.name.trim() && `${t.travel.name}: ${line(s.name)}`,
    s.adults > 0 && `${m.adults}: ${s.adults}`,
    s.kids > 0 && `${m.kids}: ${s.kids}`,
    s.bags > 0 && `${m.bags}: ${s.bags}`,
    flight && `${t.travel.flight}: ${flight.toUpperCase()}`,
  ].filter((x): x is string => !!x);
  const block = (...lines: (string | false | null)[]) => lines.filter(Boolean).join("\n");

  return [
    m.greeting,
    m.intro,
    block(`🚘 *${m.vehicle}*`, vehicleName),
    block(`📍 *${m.pickup}*`, ...placeLines(s.pickup, t), moment(s.pickupDate, s.pickupTime, locale)),
    block(`📍 *${m.dropoff}*`, ...placeLines(back, t), moment(s.returnDate, s.returnTime, locale)),
    minutes !== null && `*${t.duration.label}:* ${formatDuration(minutes, t.duration, locale)}`,
    trip.length > 0 && block(`*${m.trip}*`, ...trip),
    extras.length > 0 && block(`*${m.extras}*`, ...extras.map((x) => `• ${x}`)),
    s.notes.trim() && block(`*${m.notes}*`, s.notes.trim().replace(/\n{3,}/g, "\n\n")),
    m.closing,
    m.thanks,
  ].filter(Boolean).join("\n\n");
}
