import Image from "next/image";
import { Star } from "lucide-react";
import type { ReviewView } from "@/lib/data/content";
import type { ContentDictionary } from "@/lib/i18n/dictionaries/content-tr";
import { localeMeta, type Locale } from "@/lib/i18n/config";
import { fmt, formatDate } from "@/lib/i18n/format";
import { cn } from "@/lib/utils";

export function ReviewCard({ review: r, locale, t }: { review: ReviewView; locale: Locale; t: ContentDictionary["reviews"] }) {
  const source = t.source[r.source as keyof typeof t.source] ?? t.source.other;
  return (
    <figure className="flex h-full flex-col border-t border-coal/12 pt-8">
      <p role="img" aria-label={fmt(t.rating, { n: r.rating })} className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => <Star key={n} aria-hidden className={cn("size-4", n <= r.rating ? "fill-gold text-gold" : "text-coal/20")} />)}
      </p>
      <blockquote lang={r.locale} dir={localeMeta[r.locale].dir} className="mt-5 line-clamp-[9] text-lg leading-relaxed whitespace-pre-line">{r.body}</blockquote>
      <figcaption className="mt-auto flex items-center gap-4 pt-7 text-sm">
        {r.photoUrl && <Image src={r.photoUrl} alt="" width={48} height={48} className="size-12 rounded-full object-cover" />}
        <span>
          <bdi className="block font-semibold">{r.author}</bdi>
          <span className="text-muted">
            <time dateTime={r.date}>{formatDate(r.date, locale)}</time> · {r.sourceUrl ? <a href={r.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-coal">{source}</a> : source}
            {r.locale !== locale && <> · {fmt(t.language, { lang: t.languages[r.locale] })}</>}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}
