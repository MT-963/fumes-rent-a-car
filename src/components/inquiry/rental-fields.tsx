"use client";
import { useId, useRef, useState, type ReactNode } from "react";
import { CalendarDays, ChevronDown, Clock, MapPin } from "lucide-react";
import { formatDay } from "@/lib/inquiry/dates";
import { isAirport, LIMITS, setDates, setPickupType, setReturnType, setServiceQuantity, type Field, type InquiryErrors, type Place } from "@/lib/inquiry/state";
import { placeName } from "@/lib/inquiry/message";
import { SERVICES } from "@/lib/inquiry/services";
import { updateInquiry, useInquiry, useIstanbulNow } from "@/lib/inquiry/store";
import { cn } from "@/lib/utils";
import { CheckRow, ErrorText, inputClass } from "./controls";
import { DateRangePicker, type DateEnd } from "./date-range-picker";
import { LocationPicker, PLACE_ICONS } from "./location-picker";
import { TimeSelect } from "./time-select";
import { useInquiryConfig } from "./provider";

const DIFFERENT = SERVICES.find((s) => s.id === "different_return")!;
const cell = "flex h-[3.75rem] w-full min-w-0 items-center gap-3 rounded-xs border border-coal/20 bg-white px-3.5 text-start transition-colors hover:border-coal/50 focus-within:border-coal has-aria-invalid:border-danger aria-invalid:border-danger";

type Props = {
  errors: InquiryErrors;
  /** "wide" puts everything on one line on large screens. */
  layout: "wide" | "stack";
  /** Phones: show only place and dates until something is chosen. */
  compact?: boolean;
  /** Shown opposite the return switch. */
  aside?: ReactNode;
};

