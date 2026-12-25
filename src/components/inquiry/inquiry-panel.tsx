"use client";
import Image from "next/image";
import { useId, useRef, useState, type ReactNode } from "react";
import { Armchair, Check, CircleAlert, Copy, Hotel, Luggage, PlaneLanding, RotateCcw, Route, UserPlus, type LucideIcon } from "lucide-react";
import { formatDay, formatDuration, istanbulNow } from "@/lib/inquiry/dates";
import { buildInquiryMessage, placeName, serviceLines } from "@/lib/inquiry/message";
import { isAirport, LIMITS, rentalMinutes, returnPlace, serviceQuantity, serviceVisible, setServiceQuantity, validateRental } from "@/lib/inquiry/state";
import type { ServiceDefinition } from "@/lib/inquiry/services";
import { currentInquiry, patchInquiry, resetInquiry, updateInquiry, useInquiry, useIstanbulNow } from "@/lib/inquiry/store";
import { formatPrice } from "@/lib/i18n/format";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/icons/brand";
import { Button, buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DialogHeader, inputClass, Stepper } from "./controls";
import { Dialog } from "./dialog";
import { focusFirstError, RentalFields } from "./rental-fields";
import { useChosenVehicle, useInquiryConfig } from "./provider";

const ICONS: Record<ServiceDefinition["icon"], LucideIcon> = { "user-plus": UserPlus, child: Armchair, hotel: Hotel, luggage: Luggage, route: Route, plane: PlaneLanding };

/** The whole request on one page: car, rental details, services, travel details and the WhatsApp message. */
export function InquiryPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useInquiryConfig();
  return (
    <Dialog open={open} onClose={onClose} label={t.panel.title} className="md:h-[min(54rem,calc(100dvh-3rem))] md:w-[min(74rem,calc(100vw-3rem))]">
      <PanelContent onClose={onClose} />
    </Dialog>
  );
}

