"use client";
import { useRef, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** Horizontal row that scrolls by touch, keyboard or the two buttons. */
export function Carousel({ children, label, previous, next, itemClass }: { children: ReactNode[]; label: string; previous: string; next: string; itemClass: string }) {
  const ref = useRef<HTMLUListElement>(null);
  const move = (by: number) => {
    const el = ref.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === "rtl" ? -1 : 1;
    el.scrollBy({ left: by * rtl * el.clientWidth * 0.8, behavior: "smooth" });
  };
  const button = "flex size-11 items-center justify-center rounded-xs border border-coal/20 bg-white transition-colors hover:border-coal hover:bg-coal hover:text-white";
  return (
    <div>
      <ul ref={ref} tabIndex={0} aria-label={label} className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto px-5 pb-2 md:mx-0 md:scroll-px-0 md:gap-8 md:px-0">
        {children.map((c, i) => <li key={i} className={cn("shrink-0 snap-start", itemClass)}>{c}</li>)}
      </ul>
      <div className="mt-8 flex gap-2">
        <button type="button" className={button} aria-label={previous} onClick={() => move(-1)}><ChevronLeft className="flip-rtl size-5" /></button>
        <button type="button" className={button} aria-label={next} onClick={() => move(1)}><ChevronRight className="flip-rtl size-5" /></button>
      </div>
    </div>
  );
}
