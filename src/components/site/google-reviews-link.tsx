import { ArrowUpRight } from "lucide-react";
import type { SiteSettings } from "@/content/types";
import type { ContentDictionary } from "@/lib/i18n/dictionaries/content-tr";
import { cn } from "@/lib/utils";

type Props = { value: SiteSettings["reviews"]; t: ContentDictionary["reviews"]; className?: string };

/** A plain link to the reviews on Google. It never shows a score, stars, a count or review texts (see docs/CONTENT.md). */
export function GoogleReviewsLink({ value: { enabled, url }, t, className }: Props) {
  if (!enabled || !url) return null;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer"
      className={cn("inline-flex min-h-8 items-center gap-1.5 text-sm font-medium underline decoration-current/35 underline-offset-4 hover:decoration-current", className)}>
      {t.googleLink}
      <ArrowUpRight aria-hidden className="size-4 rtl:-scale-x-100" />
    </a>
  );
}
