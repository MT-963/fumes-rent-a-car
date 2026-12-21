"use client";
import { useMemo, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { SlidersHorizontal, X } from "lucide-react";
import type { VehicleView } from "@/lib/data/types";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries/tr";
import { fmt } from "@/lib/i18n/format";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import { VehicleCard } from "./vehicle-card";
import type { VehicleLabels } from "./labels";
import { WhatsAppIcon } from "@/components/icons/brand";

type Props = {
  vehicles: VehicleView[];
  locale: Locale;
  labels: VehicleLabels;
  t: Dictionary["fleet"];
  whatsappNumber: string;
  whatsappMessage: string;
};

type SortKey = "featured" | "name" | "price_asc" | "price_desc";

const uniq = <T,>(arr: (T | null)[]) => [...new Set(arr.filter((x): x is T => x != null))];

export function FleetExplorer({ vehicles, locale, labels, t, whatsappNumber, whatsappMessage }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [, startTransition] = useTransition();
  const [sheetOpen, setSheetOpen] = useState(false);

  const options = useMemo(() => {
    const prices = vehicles.map((v) => v.dailyPrice).filter((p): p is number => p != null);
    return {
      categories: uniq(vehicles.map((v) => v.category)),
      transmissions: uniq(vehicles.map((v) => v.transmission)),
      fuels: uniq(vehicles.map((v) => v.fuelType)),
      capacities: uniq(vehicles.map((v) => v.passengerCapacity)).sort((a, b) => a - b),
      hasPrices: prices.length > 0,
    };
  }, [vehicles]);

  const filters = {
    category: params.get("category") ?? "",
    transmission: params.get("transmission") ?? "",
    fuel: params.get("fuel") ?? "",
    seats: params.get("seats") ?? "",
    min: params.get("min") ?? "",
    max: params.get("max") ?? "",
    sort: (params.get("sort") as SortKey) ?? "featured",
  };

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    const qs = next.toString();
    startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  };
  const reset = () => startTransition(() => router.replace(pathname, { scroll: false }));

  const results = useMemo(() => {
    const min = filters.min ? Number(filters.min) : null;
    const max = filters.max ? Number(filters.max) : null;
    const list = vehicles.filter((v) => {
      if (filters.category && v.category !== filters.category) return false;
      if (filters.transmission && v.transmission !== filters.transmission) return false;
      if (filters.fuel && v.fuelType !== filters.fuel) return false;
      if (filters.seats && (v.passengerCapacity ?? 0) < Number(filters.seats)) return false;
      if ((min != null || max != null) && options.hasPrices) {
        if (v.dailyPrice == null) return false;
        if (min != null && v.dailyPrice < min) return false;
        if (max != null && v.dailyPrice > max) return false;
      }
      return true;
    });
    const collator = new Intl.Collator(locale);
    const byPrice = (dir: 1 | -1) => (a: VehicleView, b: VehicleView) => {
      if (a.dailyPrice == null) return 1;
      if (b.dailyPrice == null) return -1;
      return (a.dailyPrice - b.dailyPrice) * dir;
    };
    switch (filters.sort) {
      case "name":
        return [...list].sort((a, b) => collator.compare(a.name, b.name));
      case "price_asc":
        return [...list].sort(byPrice(1));
      case "price_desc":
        return [...list].sort(byPrice(-1));
      default:
        return [...list].sort(
          (a, b) => Number(b.isFeatured) - Number(a.isFeatured) || a.displayOrder - b.displayOrder,
        );
    }
  }, [vehicles, filters.category, filters.transmission, filters.fuel, filters.seats, filters.min, filters.max, filters.sort, options.hasPrices, locale]);

  const activeCount = [filters.category, filters.transmission, filters.fuel, filters.seats, filters.min, filters.max].filter(Boolean).length;

  const controls = (
    <>
      {options.categories.length > 0 && (
        <Select label={t.category} value={filters.category} onChange={(v) => setParam("category", v)} anyLabel={t.any}
          options={options.categories.map((c) => ({ value: c, label: labels.categories[c] }))} />
      )}
      {options.transmissions.length > 0 && (
        <Select label={t.transmission} value={filters.transmission} onChange={(v) => setParam("transmission", v)} anyLabel={t.any}
          options={options.transmissions.map((c) => ({ value: c, label: labels.transmissions[c] }))} />
      )}
      {options.fuels.length > 0 && (
        <Select label={t.fuel} value={filters.fuel} onChange={(v) => setParam("fuel", v)} anyLabel={t.any}
          options={options.fuels.map((c) => ({ value: c, label: labels.fuels[c] }))} />
      )}
      {options.capacities.length > 0 && (
        <Select label={t.capacity} value={filters.seats} onChange={(v) => setParam("seats", v)} anyLabel={t.any}
          options={options.capacities.map((c) => ({ value: String(c), label: fmt(t.capacityAtLeast, { n: c }) }))} />
      )}
      {options.hasPrices && (
        <fieldset className="min-w-0">
          <legend className="mb-2 text-[0.7rem] font-semibold tracking-[0.18em] text-steel uppercase">{t.priceRange}</legend>
          <div className="flex gap-2">
            <input type="number" inputMode="numeric" min={0} placeholder={t.min} aria-label={t.min} defaultValue={filters.min}
              onBlur={(e) => setParam("min", e.target.value)} onKeyDown={(e) => e.key === "Enter" && setParam("min", e.currentTarget.value)}
              className="h-11 w-full min-w-0 rounded-xs border border-ink/15 bg-white px-3 text-sm outline-none focus:border-ink" />
            <input type="number" inputMode="numeric" min={0} placeholder={t.max} aria-label={t.max} defaultValue={filters.max}
              onBlur={(e) => setParam("max", e.target.value)} onKeyDown={(e) => e.key === "Enter" && setParam("max", e.currentTarget.value)}
              className="h-11 w-full min-w-0 rounded-xs border border-ink/15 bg-white px-3 text-sm outline-none focus:border-ink" />
          </div>
        </fieldset>
      )}
    </>
  );

  const sortOptions = [
    { value: "featured", label: t.sortFeatured },
    { value: "name", label: t.sortName },
    ...(options.hasPrices
      ? [
          { value: "price_asc", label: t.sortPriceAsc },
          { value: "price_desc", label: t.sortPriceDesc },
        ]
      : []),
  ];

  return (
    <div>
      {/* Toolbar */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/10 pb-6">
        <div className="hidden flex-1 grid-cols-2 gap-4 md:grid lg:grid-cols-5">{controls}</div>
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="inline-flex h-11 items-center gap-2 rounded-xs border border-ink/15 bg-white px-4 text-sm font-semibold md:hidden"
        >
          <SlidersHorizontal className="size-4" />
          {t.showFilters}
          {activeCount > 0 && <span className="flex size-5 items-center justify-center rounded-full bg-gold text-[0.7rem] text-ink">{activeCount}</span>}
        </button>
        <div className="w-48 md:w-56">
          <Select label={t.sort} value={filters.sort === "featured" ? "" : filters.sort} onChange={(v) => setParam("sort", v)}
            anyLabel={t.sortFeatured} options={sortOptions.filter((o) => o.value !== "featured")} />
        </div>
      </div>

      <div className="flex items-center justify-between py-5 text-sm text-slate" aria-live="polite">
        <span>{fmt(t.results, { n: results.length })}</span>
        {activeCount > 0 && (
          <button type="button" onClick={reset} className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-ink underline-offset-4 hover:underline">
            <X className="size-3.5" />
            {t.reset}
          </button>
        )}
      </div>

      {results.length > 0 ? (
        <motion.ul layout className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {results.map((v, i) => (
              <motion.li
                key={v.id}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.45, delay: Math.min(i, 6) * 0.04 }}
              >
                <VehicleCard vehicle={v} locale={locale} labels={labels} whatsappNumber={whatsappNumber} priority={i < 3} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      ) : (
        <div className="flex flex-col items-center border border-dashed border-ink/15 px-6 py-20 text-center">
          <p className="text-xl font-semibold">{vehicles.length ? t.emptyTitle : t.noVehiclesTitle}</p>
          <p className="mt-3 max-w-md text-slate">{vehicles.length ? t.emptyDescription : t.noVehiclesDescription}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            {activeCount > 0 && (
              <button type="button" onClick={reset} className="inline-flex h-11 items-center justify-center rounded-xs border border-ink/20 px-6 text-sm font-semibold hover:bg-ink hover:text-white">
                {t.reset}
              </button>
            )}
            <a href={buildWhatsAppUrl(whatsappNumber, whatsappMessage)} target="_blank" rel="noopener noreferrer"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xs bg-whatsapp px-6 text-sm font-semibold text-white">
              <WhatsAppIcon className="size-4" /> WhatsApp
            </a>
          </div>
        </div>
      )}

      {/* Mobile filter sheet */}
      <AnimatePresence>
        {sheetOpen && (
          <>
            <motion.div className="fixed inset-0 z-[60] bg-ink/60 backdrop-blur-sm md:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSheetOpen(false)} />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={t.filters}
              className="fixed inset-x-0 bottom-0 z-[61] max-h-[85dvh] overflow-y-auto rounded-t-lg bg-paper p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:hidden"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 32, stiffness: 320 }}
            >
              <div className="mb-6 flex items-center justify-between">
                <p className="text-lg font-semibold">{t.filters}</p>
                <button type="button" onClick={() => setSheetOpen(false)} aria-label="Close" className="flex size-11 items-center justify-center">
                  <X className="size-5" />
                </button>
              </div>
              <div className="grid gap-5">{controls}</div>
              <div className="mt-8 grid grid-cols-2 gap-3">
                <button type="button" onClick={reset} className="h-12 rounded-xs border border-ink/20 text-sm font-semibold">{t.reset}</button>
                <button type="button" onClick={() => setSheetOpen(false)} className="h-12 rounded-xs bg-ink text-sm font-semibold text-white">
                  {t.applyFilters} ({results.length})
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function Select({ label, value, onChange, options, anyLabel }: {
  label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; anyLabel: string;
}) {
  return (
    <label className="block min-w-0">
      <span className="mb-2 block text-[0.7rem] font-semibold tracking-[0.18em] text-steel uppercase">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "h-11 w-full min-w-0 appearance-none rounded-xs border border-ink/15 bg-white bg-[length:12px] bg-[position:right_0.9rem_center] bg-no-repeat pe-9 ps-3 text-sm outline-none focus:border-ink rtl:bg-[position:left_0.9rem_center]",
          "bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 12 8%22><path d=%22M1 1l5 5 5-5%22 stroke=%22%230d0e11%22 fill=%22none%22 stroke-width=%221.5%22/></svg>')]",
        )}
      >
        <option value="">{anyLabel}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </label>
  );
}
