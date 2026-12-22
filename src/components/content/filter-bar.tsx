"use client";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  query: string; onQuery: (q: string) => void; searchLabel: string; clearLabel: string;
  groups: { slug: string; name: string }[]; active: string; onActive: (slug: string) => void; allLabel: string; groupsLabel: string;
};

/** Search box and category buttons shared by the FAQ, blog and gallery pages. */
export function FilterBar({ query, onQuery, searchLabel, clearLabel, groups, active, onActive, allLabel, groupsLabel }: Props) {
  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
      {groups.length > 1 && (
        <div role="group" aria-label={groupsLabel} className="no-scrollbar -mx-5 flex gap-x-6 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0">
          {[{ slug: "", name: allLabel }, ...groups].map((g) => (
            <button key={g.slug} type="button" aria-pressed={active === g.slug} onClick={() => onActive(g.slug)}
              className={cn("min-h-11 shrink-0 border-b-2 text-sm font-semibold whitespace-nowrap transition-colors", active === g.slug ? "border-gold text-coal" : "border-transparent text-muted hover:text-coal")}>
              {g.name}
            </button>
          ))}
        </div>
      )}
      <label className="relative block w-full shrink-0 lg:w-72">
        <span className="sr-only">{searchLabel}</span>
        <Search className="pointer-events-none absolute start-0 top-3 size-5 stroke-[1.5] text-muted" aria-hidden />
        <input type="search" value={query} onChange={(e) => onQuery(e.target.value)} placeholder={searchLabel}
          className="h-11 w-full border-b border-coal/25 bg-transparent ps-8 pe-9 text-base outline-none placeholder:text-muted focus:border-coal [&::-webkit-search-cancel-button]:hidden" />
        {query && (
          <button type="button" onClick={() => onQuery("")} aria-label={clearLabel} className="absolute end-0 top-0 flex size-11 items-center justify-center text-muted hover:text-coal"><X className="size-4" /></button>
        )}
      </label>
    </div>
  );
}

/** Lower-cases for the language and drops Arabic vowel marks and hamza forms, so searches match how people type. */
export const searchable = (text: string, locale: string) =>
  text.toLocaleLowerCase(locale).replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه");
