"use client";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { localeMeta } from "@/lib/i18n/config";
import { addDays, addMonths, daysInMonth, formatDay, formatDuration, monthOf, monthWeeks, WEEK_START, weekday } from "@/lib/inquiry/dates";
import { applyShortcut, rentalMinutes, setDates } from "@/lib/inquiry/state";
import { updateInquiry, useInquiry, useIstanbulNow } from "@/lib/inquiry/store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog } from "./dialog";
import { DialogHeader } from "./controls";
import { TimeSelect } from "./time-select";
import { useInquiryConfig } from "./provider";

export type DateEnd = "start" | "end";
const SHORTCUTS = [3, 5, 7, 10];

/** Pickup and return in one calendar: two months side by side, or below each other on phones. */
export function DateRangePicker({ end, onClose, anchor }: { end: DateEnd | null; onClose: () => void; anchor: RefObject<HTMLElement | null> }) {
  const { t } = useInquiryConfig();
  return (
    <Dialog open={end !== null} onClose={onClose} anchor={anchor} label={t.calendar.title} className="md:w-[44rem]">
      <DialogHeader title={t.calendar.title} close={t.panel.close} onClose={onClose} />
      {end && <Calendar initialEnd={end} onClose={onClose} />}
    </Dialog>
  );
}