/** Place, dates and times. Every change is stored at once, so nothing is lost by closing. */
export function RentalFields({ errors, layout, compact = false, aside }: Props) {
  const { t, locale } = useInquiryConfig();
  const s = useInquiry();
  const now = useIstanbulNow();
  const id = useId();
  const [picker, setPicker] = useState<"pickup" | "dropoff" | null>(null);
  const [dateEnd, setDateEnd] = useState<DateEnd | null>(null);
  const pickupRef = useRef<HTMLButtonElement>(null);
  const dropoffRef = useRef<HTMLButtonElement>(null);
  const datesRef = useRef<HTMLButtonElement>(null);
  const wide = layout === "wide";
  const later = compact ? "max-md:hidden" : "";

  const err = (f: Field) => (errors[f] ? t.errors[errors[f]] : undefined);
  const invalid = (f: Field) => ({ "aria-invalid": errors[f] ? true : undefined, "aria-describedby": errors[f] ? `${id}-${f}` : undefined });

  const place = (which: "pickup" | "dropoff") => {
    const p = s[which];
    const Icon = p.type ? PLACE_ICONS[p.type] : MapPin;
    const label = which === "pickup" ? t.search.pickup : t.search.dropoff;
    const name = placeName(p, t, which === "pickup" ? "pickup" : "return", wide && s.different);
    return (
      <div className={cn("min-w-0 max-md:col-span-2", wide ? (s.different ? "md:col-span-2 xl:col-span-1" : "md:col-span-4 xl:col-span-1") : "col-span-2 md:col-span-4")}>
        <button ref={which === "pickup" ? pickupRef : dropoffRef} type="button" data-field={which} aria-haspopup="dialog" onClick={() => setPicker(which)} className={cell} {...invalid(which)}>
          <Icon aria-hidden className="size-5 shrink-0 stroke-[1.5]" />
          <span className="min-w-0 flex-1">
            <span className="block text-xs leading-4 text-muted">{label}</span>
            <span className={cn("block truncate leading-6 font-semibold", !name && "font-medium text-muted")}><bdi>{name ?? t.search.choosePlace}</bdi></span>
          </span>
          <ChevronDown aria-hidden className={cn("size-4 shrink-0 text-muted", wide && s.different && "xl:hidden")} />
        </button>
        <ErrorText id={`${id}-${which}`}>{err(which)}</ErrorText>
      </div>
    );
  };

  const date = (end: DateEnd) => {
    const start = end === "start";
    const value = start ? s.pickupDate : s.returnDate;
    const field = start ? "pickupDate" : "returnDate";
    return (
      <div className="min-w-0">
        <button ref={start ? datesRef : undefined} type="button" data-field={field} aria-haspopup="dialog" onClick={() => setDateEnd(end)} className={cell} {...invalid(field)}>
          <CalendarDays aria-hidden className="size-5 shrink-0 stroke-[1.5] max-[359px]:hidden" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-xs leading-4 text-muted">{start ? t.search.pickupDate : t.search.returnDate}</span>
            <span className={cn("block truncate leading-6 font-semibold", !value && "font-medium text-muted")}>{value ? formatDay(value, locale, { day: "numeric", month: "short", year: "numeric" }) : t.search.chooseDate}</span>
          </span>
        </button>
        <ErrorText id={`${id}-${field}`}>{err(field)}</ErrorText>
      </div>
    );
  };

  const time = (end: DateEnd) => {
    const start = end === "start";
    const field = start ? "pickupTime" : "returnTime";
    const label = start ? t.search.pickupTime : t.search.returnTime;
    const after = start ? (now && s.pickupDate === now.date ? now.time : null) : s.returnDate && s.returnDate === s.pickupDate ? s.pickupTime : null;
    return (
      <div className={cn("min-w-0", later)}>
        <div className={cn(cell, "relative")}>
          <Clock aria-hidden className={cn("size-5 shrink-0 stroke-[1.5] max-[359px]:hidden", wide && "xl:hidden 2xl:block")} />
          <span className="min-w-0 flex-1">
            <span aria-hidden className="block truncate text-xs leading-4 text-muted">{label}</span>
            <span aria-hidden className={cn("block leading-6 font-semibold tabular-nums", !s[field] && "font-medium text-muted")}>{s[field] ?? "--:--"}</span>
          </span>
          {/* The list covers the whole box, so the touch area is the box. */}
          <TimeSelect value={s[field]} after={after} label={label} onChange={(v) => updateInquiry((x) => setDates(x, { [field]: v }))} {...invalid(field)} className="absolute inset-0 size-full opacity-0" />
        </div>
        <ErrorText id={`${id}-${field}`}>{err(field)}</ErrorText>
      </div>
    );
  };

  const details = (which: "pickup" | "dropoff") => {
    const p = s[which];
    if (p.type !== "hotel" && p.type !== "other") return null;
    const hotel = p.type === "hotel";
    const pickup = which === "pickup";
    const set = (patch: Partial<Place>) => updateInquiry((x) => ({ ...x, [which]: { ...x[which], ...patch } }));
    const cityField: Field = `${which}City`;
    const hotelField: Field = `${which}Hotel`;
    return (
      <fieldset key={which} data-details={which} className="min-w-0 border-t border-coal/10 pt-4 motion-safe:animate-[fade-in_200ms_ease-out]">
        <legend className="float-start mb-3 w-full text-sm font-semibold">{hotel ? (pickup ? t.place.hotelTitle : t.place.hotelReturnTitle) : pickup ? t.place.otherTitle : t.place.otherReturnTitle}</legend>
        <div className={cn("clear-both grid gap-3 sm:grid-cols-2", wide && (hotel ? "lg:grid-cols-3" : ""))}>
          {hotel && (
            <div>
              <label htmlFor={`${id}-${which}-hotel`} className="mb-1.5 block text-xs text-muted">{t.place.hotel}</label>
              <input id={`${id}-${which}-hotel`} value={p.hotel} disabled={p.hotelUndecided} maxLength={LIMITS.hotel} autoComplete="off" onChange={(e) => set({ hotel: e.target.value })} {...invalid(hotelField)} className={cn(inputClass, "disabled:bg-mist disabled:text-muted")} />
              <ErrorText id={`${id}-${hotelField}`}>{err(hotelField)}</ErrorText>
              <CheckRow checked={p.hotelUndecided} onChange={(v) => set({ hotelUndecided: v })} className="font-medium">{t.place.hotelUndecided}</CheckRow>
            </div>
          )}
          <div>
            <label htmlFor={`${id}-${which}-city`} className="mb-1.5 block text-xs text-muted">{t.place.city}</label>
            <input id={`${id}-${which}-city`} value={p.city} maxLength={LIMITS.city} placeholder={t.place.cityPlaceholder} autoComplete="off" onChange={(e) => set({ city: e.target.value })} {...invalid(cityField)} className={inputClass} />
            <ErrorText id={`${id}-${cityField}`}>{err(cityField)}</ErrorText>
          </div>
          <div>
            <label htmlFor={`${id}-${which}-address`} className="mb-1.5 block text-xs text-muted">{t.place.address} ({t.panel.optional})</label>
            <input id={`${id}-${which}-address`} value={p.address} maxLength={LIMITS.address} placeholder={t.place.addressPlaceholder} autoComplete="off" onChange={(e) => set({ address: e.target.value })} className={inputClass} />
          </div>
        </div>
        <p className="mt-2 text-sm text-muted">{hotel ? t.place.hotelCharge : t.place.otherNote}</p>
      </fieldset>
    );
  };

  const differentAirports = s.different && isAirport(s.pickup.type) && isAirport(s.dropoff.type);

  return (
    <>
      <div className={cn(
        "grid min-w-0 grid-cols-2 items-start gap-2.5",
        wide ? cn("md:grid-cols-4", s.different ? "xl:grid-cols-[1.25fr_1.25fr_1fr_0.72fr_1fr_0.72fr]" : "xl:grid-cols-[1.7fr_1fr_0.75fr_1fr_0.75fr]") : "md:grid-cols-4",
      )}>
        {place("pickup")}
        {s.different && place("dropoff")}
        {date("start")}
        {time("start")}
        {date("end")}
        {time("end")}
      </div>
      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-6">
        <CheckRow checked={s.different} onChange={(v) => updateInquiry((x) => setServiceQuantity(x, DIFFERENT, v ? 1 : 0))} className={later}>{t.search.different}</CheckRow>
        {aside}
      </div>
        {differentAirports && <p role="status" className="mt-1 mb-2 border-s-2 border-gold ps-3 text-sm leading-relaxed text-muted">{t.search.airportCharge}</p>}
      {(s.pickup.type === "hotel" || s.pickup.type === "other" || (s.different && (s.dropoff.type === "hotel" || s.dropoff.type === "other"))) && (
        <div className="mt-2 space-y-4 pb-2">
          {details("pickup")}
          {s.different && details("dropoff")}
        </div>
      )}

      <LocationPicker open={picker === "pickup"} onClose={() => setPicker(null)} anchor={pickupRef} title={t.search.pickup} end="pickup" value={s.pickup.type}
        onSelect={(type, city) => updateInquiry((x) => setPickupType(x, type, city))} />
      <LocationPicker open={picker === "dropoff"} onClose={() => setPicker(null)} anchor={dropoffRef} title={t.search.dropoff} end="return" value={s.dropoff.type} exclude={isAirport(s.pickup.type) ? s.pickup.type : null}
        onSelect={(type, city) => updateInquiry((x) => setReturnType(x, type, city))} />
      <DateRangePicker end={dateEnd} onClose={() => setDateEnd(null)} anchor={datesRef} />
    </>
  );
}

/** Moves to the first field that needs attention, once the messages are on the page. */
export function focusFirstError(root: HTMLElement | null) {
  requestAnimationFrame(() => {
    const el = root?.querySelector<HTMLElement>("[aria-invalid=true]");
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: "center" });
  });
}
