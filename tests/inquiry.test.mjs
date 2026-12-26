/** Rules of the rental request: node --experimental-strip-types --test tests/inquiry.test.mjs */
import { test } from "node:test";
import assert from "node:assert/strict";
import { addDays, countLabel, formatDuration, istanbulNow, monthWeeks, TIMES } from "../src/lib/inquiry/dates.ts";
import { activeServices, SERVICES } from "../src/lib/inquiry/services.ts";
import { applyShortcut, EMPTY_INQUIRY, rentalMinutes, restoreInquiry, serviceQuantity, setDates, setPickupType, setReturnType, setServiceQuantity, validateRental } from "../src/lib/inquiry/state.ts";
import { buildInquiryMessage } from "../src/lib/inquiry/message.ts";
import tr from "../src/lib/i18n/dictionaries/inquiry-tr.ts";
import ar from "../src/lib/i18n/dictionaries/inquiry-ar.ts";
import en from "../src/lib/i18n/dictionaries/inquiry-en.ts";

const texts = { tr, ar, en };
const now = { date: "2027-07-01", time: "12:10" };
const def = (id) => SERVICES.find((s) => s.id === id);
const dates = { pickupDate: "2027-07-15", pickupTime: "14:30", returnDate: "2027-07-22", returnTime: "14:30" };
const airports = { ...setReturnType(setPickupType(EMPTY_INQUIRY, "tzx"), "rzv"), ...dates };
const message = (state, locale, services = activeServices()) => buildInquiryMessage({ state, vehicleName: "Renault Duster", services, t: texts[locale], locale });

test("the Arabic message follows the agreed layout", () => {
  let s = { ...airports, adults: 2, kids: 2, bags: 3, flight: "tk1234", notes: "أرغب في استلام السيارة بعد وصول الرحلة." };
  s = setServiceQuantity(setServiceQuantity(s, def("additional_driver"), 1), def("child_seat"), 1);
  assert.equal(message(s, "ar"), `مرحبًا FUMES Rent a Car،

أرغب في الاستفسار عن توفر السيارة التالية:

🚘 *السيارة*
Renault Duster

📍 *الاستلام*
مطار طرابزون (TZX)
15/07/2027 — 14:30

📍 *الإعادة*
مطار ريزا أرتفين (RZV)
22/07/2027 — 14:30

*مدة الإيجار:* 7 أيام

*تفاصيل الرحلة*
عدد البالغين: 2
عدد الأطفال: 2
عدد الحقائب: 3
رقم الرحلة: TK1234

*الطلبات الإضافية*
• سائق إضافي
• مقعد أطفال واحد
• إعادة السيارة في مطار مختلف

*ملاحظات*
أرغب في استلام السيارة بعد وصول الرحلة.

يرجى تأكيد توفر السيارة وإرسال السعر الإجمالي شاملًا الرسوم والإضافات المطلوبة.

شكرًا لكم.`);
});

test("Turkish and English messages use their own words and date forms", () => {
  const t = message(airports, "tr");
  assert.match(t, /Trabzon Havalimanı \(TZX\)\n15\.07\.2027 — 14:30/);
  assert.match(t, /\*Kiralama süresi:\* 7 gün/);
  assert.match(t, /• Farklı havalimanında iade/);
  const e = message(airports, "en");
  assert.match(e, /Rize-Artvin Airport \(RZV\)\n22 July 2027 — 14:30/);
  assert.match(e, /\*Rental duration:\* 7 days/);
});

test("empty fields and unselected services never reach the message", () => {
  for (const locale of ["tr", "ar", "en"]) {
    const text = message({ ...setPickupType(EMPTY_INQUIRY, "tzx"), ...dates }, locale);
    assert.doesNotMatch(text, /undefined|null|NaN|\{|\}|_|tzx|•/);
    assert.ok(!text.includes(texts[locale].message.trip) && !text.includes(texts[locale].message.extras) && !text.includes(texts[locale].message.notes + "*"));
    assert.doesNotMatch(text, /\n{3}/);
  }
});