function Calendar({ initialEnd, onClose }: { initialEnd: DateEnd; onClose: () => void }) {
  const { t, locale } = useInquiryConfig();
  const s = useInquiry();
  const now = useIstanbulNow()!;
  const id = useId();
  const rtl = localeMeta[locale].dir === "rtl";
  const root = useRef<HTMLDivElement>(null);
  const [end, setEnd] = useState<DateEnd>(initialEnd === "end" && s.pickupDate ? "end" : "start");
  const [focus, setFocus] = useState(() => (initialEnd === "end" ? s.returnDate : null) ?? s.pickupDate ?? now.date);
  const [month, setMonth] = useState(() => monthOf(focus));
  const [hover, setHover] = useState<string | null>(null);
  const moved = useRef(false);

  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    root.current?.querySelector<HTMLElement>(`[data-date="${focus}"]`)?.focus();
  }, [focus, month]);

  const { pickupDate: from, returnDate: to } = s;
  const minutes = rentalMinutes(s);
  const firstMonth = monthOf(now.date);

  const pick = (date: string) => {
    setFocus(date);
    if (end === "end" && from && date >= from) {
      updateInquiry((x) => setDates(x, { returnDate: date }));
      return;
    }
    // A new pickup keeps the return only when it was opened to change the pickup alone.
    updateInquiry((x) => setDates(x, { pickupDate: date, ...(end === "end" ? { returnDate: null } : {}) }));
    setEnd("end");
  };

  const show = (date: string) => {
    moved.current = true;
    setFocus(date);
    const m = monthOf(date);
    if (m < month || m > addMonths(month, 1)) setMonth(m < month ? m : addMonths(m, -1));
  };
  const onKey = (e: KeyboardEvent, date: string) => {
    const side = rtl ? -1 : 1;
    const sameDay = (n: number) => {
      const m = addMonths(monthOf(date), n);
      return `${m}-${String(Math.min(Number(date.slice(8)), daysInMonth(m))).padStart(2, "0")}`;
    };
    const column = (weekday(date) - WEEK_START[locale] + 7) % 7;
    const steps: Record<string, () => string> = {
      ArrowRight: () => addDays(date, side), ArrowLeft: () => addDays(date, -side), ArrowDown: () => addDays(date, 7), ArrowUp: () => addDays(date, -7),
      Home: () => addDays(date, -column), End: () => addDays(date, 6 - column), PageUp: () => sameDay(-1), PageDown: () => sameDay(1),
    };
    const target = steps[e.key]?.();
    if (!target) return;
    e.preventDefault();
    show(target < now.date ? now.date : target);
  };

  // The day that can be reached with Tab must be on the page.
  const months = [month, addMonths(month, 1)];
  const tabDay = months.includes(monthOf(focus)) ? focus : month === firstMonth ? now.date : `${month}-01`;
  const preview = end === "end" && from && !to && hover && hover > from ? hover : null;
  const rangeEnd = to ?? preview;

  const day = (date: string) => {
    const past = date < now.date;
    const isStart = date === from;
    const isEnd = date === to;
    const inside = !!from && !!rangeEnd && date > from && date < rangeEnd;
    const range = !!from && !!rangeEnd && from !== rangeEnd;
    return (
      <td key={date} role="gridcell" aria-selected={isStart || isEnd || inside} className="p-0">
        <span className={cn("block", (inside || (range && (isStart || date === rangeEnd))) && "bg-gold/18", range && isStart && "rounded-s-xs", range && date === rangeEnd && "rounded-e-xs")}>
          <button type="button" data-date={date} data-autofocus={date === tabDay || undefined} disabled={past} tabIndex={date === tabDay ? 0 : -1} aria-current={date === now.date ? "date" : undefined}
            aria-label={[formatDay(date, locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" }), isStart && t.calendar.startMark, isEnd && t.calendar.endMark].filter(Boolean).join(", ")}
            onClick={() => pick(date)} onKeyDown={(e) => onKey(e, date)} onMouseEnter={() => setHover(date)} onFocus={() => setHover(date)}
            className={cn(
              "flex h-12 w-full items-center justify-center rounded-xs text-[0.95rem] tabular-nums transition-colors duration-150 md:h-11",
              past ? "text-muted/45 line-through decoration-muted/30" : "font-medium hover:bg-coal/8",
              date === now.date && !isStart && !isEnd && "ring-1 ring-coal/30 ring-inset",
              isEnd && "bg-gold font-semibold text-ink hover:bg-gold",
              isStart && "bg-coal font-semibold text-white hover:bg-coal",
            )}>
            {Number(date.slice(8))}
          </button>
        </span>
      </td>
    );
  };

  const nav = "flex size-11 items-center justify-center rounded-xs border border-coal/15 transition-colors hover:border-coal disabled:opacity-30 disabled:hover:border-coal/15";
  const tab = (which: DateEnd, label: string, date: string | null, time: string | null) => (
    <button type="button" aria-pressed={end === which} disabled={which === "end" && !from} onClick={() => setEnd(which)}
      className={cn("min-w-0 flex-1 border-b-2 px-3 py-2.5 text-start transition-colors disabled:opacity-60 md:px-5", end === which ? "border-coal" : "border-transparent hover:bg-soft")}>
      <span className="block text-xs text-muted">{label}</span>
      <span className="block truncate text-[0.95rem] font-semibold">{date ? <>{formatDay(date, locale, { weekday: "short", day: "numeric", month: "short" })}{time && <> · <bdi dir="ltr">{time}</bdi></>}</> : t.search.chooseDate}</span>
    </button>
  );

  return (
    <div ref={root} className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 border-b border-coal/10">
        {tab("start", t.search.pickupDate, from, s.pickupTime)}
        {tab("end", t.search.returnDate, to, s.returnTime)}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-4 pb-5 md:px-6">
        <div className="pointer-events-none relative z-10 mb-2 flex items-center justify-between *:pointer-events-auto">
          <button type="button" className={nav} disabled={month <= firstMonth} onClick={() => setMonth(addMonths(month, -1))} aria-label={t.calendar.previous}><ChevronLeft className="flip-rtl size-5" /></button>
          <p id={`${id}-help`} className="sr-only">{t.calendar.help}</p>
          <button type="button" className={nav} onClick={() => setMonth(addMonths(month, 1))} aria-label={t.calendar.next}><ChevronRight className="flip-rtl size-5" /></button>
        </div>
        <div className="grid gap-x-10 gap-y-7 md:-mt-13 md:grid-cols-2" onMouseLeave={() => setHover(null)}>
          {months.map((m, i) => (
            <div key={m} className={i === 0 ? "max-md:-mt-13" : undefined}>
              <p id={`${id}-${i}`} aria-live="polite" className="pointer-events-none flex h-11 items-center justify-center font-semibold">{formatDay(`${m}-01`, locale, { month: "long", year: "numeric" })}</p>
              <table role="grid" aria-labelledby={`${id}-${i}`} aria-describedby={`${id}-help`} className="mt-2 w-full table-fixed border-separate border-spacing-x-0 border-spacing-y-0.5">
                <thead>
                  <tr>
                    {Array.from({ length: 7 }, (_, d) => {
                      // 2023-01-01 was a Sunday.
                      const sample = addDays("2023-01-01", d + WEEK_START[locale]);
                      return <th key={d} scope="col" abbr={formatDay(sample, locale, { weekday: "long" })} className="h-8 text-xs font-medium text-muted">{formatDay(sample, locale, { weekday: locale === "ar" ? "narrow" : "short" })}</th>;
                    })}
                  </tr>
                </thead>
                <tbody>{monthWeeks(m, WEEK_START[locale]).map((w, k) => <tr key={k}>{w.map((d, j) => (d ? day(d) : <td key={j} />))}</tr>)}</tbody>
              </table>
            </div>
          ))}
        </div>
        <div className={cn("mt-5 flex flex-wrap items-center gap-2 transition-opacity", !from && "opacity-45")}>
          <span className="me-1 text-sm text-muted">{t.calendar.shortcuts}</span>
          {SHORTCUTS.map((n) => {
            const on = !!from && to === addDays(from, n);
            return (
              <button key={n} type="button" disabled={!from} aria-pressed={on} data-shortcut={n} onClick={() => { updateInquiry((x) => applyShortcut(x, n)); setEnd("end"); if (from) { const target = addDays(from, n); setFocus(target); if (monthOf(target) > months[1]) setMonth(addMonths(monthOf(target), -1)); } }}
                className={cn("h-10 rounded-xs border px-3.5 text-sm font-semibold transition-colors", on ? "border-coal bg-coal text-white" : "border-coal/20 enabled:hover:border-coal")}>
                {formatDuration(n * 1440, t.duration, locale)}
              </button>
            );
          })}
        </div>
      </div>

      <div className="shrink-0 border-t border-coal/10 bg-soft px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-6">
        <div className="flex flex-wrap items-end gap-3">
          {(["start", "end"] as const).map((which) => {
            const start = which === "start";
            const after = start ? (from === now.date ? now.time : null) : to && to === from ? s.pickupTime : null;
            return (
              <label key={which} className="min-w-0 flex-1 md:max-w-36">
                <span className="mb-1 block text-xs text-muted">{start ? t.search.pickupTime : t.search.returnTime}</span>
                <TimeSelect value={start ? s.pickupTime : s.returnTime} after={after} label={start ? t.search.pickupTime : t.search.returnTime}
                  onChange={(v) => updateInquiry((x) => setDates(x, start ? { pickupTime: v } : { returnTime: v }))}
                  className="h-12 w-full rounded-xs border border-coal/20 bg-white px-3.5 text-start focus:border-coal" />
              </label>
            );
          })}
          <p aria-live="polite" className="min-w-0 text-sm max-md:order-first max-md:w-full md:flex-1 md:pb-3 md:text-end">
            {minutes !== null ? <>{t.duration.label}: <strong className="font-semibold">{formatDuration(minutes, t.duration, locale)}</strong></> : <span className="text-muted">{t.calendar.timezone}</span>}
          </p>
          <Button type="button" variant="gold" onClick={onClose} className="h-12 px-7">{t.calendar.done}</Button>
        </div>
      </div>
    </div>
  );
}
