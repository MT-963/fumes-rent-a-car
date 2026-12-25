/**
 * Calendar arithmetic for rental requests. Dates are "YYYY-MM-DD" and times
 * "HH:MM", both meant as local time in Türkiye, wherever the customer is.
 * Türkiye keeps UTC+3 all year, so the difference between two local times is
 * the real elapsed time.
 */
export const TIME_ZONE = "Europe/Istanbul";
const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

export const TIME_STEP_MINUTES = 30;
export const TIMES: string[] = Array.from({ length: (24 * 60) / TIME_STEP_MINUTES }, (_, i) => {
  const m = i * TIME_STEP_MINUTES;
  return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
});

export type Moment = { date: string; time: string };
export type Duration = { days: number; hours: number; minutes: number };

function pad(n: number) {
  return String(n).padStart(2, "0");
}

const toUtc = (date: string) => Date.parse(`${date}T00:00:00Z`);
const fromUtc = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export function isDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const ms = toUtc(value);
  return !Number.isNaN(ms) && fromUtc(ms) === value;
}
export const isTime = (value: unknown): value is string => typeof value === "string" && TIMES.includes(value);

/** The current date and time in Türkiye. */
export function istanbulNow(now: Date = new Date()): Moment {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)!.value;
  return { date: `${get("year")}-${get("month")}-${get("day")}`, time: `${get("hour")}:${get("minute")}` };
}

export const addDays = (date: string, days: number) => fromUtc(toUtc(date) + days * DAY);

/** Minutes from one moment to the other; negative when `to` is earlier. */
export const minutesBetween = (from: Moment, to: Moment) =>
  (Date.parse(`${to.date}T${to.time}:00Z`) - Date.parse(`${from.date}T${from.time}:00Z`)) / MINUTE;

/** The elapsed time as it is. Nothing is rounded up to billable days. */
export function splitDuration(minutes: number): Duration {
  return { days: Math.floor(minutes / 1440), hours: Math.floor((minutes % 1440) / 60), minutes: minutes % 60 };
}

/* ------------------------------- months ------------------------------- */

/** "YYYY-MM" */
export const monthOf = (date: string) => date.slice(0, 7);
export function addMonths(month: string, n: number): string {
  const [y, m] = month.split("-").map(Number);
  const total = y * 12 + (m - 1) + n;
  return `${Math.floor(total / 12)}-${pad((total % 12) + 1)}`;
}
export const daysInMonth = (month: string) => {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
};
/** 0 = Sunday */
export const weekday = (date: string) => new Date(toUtc(date)).getUTCDay();

/** Weeks of a month; days of the neighbouring months are null. */
export function monthWeeks(month: string, weekStart: number): (string | null)[][] {
  const lead = (weekday(`${month}-01`) - weekStart + 7) % 7;
  const cells: (string | null)[] = Array.from({ length: lead }, () => null);
  for (let d = 1; d <= daysInMonth(month); d++) cells.push(`${month}-${pad(d)}`);
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
}

/* ----------------------------- formatting ----------------------------- */

// The Gregorian calendar and Western digits in all three languages.
const LANG = { tr: "tr-TR-u-ca-gregory-nu-latn", ar: "ar-EG-u-ca-gregory-nu-latn", en: "en-GB-u-ca-gregory-nu-latn" } as const;
export type DateLocale = keyof typeof LANG;
/** The first day of the week: Sunday for Arabic, Monday for Turkish and English. */
export const WEEK_START: Record<DateLocale, number> = { tr: 1, ar: 0, en: 1 };

export const formatDay = (date: string, locale: DateLocale, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(LANG[locale], { ...options, timeZone: "UTC" }).format(toUtc(date));

/** The form used in the WhatsApp message. English spells the month out, because 07/08 is read in two ways. */
export function formatMessageDate(date: string, locale: DateLocale): string {
  const [y, m, d] = date.split("-");
  if (locale === "tr") return `${d}.${m}.${y}`;
  if (locale === "ar") return `${d}/${m}/${y}`;
  return formatDay(date, "en", { day: "numeric", month: "long", year: "numeric" });
}

export type CountForms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };
/** "{n}" with the plural form the language needs (Arabic has six). */
export function countLabel(n: number, forms: CountForms, locale: DateLocale): string {
  return (forms[new Intl.PluralRules(locale).select(n)] ?? forms.other).replace("{n}", String(n));
}

export type DurationForms = { days: CountForms; hours: CountForms; minutes: CountForms; join: string };
export function formatDuration(minutes: number, forms: DurationForms, locale: DateLocale): string {
  const d = splitDuration(minutes);
  return [
    d.days > 0 && countLabel(d.days, forms.days, locale),
    d.hours > 0 && countLabel(d.hours, forms.hours, locale),
    d.minutes > 0 && countLabel(d.minutes, forms.minutes, locale),
  ].filter(Boolean).join(forms.join);
}
