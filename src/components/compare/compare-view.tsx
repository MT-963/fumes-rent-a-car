"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import type { VehicleView } from "@/lib/data/types";
import type { ContentDictionary } from "@/lib/i18n/dictionaries/content-tr";
import type { Locale } from "@/lib/i18n/config";
import { fmt, formatPrice } from "@/lib/i18n/format";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import { WhatsAppIcon } from "@/components/icons/brand";
import { buttonClasses } from "@/components/ui/button";
import type { VehicleLabels } from "@/components/vehicles/labels";
import { MAX_COMPARE, setCompare, useCompare } from "./store";

type Props = { vehicles: VehicleView[]; locale: Locale; labels: VehicleLabels; t: ContentDictionary["compare"]; compareMessage: string; whatsappNumber: string };

export function CompareView({ vehicles, locale, labels, t, compareMessage, whatsappNumber }: Props) {
  const slugs = useCompare();
  const [onlyDifferences, setOnlyDifferences] = useState(false);
  const chosen = slugs.flatMap((s) => vehicles.find((v) => v.slug === s) ?? []);
  const key = chosen.map((v) => v.slug).join(",");

  // A shared link (?cars=a,b) opens with those cars; afterwards the address follows the choice.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const shared = new URLSearchParams(window.location.search).get("cars")?.split(",").filter((s) => vehicles.some((v) => v.slug === s));
    if (shared?.length) setCompare(shared);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the page is static, so the address is only known in the browser
    setReady(true);
  }, [vehicles]);
  useEffect(() => {
    if (ready) window.history.replaceState(null, "", `${window.location.pathname}${key ? `?cars=${key}` : ""}`);
  }, [ready, key]);

  const v = labels.vehicle;
  const yesNo = (b: boolean | null) => (b === null ? null : b ? v.yes : v.no);
  const rows = ([
    [v.brand, (c) => c.brand],
    [v.model, (c) => c.model],
    [v.year, (c) => c.modelYear?.toString() ?? null],
    [v.category, (c) => (c.category ? labels.categories[c.category] : null)],
    [v.transmission, (c) => (c.transmission ? labels.transmissions[c.transmission] : null)],
    [v.fuel, (c) => (c.fuelType ? labels.fuels[c.fuelType] : null)],
    [v.passengers, (c) => (c.passengerCapacity !== null ? fmt(v.passengersValue, { n: c.passengerCapacity }) : null)],
    [v.doors, (c) => c.doors?.toString() ?? null],
    [v.luggage, (c) => (c.luggageCapacity !== null ? fmt(v.luggageValue, { n: c.luggageCapacity }) : null)],
    [v.airConditioning, (c) => yesNo(c.airConditioning)],
    [v.dailyPrice, (c) => (c.dailyPrice !== null ? formatPrice(c.dailyPrice, c.currency, locale) : null)],
    [t.equipment, (c) => c.features.join(", ") || null],
  ] as [string, (c: VehicleView) => string | null][])
    .map(([label, get]) => {
      const values = chosen.map(get);
      // A missing value is not a difference: we simply do not know it.
      return { label, values, known: values.some((x) => x !== null), differs: new Set(values.filter((x) => x !== null)).size > 1 };
    })
    .filter((r) => r.known);
  const shown = onlyDifferences ? rows.filter((r) => r.differs) : rows;
  const rest = vehicles.filter((c) => !chosen.includes(c));
  const cols = chosen.length === 3 ? "max-md:grid-cols-3" : chosen.length === 2 ? "max-md:grid-cols-2" : "max-md:grid-cols-1";

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
        {rest.length > 0 && chosen.length < MAX_COMPARE && (
          <label className="flex items-center gap-3 text-sm font-semibold">
            {t.choose}
            <select value="" onChange={(e) => setCompare([...chosen.map((c) => c.slug), e.target.value])} className="h-11 rounded-xs border border-coal/20 bg-white px-3 font-normal">
              <option value="" disabled>…</option>
              {rest.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </label>
        )}
        {chosen.length > 1 && (
          <label className="flex min-h-11 items-center gap-2.5 text-sm font-semibold">
            <input type="checkbox" checked={onlyDifferences} onChange={(e) => setOnlyDifferences(e.target.checked)} className="size-4 accent-gold" /> {t.differences}
          </label>
        )}
        {chosen.length > 0 && <button type="button" onClick={() => setCompare([])} className="min-h-11 text-sm font-semibold text-muted underline underline-offset-4 hover:text-coal">{t.clear}</button>}
      </div>

      {chosen.length < 2 && <p className="mt-8 text-lg text-muted">{t.empty}</p>}
      {chosen.length > 0 && (
        <table className="mt-10 w-full table-fixed border-collapse max-md:block max-md:text-sm">
          <caption className="sr-only">{t.title}</caption>
          <thead className="max-md:block">
            <tr className={cn("max-md:grid max-md:gap-3", cols)}>
              <th scope="col" className="max-md:sr-only md:w-52"><span className="sr-only">{t.specs}</span></th>
              {chosen.map((c) => (
                <th key={c.slug} scope="col" className="pb-6 text-start align-top font-normal md:px-4">
                  <div className="relative aspect-[16/10] overflow-hidden bg-mist">
                    {c.primaryImage && <Image src={c.primaryImage.url} alt="" fill sizes="(min-width: 768px) 30vw, 50vw" quality={80} className="object-cover" />}
                    <button type="button" onClick={() => setCompare(slugs.filter((s) => s !== c.slug))} aria-label={`${t.remove}: ${c.name}`} title={t.remove} className="absolute end-0 top-0 flex size-11 items-center justify-center bg-white/90 text-coal hover:bg-white"><X className="size-4" /></button>
                  </div>
                  <Link href={`/${locale}/vehicles/${c.slug}`} className="mt-4 block text-base leading-snug font-semibold hover:underline md:text-xl">{c.name}</Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="max-md:block">
            {shown.map((r) => (
              <tr key={r.label} data-differs={r.differs || undefined} className={cn("border-t border-coal/12 max-md:grid max-md:gap-x-3 max-md:py-3", cols, r.differs && "bg-gold/8")}>
                <th scope="row" className="py-4 pe-4 text-start align-top text-sm font-semibold text-muted max-md:col-span-full max-md:p-0 max-md:pb-1 md:ps-3">{r.label}{r.differs && <span className="sr-only"> ({t.differs})</span>}</th>
                {r.values.map((value, i) => (
                  <td key={chosen[i].slug} className={cn("py-4 align-top leading-relaxed max-md:p-0 md:px-4", value === null ? "text-muted" : "font-semibold")}>{value ?? t.unknown}</td>
                ))}
              </tr>
            ))}
            {!shown.length && <tr className="max-md:block"><td colSpan={chosen.length + 1} className="py-6 text-muted max-md:block">{t.onlyDifferent}</td></tr>}
          </tbody>
          <tfoot className="max-md:block">
            <tr className={cn("border-t border-coal/12 max-md:grid max-md:gap-3", cols)}>
              <td className="max-md:hidden" />
              {chosen.map((c) => (
                <td key={c.slug} data-vehicle={c.slug} className="pt-6 md:px-4">
                  <a href={buildWhatsAppUrl(whatsappNumber, fmt(labels.whatsappTemplate, { vehicle: c.name }))} target="_blank" rel="noopener noreferrer" aria-label={`${labels.inquire}: ${c.name}`} className={buttonClasses("line", "md", "w-full max-md:px-2")}>
                    <WhatsAppIcon className="size-4" /> <span className="max-sm:hidden">{labels.inquire}</span><span className="sm:hidden">WhatsApp</span>
                  </a>
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      )}
      {chosen.length > 1 && (
        <a href={buildWhatsAppUrl(whatsappNumber, fmt(compareMessage, { vehicles: chosen.map((c) => c.name).join(", ") }))} target="_blank" rel="noopener noreferrer" data-compare-whatsapp className={buttonClasses("whatsapp", "lg", "mt-10 w-full md:w-auto")}>
          <WhatsAppIcon className="size-5" /> {labels.inquire}
        </a>
      )}
    </div>
  );
}