function Section({ title, note, action, children, ...rest }: { title: string; note?: string; action?: ReactNode; children: ReactNode; "data-section"?: string }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="border-b border-coal/10 px-5 py-6 md:px-7 md:py-7" {...rest}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 id={id} className="text-lg leading-snug font-semibold">{title}</h3>
          {note && <p className="mt-1 text-sm leading-relaxed text-muted">{note}</p>}
        </div>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

const linkButton = "-my-2.5 min-h-11 shrink-0 text-sm font-semibold underline decoration-coal/30 underline-offset-4 transition-colors hover:decoration-coal";

function PanelContent({ onClose }: { onClose: () => void }) {
  const { t, locale, vehicles, services, whatsappNumber } = useInquiryConfig();
  const s = useInquiry();
  const now = useIstanbulNow()!;
  const { vehicle, gone } = useChosenVehicle();
  const root = useRef<HTMLDivElement>(null);
  const id = useId();

  const errors = validateRental(s, now);
  const ready = Object.keys(errors).length === 0 && !!vehicle;
  const [editing, setEditing] = useState(() => Object.keys(validateRental(currentInquiry(), istanbulNow())).length > 0);
  const [choosing, setChoosing] = useState(!vehicle);
  const [checked, setChecked] = useState(false);
  const [copy, setCopy] = useState<"idle" | "done" | "failed">("idle");
  const [resetting, setResetting] = useState(false);

  const minutes = rentalMinutes(s);
  const back = returnPlace(s);
  const people = s.adults + s.kids;
  const tooMany = !!vehicle?.seats && people > vehicle.seats;
  const bagsKnown = vehicle?.bags ?? null;
  const tooManyBags = !!bagsKnown && s.bags > bagsKnown.large + bagsKnown.small;
  const message = vehicle ? buildInquiryMessage({ state: s, vehicleName: vehicle.name, services, t, locale }) : "";
  const extras = serviceLines(s, services, t, locale).map((x) => x.split("\n")[0]);
  const airport = isAirport(s.pickup.type) || isAirport(back.type);

  const showProblems = () => {
    setChecked(true);
    if (!vehicle) setChoosing(true);
    if (Object.keys(errors).length) setEditing(true);
    if (vehicle || Object.keys(errors).length) focusFirstError(root.current);
    else root.current?.querySelector("[data-section=vehicle]")?.scrollIntoView();
  };
  const copyMessage = async () => {
    if (!ready) return showProblems();
    try {
      await navigator.clipboard.writeText(message);
      setCopy("done");
    } catch {
      setCopy("failed");
    }
    setTimeout(() => setCopy("idle"), 5000);
  };

  const when = (date: string | null, time: string | null) =>
    date ? <>{formatDay(date, locale, { weekday: "short", day: "numeric", month: "long", year: "numeric" })}{time && <> · <bdi dir="ltr">{time}</bdi></>}</> : <span className="text-muted">{t.search.chooseDate}</span>;

  const rental = (
    <dl className="space-y-4 text-[0.95rem]">
      {([[t.search.pickup, s.pickup, s.pickupDate, s.pickupTime], [t.search.dropoff, back, s.returnDate, s.returnTime]] as const).map(([label, place, date, time], i) => (
        <div key={label} className="relative ps-6">
          <span aria-hidden className={cn("absolute start-0 top-1.5 size-2.5 rounded-full border-2 border-coal", i === 1 && "bg-coal")} />
          {i === 0 && <span aria-hidden className="absolute start-[0.28rem] top-5 h-full w-px bg-coal/25" />}
          <dt className="text-xs text-muted">{label}</dt>
          <dd className="mt-0.5 leading-relaxed">
            <span className="block font-semibold break-words">{i === 1 && !s.different && s.pickup.type ? t.summary.sameReturn : <bdi>{placeName(place, t, i === 0 ? "pickup" : "return") ?? t.search.choosePlace}</bdi>}</span>
            <span className="block">{when(date, time)}</span>
          </dd>
        </div>
      ))}
      {minutes !== null && (
        <div className="flex items-baseline justify-between gap-4 border-t border-coal/10 pt-3">
          <dt className="text-muted">{t.duration.label}</dt>
          <dd className="text-end font-semibold" data-duration>{formatDuration(minutes, t.duration, locale)}</dd>
        </div>
      )}
    </dl>
  );

  const service = (def: ServiceDefinition) => {
    if (!serviceVisible(s, def)) return null;
    const Icon = ICONS[def.icon];
    const n = serviceQuantity(s, def);
    const { title, text } = t.services[def.id];
    const set = (q: number) => updateInquiry((x) => setServiceQuantity(x, def, q));
    const single = !def.maxQuantity;
    const fieldId = `${id}-${def.id}`;
    const content = (
      <>
        <Icon aria-hidden className="mt-0.5 size-6 shrink-0 stroke-[1.4]" />
        <span className="min-w-0 flex-1">
          <span id={fieldId} className="block leading-snug font-semibold">{title}</span>
          <span className="mt-0.5 block text-sm leading-relaxed text-muted">{text}</span>
          {def.verifiedPrice && <span className="mt-0.5 block text-sm font-semibold" dir="ltr">{formatPrice(def.verifiedPrice.amount, def.verifiedPrice.currency, locale)}</span>}
        </span>
      </>
    );
    return (
      <li key={def.id} data-service={def.id} data-selected={n > 0} className={cn("rounded-xs border bg-white transition-colors duration-200", n > 0 ? "border-coal shadow-[inset_3px_0_0_var(--color-gold)] rtl:shadow-[inset_-3px_0_0_var(--color-gold)]" : "border-coal/15 hover:border-coal/40")}>
        {single ? (
          <label className="flex cursor-pointer items-start gap-4 p-4">
            {content}
            <input type="checkbox" role="switch" checked={n > 0} onChange={(e) => set(e.target.checked ? 1 : 0)} className="peer sr-only" />
            <span aria-hidden className="relative mt-0.5 h-6 w-11 shrink-0 rounded-full bg-coal/25 transition-colors duration-200 after:absolute after:start-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:transition-transform after:duration-200 peer-checked:bg-coal peer-checked:after:translate-x-5 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-coal rtl:peer-checked:after:-translate-x-5" />
          </label>
        ) : (
          <div className="flex flex-wrap items-start gap-x-4 gap-y-3 p-4">
            <span className="flex min-w-[min(100%,13rem)] flex-1 items-start gap-4">{content}</span>
            <span className="max-sm:ms-10"><Stepper value={n} max={def.maxQuantity!} onChange={set} label={title} increase={t.panel.increase} decrease={t.panel.decrease} /></span>
          </div>
        )}
        {def.id === "child_seat" && n > 0 && (
          <div className="border-t border-coal/10 px-4 pt-3 pb-4 motion-safe:animate-[fade-in_200ms_ease-out]">
            <p className="text-sm text-muted">{t.child.note}</p>
            <div className="mt-3 space-y-3">
              {s.children.slice(0, n).map((c, i) => (
                <fieldset key={i} className="grid grid-cols-3 gap-2.5">
                  <legend className="mb-1.5 text-sm font-semibold">{t.child.title.replace("{n}", String(i + 1))}</legend>
                  {(["age", "height", "weight"] as const).map((k) => (
                    <label key={k} className="min-w-0">
                      <span className="mb-1 block truncate text-xs text-muted">{t.child[k]}{k === "height" ? ` (${t.child.cm})` : k === "weight" ? ` (${t.child.kg})` : ""}</span>
                      <input inputMode="numeric" maxLength={3} value={c[k]} autoComplete="off" className={inputClass}
                        onChange={(e) => { const v = e.target.value.replace(/\D/g, ""); updateInquiry((x) => ({ ...x, children: x.children.map((y, j) => (j === i ? { ...y, [k]: v } : y)) })); }} />
                    </label>
                  ))}
                </fieldset>
              ))}
            </div>
          </div>
        )}
      </li>
    );
  };

  const send = (className: string) =>
    ready ? (
      <a href={buildWhatsAppUrl(whatsappNumber, message)} target="_blank" rel="noopener noreferrer" data-send className={buttonClasses("whatsapp", "lg", cn("h-auto min-h-14 w-full px-4 py-2.5 text-center leading-snug whitespace-normal", className))}>
        <WhatsAppIcon className="size-5 shrink-0" />{t.panel.whatsapp}
      </a>
    ) : (
      <button type="button" data-send onClick={showProblems} className={buttonClasses("whatsapp", "lg", cn("h-auto min-h-14 w-full px-4 py-2.5 text-center leading-snug whitespace-normal", className))}>
        <WhatsAppIcon className="size-5 shrink-0" />{t.panel.whatsapp}
      </button>
    );

  return (
    <>
      <DialogHeader title={t.panel.title} close={t.panel.close} onClose={onClose} />
      <div ref={root} data-vehicle={vehicle?.slug} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain lg:grid lg:grid-cols-[minmax(0,1fr)_23rem] lg:overflow-hidden">
        <div className="relative lg:overflow-y-auto lg:overscroll-contain">
          <Section data-section="vehicle" title={choosing ? t.panel.chooseVehicle : t.panel.vehicle}
            action={vehicle && !choosing && vehicles.length > 1 ? <button type="button" onClick={() => setChoosing(true)} className={linkButton}>{t.panel.changeVehicle}</button> : undefined}>
            {gone && <p role="status" className="mb-4 border-s-2 border-gold ps-3 text-sm font-semibold">{t.summary.vehicleGone}</p>}
            {choosing ? (
              <ul className="grid gap-3 sm:grid-cols-2">
                {vehicles.map((v) => (
                  <li key={v.slug}>
                    <button type="button" data-choose={v.slug} aria-pressed={v.slug === vehicle?.slug} onClick={() => { patchInquiry({ vehicle: v.slug }); setChoosing(false); }}
                      className={cn("flex w-full items-center gap-4 rounded-xs border p-2.5 text-start transition-colors", v.slug === vehicle?.slug ? "border-coal" : "border-coal/15 hover:border-coal/50")}>
                      <span className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xs bg-mist">{v.imageUrl && <Image src={v.imageUrl} alt="" fill sizes="96px" quality={70} className="object-cover" />}</span>
                      <span className="min-w-0 flex-1"><span className="block font-semibold"><bdi>{v.name}</bdi></span><span className="block text-sm text-muted">{v.specs.slice(0, 2).join(" · ")}</span></span>
                      {v.slug === vehicle?.slug && <Check aria-hidden className="size-4 shrink-0" />}
                    </button>
                  </li>
                ))}
              </ul>
            ) : vehicle && (
              <div className="flex items-center gap-4 md:gap-6">
                <span className="relative aspect-[16/10] w-32 shrink-0 overflow-hidden rounded-xs bg-mist md:w-56">{vehicle.imageUrl && <Image src={vehicle.imageUrl} alt={vehicle.name} fill sizes="(min-width: 768px) 224px, 128px" quality={80} className="object-cover" />}</span>
                <div className="min-w-0">
                  <p className="text-xl font-semibold md:text-2xl"><bdi>{vehicle.name}</bdi></p>
                  <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">{vehicle.specs.map((x) => <li key={x}>{x}</li>)}</ul>
                </div>
              </div>
            )}
          </Section>

          <Section data-section="rental" title={t.panel.rental}
            action={editing ? undefined : <button type="button" onClick={() => setEditing(true)} className={linkButton}>{t.summary.edit}</button>}>
            {s.datesExpired && <p role="status" className="mb-3 text-sm font-semibold text-danger">{t.summary.datesExpired}</p>}
            {editing ? (
              <>
                <RentalFields errors={checked ? errors : {}} layout="stack" />
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <p aria-live="polite" className="text-sm">{minutes !== null && <>{t.duration.label}: <strong className="font-semibold">{formatDuration(minutes, t.duration, locale)}</strong></>}</p>
                  <Button type="button" variant="line" onClick={() => (Object.keys(errors).length ? showProblems() : setEditing(false))}>{t.summary.done}</Button>
                </div>
              </>
            ) : rental}
          </Section>

          {services.length > 0 && (
            <Section data-section="services" title={t.panel.services} note={t.panel.servicesNote}>
              <ul className="grid gap-3">{services.map(service)}</ul>
            </Section>
          )}

          <Section data-section="travel" title={t.panel.travel} note={t.panel.travelNote}>
            <div className="grid gap-x-8 gap-y-2 sm:grid-cols-3">
              {([["adults", LIMITS.people], ["kids", LIMITS.people], ["bags", LIMITS.bags]] as const).map(([k, max]) => (
                <div key={k} className="flex items-center justify-between gap-3 sm:block">
                  <span className="text-sm sm:mb-1.5 sm:block">{t.travel[k]}</span>
                  <Stepper value={s[k]} max={max} onChange={(n) => patchInquiry({ [k]: n })} label={t.travel[k]} increase={t.panel.increase} decrease={t.panel.decrease} />
                </div>
              ))}
            </div>
            {vehicle && (tooMany || tooManyBags) && (
              <div role="status" data-capacity className="mt-4 flex gap-3 rounded-xs border border-gold bg-gold/10 p-4 text-sm leading-relaxed">
                <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0 stroke-[1.5]" />
                <div>
                  {tooMany && <p>{t.capacity.replace("{vehicle}", vehicle.name).replace("{seats}", String(vehicle.seats)).replace("{people}", String(people))}</p>}
                  {tooManyBags && <p data-capacity-bags>{t.capacityBags.replace("{vehicle}", vehicle.name).replace("{large}", String(bagsKnown.large)).replace("{small}", String(bagsKnown.small))}</p>}
                  {vehicles.length > 1 && <button type="button" className={cn(linkButton, "mt-0 -mb-2.5")} onClick={() => { setChoosing(true); root.current?.querySelector("[data-section=vehicle]")?.scrollIntoView(); }}>{t.panel.changeVehicle}</button>}
                </div>
              </div>
            )}
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="block"><span className="mb-1.5 block text-sm">{t.travel.name}</span>
                <input value={s.name} maxLength={LIMITS.name} autoComplete="name" onChange={(e) => patchInquiry({ name: e.target.value })} className={inputClass} /></label>
              {airport && (
                <label className="block"><span className="mb-1.5 block text-sm">{t.travel.flight}</span>
                  <input value={s.flight} maxLength={LIMITS.flight} dir="ltr" autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder={t.travel.flightPlaceholder} onChange={(e) => patchInquiry({ flight: e.target.value })} className={cn(inputClass, "uppercase placeholder:normal-case rtl:text-end")} /></label>
              )}
              <label className="block sm:col-span-2"><span className="mb-1.5 block text-sm">{t.travel.notes}</span>
                <textarea value={s.notes} maxLength={LIMITS.notes} rows={3} placeholder={t.travel.notesPlaceholder} onChange={(e) => patchInquiry({ notes: e.target.value })} className={cn(inputClass, "block h-auto py-3 leading-relaxed")} /></label>
            </div>
          </Section>

          <div className="grid gap-x-10 gap-y-6 px-5 py-6 text-sm sm:grid-cols-2 md:px-7 md:py-7">
            <div>
              <h3 className="font-semibold">{t.panel.included}</h3>
              <ul className="mt-3 space-y-2">{t.included.map((x) => <li key={x} className="flex gap-2.5 leading-relaxed"><Check aria-hidden className="mt-1 size-4 shrink-0 text-gold" />{x}</li>)}</ul>
            </div>
            <div>
              <h3 className="font-semibold">{t.panel.conditions}</h3>
              <ul className="mt-3 space-y-2 text-muted">{t.conditions.map((x) => <li key={x} className="flex gap-2.5 leading-relaxed"><span aria-hidden className="mt-3 h-px w-3 shrink-0 bg-coal/50" />{x}</li>)}</ul>
            </div>
          </div>
        </div>

        <aside aria-label={t.panel.summary} className="border-coal/10 bg-soft px-5 py-6 max-lg:border-t md:px-7 lg:overflow-y-auto lg:border-s lg:px-6">
          <h3 className="text-lg font-semibold">{t.panel.summary}</h3>
          {vehicle && <p className="mt-4 border-b border-coal/10 pb-4 text-lg font-semibold"><bdi>{vehicle.name}</bdi></p>}
          <div className="mt-4">{rental}</div>
          {extras.length > 0 && (
            <div className="mt-4 border-t border-coal/10 pt-4" data-summary-extras>
              <h4 className="text-xs text-muted">{t.message.extras}</h4>
              <ul className="mt-2 space-y-1.5 text-[0.95rem]">{extras.map((x) => <li key={x} className="flex gap-2.5"><Check aria-hidden className="mt-1 size-4 shrink-0 text-gold" />{x}</li>)}</ul>
            </div>
          )}
          <div className="mt-6 max-lg:hidden">{send("")}</div>
          <p className="mt-3 text-[0.82rem] leading-relaxed text-muted">{t.search.confirmNote} {t.panel.sendNote}</p>
          <button type="button" data-copy onClick={copyMessage} className={buttonClasses("line", "md", "mt-4 w-full")}>
            {copy === "done" ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}{copy === "done" ? t.panel.copied : t.panel.copy}
          </button>
          <p role="status" className={copy === "failed" ? "mt-2 text-sm text-danger" : "sr-only"}>{copy === "failed" ? t.panel.copyFailed : copy === "done" ? t.panel.copied : ""}</p>
          {ready && (
            <details className="mt-3 text-sm">
              <summary className="flex min-h-11 cursor-pointer items-center font-semibold">{t.panel.preview}</summary>
              <p data-preview dir="auto" className="mt-1 rounded-xs border border-coal/10 bg-white p-4 leading-relaxed break-words whitespace-pre-wrap select-text">{message}</p>
            </details>
          )}
          <button type="button" data-reset onBlur={() => setResetting(false)} onClick={() => {
            if (!resetting) return setResetting(true);
            resetInquiry();
            onClose();
          }} className={cn("mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold", resetting ? "text-danger" : "text-muted hover:text-coal")}>
            <RotateCcw aria-hidden className="size-4" />{resetting ? t.panel.resetConfirm : t.panel.reset}
          </button>
        </aside>
      </div>
      <div className="shrink-0 border-t border-coal/10 bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden" data-vehicle={vehicle?.slug}>{send("")}</div>
    </>
  );
}