test("hotel details are written once, and an undecided hotel is named as such", () => {
  let s = { ...setPickupType(EMPTY_INQUIRY, "hotel", "Trabzon"), ...dates };
  s = { ...s, pickup: { ...s.pickup, hotel: "Test  Hotel\n", address: "https://maps.app.goo.gl/x" } };
  const text = message(s, "en");
  assert.match(text, /Hotel: Test Hotel\nCity \/ district: Trabzon\nAddress: https:\/\/maps\.app\.goo\.gl\/x/);
  assert.equal(text.match(/• Hotel delivery/g).length, 1);
  assert.match(message({ ...s, pickup: { ...s.pickup, hotelUndecided: true } }, "en"), /Hotel \(not chosen yet\)/);
});

test("child seats carry their number and the optional sizes", () => {
  let s = setServiceQuantity(airports, def("child_seat"), 3);
  s = { ...s, children: [{ age: "3", height: "95", weight: "14" }, ...s.children.slice(1)] };
  assert.match(message(s, "en"), /• 3 child seats\n {3}Child 1: Age: 3, Height: 95 cm, Weight: 14 kg/);
  assert.equal(setServiceQuantity(s, def("child_seat"), 1).children.length, 1);
  assert.equal(setServiceQuantity(s, def("child_seat"), 99).services.child_seat, 4);
});

test("a flight number and airport meeting count only with an airport", () => {
  const s = { ...setServiceQuantity(airports, def("airport_meeting"), 1), flight: "TK1" };
  assert.match(message(s, "en"), /Airport meeting/);
  const other = { ...setPickupType({ ...s, different: false }, "other", "Akçaabat") };
  assert.doesNotMatch(message(other, "en"), /Airport meeting|TK1/);
});

test("a service switched off in the settings disappears from the message", () => {
  const s = setServiceQuantity(airports, def("additional_driver"), 1);
  assert.doesNotMatch(message(s, "en", activeServices(["additional_driver"])), /Additional driver/);
});

test("services that are places follow the places", () => {
  let s = setServiceQuantity(EMPTY_INQUIRY, def("hotel_delivery"), 1);
  assert.equal(s.pickup.type, "hotel");
  assert.equal(serviceQuantity(s, def("hotel_collection")), 1, "returned to the same hotel");
  s = setServiceQuantity(s, def("hotel_collection"), 0);
  assert.deepEqual([s.different, s.dropoff.type], [true, null]);
  s = setReturnType(setPickupType(EMPTY_INQUIRY, "tzx"), "hotel");
  assert.equal(serviceQuantity(s, def("different_return")), 1);
  s = setServiceQuantity(s, def("hotel_collection"), 0);
  assert.equal(s.different, false);
});

test("the Istanbul airports count as airports", () => {
  const s = { ...airports, ...setReturnType(setPickupType(airports, "ist"), "saw"), flight: "TK1" };
  const m = message(s, "en");
  assert.match(m, /Istanbul Airport \(IST\)/);
  assert.match(m, /Sabiha Gökçen Airport \(SAW\)/);
  assert.match(m, /Return to a different airport/);
  assert.match(m, /TK1/);
  assert.match(message(s, "ar"), /مطار إسطنبول \(IST\)/);
  assert.match(message(s, "tr"), /Sabiha Gökçen Havalimanı \(SAW\)/);
});

test("the same airport for both ends is one place", () => {
  assert.equal(setPickupType(airports, "rzv").different, false);
  assert.equal(setReturnType(airports, "tzx").different, false);
});

