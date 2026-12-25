"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, CircleHelp } from "lucide-react";
import type { VehicleView } from "@/lib/data/types";
import type { ContentDictionary } from "@/lib/i18n/dictionaries/content-tr";
import type { Locale } from "@/lib/i18n/config";
import { fmt } from "@/lib/i18n/format";
import { luggageText } from "@/lib/vehicles/luggage";
import { JOURNEYS, matchVehicles, PRIORITIES, type Answers, type Match, type Reason, type Warning } from "@/lib/vehicles/match";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import { WhatsAppIcon } from "@/components/icons/brand";
import { Button, buttonClasses } from "@/components/ui/button";
import { VehicleSpecRow } from "@/components/vehicles/vehicle-specs";
import type { VehicleLabels } from "@/components/vehicles/labels";

type Messages = Pick<ContentDictionary["whatsapp"], "findResult" | "findNone">;
type Props = { vehicles: VehicleView[]; locale: Locale; labels: VehicleLabels; t: ContentDictionary["find"]; messages: Messages; whatsappNumber: string };
type Step = keyof Answers;
type Draft = Partial<Record<Step, string>>;

const STEPS: Step[] = ["passengers", "luggage", "journey", "category", "transmission", "priority"];
const MAX_PASSENGERS = 8;
const MAX_LUGGAGE = 6;

