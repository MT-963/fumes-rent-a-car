import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import type { DestinationCard as Destination } from "@/lib/data/content";
import type { ContentDictionary } from "@/lib/i18n/dictionaries/content-tr";
import type { Locale } from "@/lib/i18n/config";
import { fmt } from "@/lib/i18n/format";
import { cn } from "@/lib/utils";

export function driveTime(minutes: number, t: Pick<ContentDictionary["destinations"], "hours" | "minutes">) {
  const h = Math.floor(minutes / 60), m = minutes % 60;
  return [h && fmt(t.hours, { h }), m && fmt(t.minutes, { m })].filter(Boolean).join(" ");
}

export function DestinationCard({ destination: d, locale, t, as: H = "h3", priority }: { destination: Destination; locale: Locale; t: ContentDictionary["destinations"]; as?: "h2" | "h3"; priority?: boolean }) {
  const facts = [d.distanceKm !== null && fmt(t.km, { n: Math.round(d.distanceKm) }), d.durationMinutes ? driveTime(d.durationMinutes, t) : ""].filter(Boolean).join(" · ");
  return (
    <article className="group relative">
      <div className={cn("relative overflow-hidden bg-mist sm:aspect-[4/3]", d.coverUrl ? "aspect-[4/5]" : "aspect-[5/2]")}>
        {d.coverUrl ? (
          <Image src={d.coverUrl} alt={d.coverAlt} fill priority={priority} quality={80} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 85vw"
            className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-premium)] motion-safe:group-hover:scale-[1.03]" />
        ) : (
          // No licensed photo yet: a quiet panel instead of an empty box or a stock picture of another place.
          <div aria-hidden className="absolute inset-0 flex items-end border-b-2 border-gold p-6"><MapPin className="size-10 stroke-[1.25] text-coal/45" /></div>
        )}
      </div>
      <H className="mt-5 text-xl font-semibold">
        <Link href={`/${locale}${d.paths[locale]}`} className="decoration-gold decoration-2 underline-offset-4 after:absolute after:inset-0 group-hover:underline">{d.name}</Link>
      </H>
      {facts && <p className="mt-1 text-sm text-muted">{facts}</p>}
      <p className="mt-2 line-clamp-3 leading-relaxed text-muted">{d.summary}</p>
    </article>
  );
}
