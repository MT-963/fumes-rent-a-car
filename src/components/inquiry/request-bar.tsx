"use client";
import { useRef, useState } from "react";
import { ArrowRight, CalendarDays, CalendarPlus, SlidersHorizontal } from "lucide-react";
import { formatDay, formatDuration, istanbulNow } from "@/lib/inquiry/dates";
import { hasSearch, rentalMinutes, returnPlace, validateRental, type InquiryState } from "@/lib/inquiry/state";
import { placeName } from "@/lib/inquiry/message";
import type { InquiryDictionary } from "@/lib/i18n/dictionaries/inquiry-tr";
import type { Locale } from "@/lib/i18n/config";
import { currentInquiry, useInquiry, useIstanbulNow } from "@/lib/inquiry/store";
import { Button } from "@/components/ui/button";
import { Dialog } from "./dialog";
import { DialogHeader } from "./controls";
import { focusFirstError, RentalFields } from "./rental-fields";
import { useChosenVehicle, useInquiryConfig } from "./provider";

const momentText = (date: string | null, time: string | null, locale: Locale) =>
  date && <>{formatDay(date, locale, { day: "numeric", month: "short" })}{time && <> <bdi dir="ltr">{time}</bdi></>}</>;

export function routeText(s: InquiryState, t: InquiryDictionary) {
  const from = placeName(s.pickup, t, "pickup", true);
  const to = placeName(returnPlace(s), t, "return", true);
  return { from, to: s.different ? to : null };
}

/** The request above the list of cars: what was chosen, and a way to change it without leaving. */
export function RequestBar() {
  const { t, locale, openPanel } = useInquiryConfig();
  const s = useInquiry();
  const { vehicle, gone } = useChosenVehicle();
  const [open, setOpen] = useState(false);
  const [checked, setChecked] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  const now = useIstanbulNow();
  const minutes = rentalMinutes(s);
  const { from, to } = routeText(s, t);
  const started = hasSearch(s);

  const edit = () => { setChecked(false); setOpen(true); };
  const save = () => {
    if (Object.keys(validateRental(currentInquiry(), istanbulNow())).length) {
      setChecked(true);
      focusFirstError(body.current);
    } else setOpen(false);
  };

  return (
    <>
      <div data-request-bar className="sticky top-16 z-30 border-y border-coal/10 bg-white shadow-[0_8px_20px_-16px_rgba(21,23,26,0.35)] lg:top-20">
        <div className="container-x flex min-h-16 items-center gap-3 py-2.5 md:gap-6">
          {started ? (
            <div className="min-w-0 flex-1 text-sm lg:flex lg:items-center lg:gap-8">
              <p className="truncate font-semibold"><bdi>{from ?? t.search.choosePlace}</bdi>{to && <><ArrowRight aria-hidden className="flip-rtl mx-1.5 inline size-3.5" /><bdi>{to}</bdi></>}</p>
              <p className="truncate text-muted lg:text-coal">
                <CalendarDays aria-hidden className="me-2 hidden size-4 align-[-3px] stroke-[1.5] lg:inline" />
                {s.pickupDate ? <>{momentText(s.pickupDate, s.pickupTime, locale)} – {momentText(s.returnDate, s.returnTime, locale) ?? t.search.chooseDate}</> : t.search.chooseDate}
                {minutes !== null && <span className="text-muted"> · {formatDuration(minutes, t.duration, locale)}</span>}
              </p>
            </div>
          ) : (
            <p className="min-w-0 flex-1 text-sm leading-snug">{t.summary.empty}</p>
          )}
          {vehicle && <Button type="button" variant="gold" onClick={() => openPanel()} className="hidden px-5 md:inline-flex">{t.summary.continue.replace("{vehicle}", vehicle.name)}</Button>}
          <Button type="button" variant="line" onClick={edit} className="shrink-0 px-4">
            {started ? <SlidersHorizontal aria-hidden className="size-4" /> : <CalendarPlus aria-hidden className="size-4" />}
            {started ? t.summary.edit : t.summary.add}
          </Button>
        </div>
      </div>
      <div className="container-x">
        <p className="pt-4 text-sm text-muted">{t.search.confirmNote}</p>
        {s.datesExpired && <p role="status" className="mt-2 text-sm font-semibold text-danger">{t.summary.datesExpired}</p>}
        {gone && <p role="status" className="mt-2 border-s-2 border-gold ps-3 text-sm font-semibold">{t.summary.vehicleGone}</p>}
      </div>
      <Dialog open={open} onClose={() => setOpen(false)} label={t.panel.rental} className="md:w-[42rem]">
        <DialogHeader title={t.panel.rental} close={t.panel.close} onClose={() => setOpen(false)} />
        <div ref={body} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 md:p-6">
          <RentalFields errors={checked && now ? validateRental(s, now) : {}} layout="stack" />
        </div>
        <div className="flex shrink-0 items-center justify-between gap-4 border-t border-coal/10 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-6">
          <p aria-live="polite" className="text-sm">{minutes !== null && <>{t.duration.label}: <strong className="font-semibold">{formatDuration(minutes, t.duration, locale)}</strong></>}</p>
          <Button type="button" variant="gold" onClick={save} className="h-12 px-8">{t.summary.done}</Button>
        </div>
      </Dialog>
    </>
  );
}
