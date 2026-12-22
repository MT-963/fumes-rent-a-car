"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { fmt } from "@/lib/i18n/format";
import type { ContentDictionary } from "@/lib/i18n/dictionaries/content-tr";
import { setCompare, useCompare } from "./store";

/** Small bar that follows the visitor while cars are selected. */
export function CompareTray({ locale, vehicles, t }: { locale: string; vehicles: Record<string, string>; t: Pick<ContentDictionary["compare"], "tray" | "selected" | "open" | "clear"> }) {
  const chosen = useCompare().filter((s) => vehicles[s]);
  const page = `/${locale}/compare`;
  const here = usePathname();
  if (!chosen.length || here === page) return null;
  return (
    <aside aria-label={t.tray} className="fixed start-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex h-14 items-center gap-3 rounded-xs bg-night ps-5 text-sm text-white shadow-[0_8px_24px_rgba(21,23,26,0.25)] max-lg:[body:has([data-inquiry-bar])_&]:bottom-24 md:start-8 md:bottom-8">
      <span title={chosen.map((s) => vehicles[s]).join(", ")}>{fmt(t.selected, { n: chosen.length })}</span>
      <Link href={`${page}?cars=${chosen.join(",")}`} className="inline-flex h-10 items-center rounded-xs bg-gold px-4 font-semibold text-ink hover:bg-gold-soft">{t.open}</Link>
      <button type="button" onClick={() => setCompare([])} aria-label={t.clear} title={t.clear} className="flex size-11 items-center justify-center text-white/70 hover:text-white"><X className="size-4" /></button>
    </aside>
  );
}