test("duration is the elapsed time, across months, years and daylight-saving dates", () => {
  const minutes = (a, b, c, d) => rentalMinutes({ ...EMPTY_INQUIRY, pickupDate: a, pickupTime: b, returnDate: c, returnTime: d });
  assert.equal(minutes("2027-12-28", "10:00", "2028-01-04", "13:00"), 7 * 1440 + 180);
  assert.equal(minutes("2028-02-28", "10:00", "2028-03-01", "10:00"), 2 * 1440, "leap year");
  assert.equal(minutes("2027-03-27", "10:00", "2027-03-29", "10:00"), 2 * 1440);
  assert.equal(minutes("2027-07-15", "10:00", "2027-07-15", "15:30"), 330);
  assert.equal(minutes("2027-07-15", "10:00", "2027-07-15", "09:00"), null);
  assert.equal(formatDuration(7 * 1440 + 180, ar.duration, "ar"), "7 أيام و3 ساعات");
  assert.equal(formatDuration(1440, ar.duration, "ar"), "يوم واحد");
  assert.equal(formatDuration(2 * 1440, ar.duration, "ar"), "يومان");
  assert.equal(formatDuration(11 * 1440, ar.duration, "ar"), "11 يومًا");
  assert.equal(formatDuration(330, en.duration, "en"), "5 hours and 30 minutes");
  assert.equal(formatDuration(7 * 1440 + 180, tr.duration, "tr"), "7 gün 3 saat");
  assert.equal(countLabel(2, ar.message.child_seat, "ar"), "مقعدان للأطفال");
});

test("the clock is the one in Türkiye", () => {
  assert.deepEqual(istanbulNow(new Date("2027-12-31T21:30:00Z")), { date: "2028-01-01", time: "00:30" });
  assert.equal(TIMES.length, 48);
  assert.equal(addDays("2027-12-30", 5), "2028-01-04");
  assert.equal(monthWeeks("2027-08", 1)[0].indexOf("2027-08-01"), 6);
  assert.equal(monthWeeks("2027-08", 0)[0].indexOf("2027-08-01"), 0);
});

test("invalid periods are reported or repaired", () => {
  assert.deepEqual(validateRental(EMPTY_INQUIRY, now), { pickup: "place", pickupDate: "pickupDate", pickupTime: "pickupTime", returnDate: "returnDate", returnTime: "returnTime" });
  assert.deepEqual(validateRental(airports, now), {});
  assert.equal(validateRental({ ...airports, pickupDate: "2027-06-30" }, now).pickupDate, "past");
  assert.equal(validateRental({ ...airports, pickupDate: "2027-07-01", pickupTime: "12:00" }, now).pickupTime, "past");
  assert.equal(validateRental({ ...airports, returnDate: "2027-07-15", returnTime: "10:00" }, now).returnTime, "order");
  assert.equal(setDates(airports, { pickupDate: "2027-08-01" }).returnDate, null);
  assert.equal(setDates(airports, { returnDate: "2027-07-15" }).returnTime, null);
  assert.equal(setDates({ ...EMPTY_INQUIRY, pickupDate: "2027-07-15" }, { pickupTime: "09:00" }).returnTime, "09:00");
  const s = applyShortcut(airports, 10);
  assert.deepEqual([s.returnDate, s.returnTime], ["2027-07-25", "14:30"]);
  const hotel = { ...setPickupType(EMPTY_INQUIRY, "hotel"), ...dates };
  assert.deepEqual(validateRental(hotel, now), { pickupCity: "city", pickupHotel: "hotel" });
});

test("a stored request is checked again when it is restored", () => {
  const round = (s, at = now) => restoreInquiry(JSON.parse(JSON.stringify(s)), at);
  assert.deepEqual(round(airports), airports);
  const old = round(airports, { date: "2027-07-16", time: "09:00" });
  assert.deepEqual([old.pickupDate, old.returnDate, old.datesExpired, old.pickup.type], [null, null, true, "tzx"]);
  assert.equal(round(airports, { date: "2027-07-15", time: "16:00" }).pickupTime, null);
  const damaged = restoreInquiry({ pickup: { type: "moon" }, adults: -4, services: { child_seat: 50, x: 1 }, pickupDate: "2027-02-31", notes: 5 }, now);
  assert.deepEqual([damaged.pickup.type, damaged.adults, damaged.services, damaged.children.length, damaged.pickupDate, damaged.notes], [null, 0, { child_seat: 4 }, 4, null, ""]);
  assert.deepEqual(restoreInquiry("nonsense", now), EMPTY_INQUIRY);
});
