"use client";
import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { formatDuration, istanbulNow } from "@/lib/inquiry/dates";
import { FLEET_ANCHOR, hasSearch, rentalMinutes, validateRental, type InquiryErrors } from "@/lib/inquiry/state";
import { currentInquiry, resetInquiry, useInquiry, useIstanbulNow } from "@/lib/inquiry/store";
import { buttonClasses } from "@/components/ui/button";
import { focusFirstError, RentalFields } from "./rental-fields";
import { useInquiryConfig } from "./provider";

/** The search panel in the homepage hero. It never filters: every published car is shown for any dates. */
export function SearchWidget() {
  const { t, locale } = useInquiryConfig();
  const router = useRouter();
  const s = useInquiry();
  const form = useRef<HTMLFormElement>(null);
  const [checked, setChecked] = useState(false);
  const now = useIstanbulNow();
  const errors: InquiryErrors = checked && now ? validateRental(s, now) : {};
  const minutes = rentalMinutes(s);

  const notes = (
    <>
      <p>{t.search.confirmNote}</p>
      {minutes !== null && <p aria-live="polite" className="text-coal">{t.duration.label}: <strong className="font-semibold">{formatDuration(minutes, t.duration, locale)}</strong></p>}
      {hasSearch(s) && (
        <button type="button" onClick={() => { resetInquiry(); setChecked(false); }} className="min-h-11 font-semibold text-coal underline decoration-coal/30 underline-offset-4 hover:decoration-coal">{t.search.clear}</button>
      )}
    </>
  );

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (Object.keys(validateRental(currentInquiry(), istanbulNow())).length) {
      setChecked(true);
      focusFirstError(form.current);
      return;
    }
    router.push(`/${locale}/vehicles#${FLEET_ANCHOR}`);
  };

  return (
    <form ref={form} id="rental-search" onSubmit={submit} noValidate aria-label={t.search.title}
      className="rounded-sm border border-coal/8 bg-white p-3.5 text-coal shadow-[0_18px_50px_-18px_rgba(12,20,32,0.38)] md:p-5">
      <div className="gap-2.5 xl:flex xl:items-start">
        <div className="min-w-0 flex-1"><RentalFields errors={errors} layout="wide" compact={!checked && !hasSearch(s)} aside={<div className="hidden flex-wrap items-center justify-end gap-x-6 text-[0.82rem] text-muted xl:flex">{notes}</div>} /></div>
        <button type="submit" className={buttonClasses("night", "lg", "mt-2 h-[3.75rem] w-full px-7 xl:mt-0 xl:w-auto")}>
          {t.search.submit}
          <ArrowRight aria-hidden className="flip-rtl size-4" />
        </button>
      </div>
      {s.datesExpired && <p role="status" className="mt-2 text-sm font-semibold text-danger">{t.summary.datesExpired}</p>}
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-[0.82rem] text-muted xl:hidden">{notes}</div>
    </form>
  );
}