export function FindMyCar({ vehicles, locale, labels, t, messages, whatsappNumber }: Props) {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Draft>({});
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [step]);
  const go = (n: number) => {
    moved.current = true;
    setStep(n);
  };

  const present = (get: (v: VehicleView) => string | null) => [...new Set(vehicles.map(get).filter((x): x is string => !!x))];
  const numbers = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => ({ value: String(from + i), label: from + i === to ? fmt(t.more, { n: to }) : String(from + i) }));
  // An empty value means "no preference".
  const options: Record<Step, { value: string; label: string }[]> = {
    passengers: numbers(1, MAX_PASSENGERS),
    luggage: numbers(0, MAX_LUGGAGE),
    journey: JOURNEYS.map((j) => ({ value: j, label: t.journeys[j] })),
    category: [...present((v) => v.category).map((c) => ({ value: c, label: labels.categories[c] ?? c })), { value: "", label: t.noPreference }],
    transmission: [...present((v) => v.transmission).map((x) => ({ value: x, label: labels.transmissions[x as "automatic"] })), { value: "", label: t.noPreference }],
    priority: PRIORITIES.map((p) => ({ value: p, label: t.priorities[p] })),
  };
  const labelOf = (s: Step) => options[s].find((o) => o.value === draft[s])?.label ?? "";

  if (step < STEPS.length) {
    const name = STEPS[step];
    const value = draft[name];
    const last = step === STEPS.length - 1;
    return (
      <form onSubmit={(e) => { e.preventDefault(); if (value !== undefined) go(step + 1); }}>
        <div className="flex items-center gap-4">
          <p className="shrink-0 text-sm font-semibold text-muted">{fmt(t.step, { n: step + 1, total: STEPS.length })}</p>
          <div aria-hidden className="h-0.5 flex-1 bg-coal/10"><div className="h-full bg-gold transition-[width] duration-500" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} /></div>
        </div>
        <fieldset className="mt-10">
          <legend className="contents"><h2 ref={heading} tabIndex={-1} className="font-display text-2xl leading-tight outline-none md:text-4xl">{t.questions[name]}</h2></legend>
          <div className={cn("mt-8 grid gap-3", name === "passengers" || name === "luggage" ? "grid-cols-3 sm:grid-cols-4" : "sm:grid-cols-2 lg:grid-cols-3")}>
            {options[name].map((o) => (
              <label key={o.value} className={cn("flex min-h-16 cursor-pointer items-center justify-center rounded-xs border px-4 py-3 text-center font-semibold transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2", value === o.value ? "border-coal bg-coal text-white" : "border-coal/20 bg-white hover:border-coal")}>
                <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => setDraft({ ...draft, [name]: o.value })} className="sr-only" />
                {o.label}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="mt-10 flex items-center justify-between gap-4">
          {step > 0 ? <Button type="button" variant="line" size="lg" onClick={() => go(step - 1)}><ArrowLeft className="flip-rtl size-4" /> {t.back}</Button> : <span />}
          <Button type="submit" variant="gold" size="lg" disabled={value === undefined}>{last ? t.result : t.next} <ArrowRight className="flip-rtl size-4" /></Button>
        </div>
      </form>
    );
  }

  const answers: Answers = {
    passengers: Number(draft.passengers), luggage: Number(draft.luggage), journey: draft.journey as Answers["journey"],
    category: draft.category ?? "", transmission: draft.transmission ?? "", priority: draft.priority as Answers["priority"],
  };
  const matches = matchVehicles(vehicles, answers).slice(0, 3);
  const summary = { passengers: labelOf("passengers"), luggage: labelOf("luggage"), journey: labelOf("journey"), category: labelOf("category"), transmission: labelOf("transmission"), priority: labelOf("priority") };
  const message = (vehicle?: string) => buildWhatsAppUrl(whatsappNumber, vehicle ? fmt(messages.findResult, { ...summary, vehicle }) : fmt(messages.findNone, summary));
  const restart = <button type="button" onClick={() => { setDraft({}); go(0); }} className="min-h-11 text-sm font-semibold underline decoration-gold decoration-2 underline-offset-4">{t.restart}</button>;

  if (!matches.length) {
    return (
      <div>
        <h2 ref={heading} tabIndex={-1} className="font-display text-2xl leading-tight outline-none md:text-3xl">{t.none}</h2>
        <p className="mt-4 text-lg text-muted">{t.noneText}</p>
        <a href={message()} target="_blank" rel="noopener noreferrer" className={buttonClasses("whatsapp", "lg", "mt-8 me-6")}><WhatsAppIcon className="size-5" /> {labels.inquire}</a>
        {restart}
      </div>
    );
  }

  const reasonText = (r: Reason, v: VehicleView) => fmt(t.reasons[r], {
    bags: luggageText(v, labels.vehicle) ?? "", n: (r === "luggage" ? v.luggageCapacity : v.passengerCapacity) ?? "", category: labels.categories[v.category ?? ""] ?? "", transmission: v.transmission ? labels.transmissions[v.transmission] : "",
  });
  const warningText = (w: Warning, v: VehicleView) => fmt(t.warnings[w], {
    bags: luggageText(v, labels.vehicle) ?? "", n: w === "luggage" ? summary.luggage : summary.passengers });
  const card = (m: Match, best: boolean) => {
    const v = vehicles.find((x) => x.slug === m.slug)!;
    return (
      <article key={m.slug} data-match={m.slug} data-vehicle={m.slug} className={cn("bg-white", best ? "grid gap-8 lg:grid-cols-2 lg:gap-14" : "border-t border-coal/12 pt-8")}>
        <div className="relative aspect-[16/10] overflow-hidden bg-mist">
          {v.primaryImage && <Image src={v.primaryImage.url} alt="" fill sizes="(min-width: 1024px) 45vw, 100vw" quality={80} className="object-cover" />}
        </div>
        <div className={best ? "" : "mt-6"}>
          <h3 className={cn("font-semibold", best ? "font-display text-3xl md:text-4xl" : "text-xl")}>{v.name}</h3>
          <div className="mt-4"><VehicleSpecRow vehicle={v} labels={labels} /></div>
          <p className="mt-6 text-sm font-semibold">{t.why}</p>
          <ul className="mt-3 space-y-2">
            {m.reasons.map((r) => <li key={r} className="flex gap-3 leading-relaxed"><Check className="mt-1 size-4 shrink-0 text-gold" aria-hidden />{reasonText(r, v)}</li>)}
          </ul>
          {m.warnings.length > 0 && (
            <>
              <p className="mt-6 text-sm font-semibold">{t.check}</p>
              <ul className="mt-3 space-y-2 text-muted">
                {m.warnings.map((w) => <li key={w} className="flex gap-3 leading-relaxed"><CircleHelp className="mt-1 size-4 shrink-0" aria-hidden />{warningText(w, v)}</li>)}
              </ul>
            </>
          )}
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={message(v.name)} target="_blank" rel="noopener noreferrer" className={buttonClasses(best ? "whatsapp" : "line", best ? "lg" : "md")}><WhatsAppIcon className="size-5" /> {labels.inquire}</a>
            <Link href={`/${locale}/vehicles/${v.slug}`} className={buttonClasses("line", best ? "lg" : "md")}>{labels.viewDetails}</Link>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div>
      <h2 ref={heading} tabIndex={-1} className="mb-8 text-lg font-semibold outline-none">{t.best}</h2>
      {card(matches[0], true)}
      <p className="mt-8 max-w-2xl text-sm leading-relaxed text-muted">{t.disclaimer}</p>
      {matches.length > 1 && (
        <>
          <h2 className="mt-16 mb-8 text-lg font-semibold">{t.others}</h2>
          <div className="grid gap-10 md:grid-cols-2">{matches.slice(1).map((m) => card(m, false))}</div>
        </>
      )}
      <div className="mt-12">{restart}</div>
    </div>
  );
}
