import type { ReactNode } from "react";
import type { VehicleView } from "@/lib/data/types";
import type { Dictionary } from "@/lib/i18n/dictionaries/tr";
import type { Locale } from "@/lib/i18n/config";
import { VehicleCard } from "@/components/vehicles/vehicle-card";
import { vehicleLabels } from "@/components/vehicles/labels";
import type { SourceView } from "@/lib/data/content";
import { formatDate, fmt } from "@/lib/i18n/format";

/** The vehicles an editor chose; otherwise those of the recommended categories; otherwise the featured ones. */
export function pickVehicles(all: VehicleView[], ids: string[], categories: string[] = [], limit = 3): VehicleView[] {
  const chosen = ids.flatMap((id) => all.find((v) => v.id === id) ?? []);
  if (chosen.length) return chosen.slice(0, limit);
  const suitable = all.filter((v) => v.category && categories.includes(v.category));
  if (suitable.length) return suitable.slice(0, limit);
  return [...all].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured)).slice(0, limit);
}

export function RelatedSection({ title, note, tone = "white", children }: { title: string; note?: string; tone?: "white" | "soft"; children: ReactNode }) {
  return (
    <section className={tone === "soft" ? "bg-soft py-16 md:py-20" : "bg-white py-16 md:py-20"}>
      <div className="container-x">
        <h2 className="font-display text-2xl md:text-3xl">{title}</h2>
        {note && <p className="mt-3 max-w-2xl leading-relaxed text-muted">{note}</p>}
        <div className="mt-10">{children}</div>
      </div>
    </section>
  );
}

export function RelatedVehicles({ vehicles, locale, dict, categories, whatsappNumber, title, note }: { vehicles: VehicleView[]; locale: Locale; dict: Dictionary; categories: Record<string, string>; whatsappNumber: string; title: string; note?: string }) {
  if (!vehicles.length) return null;
  const labels = vehicleLabels(dict, categories);
  return (
    <RelatedSection title={title} note={note} tone="soft">
      <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {vehicles.map((v) => <li key={v.id}><VehicleCard vehicle={v} locale={locale} labels={labels} whatsappNumber={whatsappNumber} /></li>)}
      </ul>
    </RelatedSection>
  );
}

export function SourceList({ sources, verifiedOn, locale, dict }: { sources: SourceView[]; verifiedOn: string | null; locale: Locale; dict: Dictionary }) {
  const t = dict.content.blog;
  if (!sources.length && !verifiedOn) return null;
  return (
    <section className="mt-14 border-t border-coal/12 pt-6 text-sm leading-relaxed text-muted">
      {sources.length > 0 && (
        <>
          <h2 className="font-semibold text-coal">{t.sources}</h2>
          <ul className="mt-3 space-y-1.5">
            {sources.map((s) => (
              <li key={s.id}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline decoration-coal/25 underline-offset-4 hover:text-coal hover:decoration-coal"><bdi>{s.title}</bdi></a>
                {s.publisher && <>{" · "}<bdi>{s.publisher}</bdi></>}
              </li>
            ))}
          </ul>
        </>
      )}
      {verifiedOn && <p className="mt-4">{fmt(t.verified, { date: formatDate(verifiedOn, locale) })}</p>}
    </section>
  );
}
