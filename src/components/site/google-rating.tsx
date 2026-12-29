import { Star } from "lucide-react";
import type { SiteSettings } from "@/content/types";
import type { ContentDictionary } from "@/lib/i18n/dictionaries/content-tr";
import type { Locale } from "@/lib/i18n/config";
import { fmt, formatDate } from "@/lib/i18n/format";
import { cn } from "@/lib/utils";

type Props = { value: SiteSettings["reviews"]; locale: Locale; t: ContentDictionary["reviews"]; showDate?: boolean; className?: string };

/** The rating on Google as one line: stars, the score and the number of reviews, linked to the listing. */
export function GoogleRating({ value: { enabled, rating, count, asOf, url }, locale, t, showDate, className }: Props) {
  if (!enabled) return null;
  const number = (n: number, digits = 0) => new Intl.NumberFormat(locale, { numberingSystem: "latn", minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);
  const form = new Intl.PluralRules(locale).select(count);
  const score = number(rating, 1);
  const line = (
    <>
      <span role="img" aria-label={fmt(t.rating, { n: score })} className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((n) => <Star key={n} aria-hidden className={cn("size-4", n <= Math.round(rating) ? "fill-gold text-gold" : "text-current opacity-30")} />)}
      </span>
      <strong aria-hidden className="font-semibold">{score}</strong>
      <span className={url ? "underline decoration-current/35 underline-offset-4 group-hover:decoration-current" : undefined}>{number(count)} {t.google[form === "few" || form === "many" ? form : "other"]}</span>
      {showDate && asOf && <time dateTime={asOf} className="text-xs font-normal opacity-75">{fmt(t.asOf, { date: formatDate(asOf, locale) })}</time>}
    </>
  );
  const classes = cn("inline-flex min-h-8 flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium", className);
  return url ? <a href={url} target="_blank" rel="noopener noreferrer" className={cn("group", classes)}>{line}</a> : <p className={classes}>{line}</p>;
}
