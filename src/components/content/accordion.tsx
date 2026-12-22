"use client";
import { useId, useState } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

type Item = { id: string; question: string; answer: string };

/** Questions that open in place. The answers are always in the HTML, for search engines and for find-in-page. */
export function Accordion({ items, className, headingLevel = 3 }: { items: Item[]; className?: string; headingLevel?: 2 | 3 }) {
  const uid = useId();
  const [open, setOpen] = useState<string | null>(null);
  const H = `h${headingLevel}` as const;
  return (
    <ul className={cn("divide-y divide-coal/12 border-y border-coal/12", className)}>
      {items.map((it) => {
        const isOpen = open === it.id;
        const panel = `${uid}-${it.id}`;
        return (
          <li key={it.id}>
            <H>
              <button type="button" id={`${panel}-q`} aria-expanded={isOpen} aria-controls={panel} onClick={() => setOpen(isOpen ? null : it.id)}
                className="flex min-h-16 w-full items-center justify-between gap-6 py-5 text-start text-base font-semibold md:text-lg">
                {it.question}
                <Plus className={cn("size-5 shrink-0 stroke-[1.5] text-muted transition-transform duration-300", isOpen && "rotate-45 text-coal")} aria-hidden />
              </button>
            </H>
            <div id={panel} role="region" aria-labelledby={`${panel}-q`}
              className={cn("grid transition-[grid-template-rows,visibility] duration-400 ease-[var(--ease-premium)] motion-reduce:transition-none", isOpen ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]")}>
              <div className="overflow-hidden">
                <p className="max-w-3xl pb-6 leading-relaxed whitespace-pre-line text-muted">{it.answer}</p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
