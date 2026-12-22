"use client";
import { Check, Scale } from "lucide-react";
import { cn } from "@/lib/utils";
import { MAX_COMPARE, setCompare, useCompare } from "./store";

export type CompareLabels = { add: string; added: string; remove: string; max: string };

export function CompareButton({ slug, name, labels, className }: { slug: string; name: string; labels: CompareLabels; className?: string }) {
  const chosen = useCompare();
  const on = chosen.includes(slug);
  const full = !on && chosen.length >= MAX_COMPARE;
  return (
    <button type="button" data-compare={slug} aria-pressed={on} disabled={full} title={full ? labels.max : undefined} aria-label={`${on ? labels.remove : labels.add}: ${name}`}
      onClick={() => setCompare(on ? chosen.filter((s) => s !== slug) : [...chosen, slug])}
      className={cn("inline-flex min-h-11 items-center gap-2 text-sm font-semibold transition-colors disabled:opacity-40", on ? "text-coal" : "text-muted hover:text-coal", className)}>
      <span className={cn("flex size-5 items-center justify-center rounded-xs border", on ? "border-gold bg-gold text-ink" : "border-coal/30")}>{on ? <Check className="size-3.5" aria-hidden /> : <Scale className="size-3" aria-hidden />}</span>
      {on ? labels.added : labels.add}
    </button>
  );
}
