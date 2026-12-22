"use client";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import type { CategoryView, GalleryView } from "@/lib/data/content";
import type { ContentDictionary } from "@/lib/i18n/dictionaries/content-tr";
import { fmt } from "@/lib/i18n/format";
import { cn } from "@/lib/utils";

type Props = { items: GalleryView[]; t: ContentDictionary["gallery"]; creditLabel: string; rtl: boolean; categories?: CategoryView[]; allLabel?: string };
const SWIPE = 50;

/** Photo grid with a full-screen viewer: arrow keys, swipe and thumbnails. */
export function GalleryGrid({ items, t, creditLabel, rtl, categories = [], allLabel }: Props) {
  const [active, setActive] = useState("");
  const [index, setIndex] = useState<number | null>(null);
  const used = categories.filter((c) => items.some((i) => i.categoryId === c.id));
  const shown = active ? items.filter((i) => i.categoryId === active) : items;

  return (
    <div>
      {used.length > 1 && (
        <div role="group" aria-label={t.categories} className="no-scrollbar mb-10 flex gap-x-6 overflow-x-auto">
          {[{ id: "", name: allLabel }, ...used].map((c) => (
            <button key={c.id} type="button" aria-pressed={active === c.id} onClick={() => setActive(c.id)}
              className={cn("min-h-11 shrink-0 border-b-2 text-sm font-semibold whitespace-nowrap", active === c.id ? "border-gold text-coal" : "border-transparent text-muted hover:text-coal")}>{c.name}</button>
          ))}
        </div>
      )}
      <ul className="columns-2 gap-3 md:gap-5 lg:columns-3">
        {shown.map((it, i) => (
          <li key={it.id} className="mb-3 break-inside-avoid md:mb-5">
            <button type="button" onClick={() => setIndex(i)} aria-label={fmt(t.open, { alt: it.alt })} className="group relative block w-full overflow-hidden bg-mist">
              <Image src={it.url} alt={it.alt} width={it.width ?? 1200} height={it.height ?? 800} sizes="(min-width: 1024px) 30vw, 48vw" quality={80} className="h-auto w-full transition-transform duration-[1.2s] ease-[var(--ease-premium)] motion-safe:group-hover:scale-[1.02]" />
              {it.videoUrl && <span className="absolute inset-0 m-auto flex size-14 items-center justify-center rounded-full bg-white text-coal"><Play className="size-5 fill-current" aria-hidden /></span>}
            </button>
          </li>
        ))}
      </ul>
      {index !== null && <Viewer items={shown} index={index} onIndex={setIndex} onClose={() => setIndex(null)} t={t} creditLabel={creditLabel} rtl={rtl} />}
    </div>
  );
}

function Viewer({ items, index, onIndex, onClose, t, creditLabel, rtl }: { items: GalleryView[]; index: number; onIndex: (i: number) => void; onClose: () => void; t: Props["t"]; creditLabel: string; rtl: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const touch = useRef<number | null>(null);
  const it = items[index];
  const go = useCallback((by: number) => onIndex((index + by + items.length) % items.length), [index, items.length, onIndex]);
  useEffect(() => {
    ref.current?.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, []);
  useEffect(() => {
    ref.current?.querySelector("[aria-current=true]")?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [index]);
  const forward = rtl ? -1 : 1;
  const arrow = "absolute top-1/2 z-10 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white text-coal";

  return (
    <dialog ref={ref} onClose={onClose} aria-label={it.alt} className="on-dark m-0 h-dvh max-h-none w-screen max-w-none bg-night text-white backdrop:bg-night"
      onKeyDown={(e) => { if (e.key === "ArrowRight") go(forward); if (e.key === "ArrowLeft") go(-forward); }}>
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between p-3 md:p-5">
          <span className="ps-2 text-sm text-white/70" dir="ltr">{index + 1} / {items.length}</span>
          <button type="button" onClick={onClose} aria-label={t.close} className="flex size-12 items-center justify-center"><X className="size-6" /></button>
        </div>
        <div className="relative min-h-0 flex-1"
          onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            const dx = e.changedTouches[0].clientX - (touch.current ?? 0);
            if (Math.abs(dx) > SWIPE) go(dx < 0 ? forward : -forward);
          }}>
          <Image key={it.id} src={it.url} alt={it.alt} fill sizes="100vw" quality={90} className="object-contain motion-safe:animate-[fade-in_0.35s_ease-out]" />
          {items.length > 1 && (
            <>
              <button type="button" onClick={() => go(-1)} aria-label={t.previous} className={cn(arrow, "start-3 md:start-6")}><ChevronLeft className="flip-rtl size-5" /></button>
              <button type="button" onClick={() => go(1)} aria-label={t.next} className={cn(arrow, "end-3 md:end-6")}><ChevronRight className="flip-rtl size-5" /></button>
            </>
          )}
        </div>
        <div className="min-h-16 px-5 py-3 text-center text-sm">
          {it.caption && <p>{it.caption}</p>}
          {it.credit && <p className="text-white/70">{creditLabel}: {it.creditUrl ? <a href={it.creditUrl} target="_blank" rel="noopener noreferrer" className="underline"><bdi>{it.credit}</bdi></a> : <bdi>{it.credit}</bdi>}</p>}
          {it.videoUrl && <a href={it.videoUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-11 items-center gap-2 font-semibold underline decoration-gold decoration-2 underline-offset-4"><Play className="size-4" /> {t.video}</a>}
        </div>
        {items.length > 1 && (
          <ul className="no-scrollbar flex gap-2 overflow-x-auto px-3 pb-4 md:justify-center">
            {items.map((x, i) => (
              <li key={x.id} className="shrink-0">
                <button type="button" aria-label={x.alt} aria-current={i === index ? "true" : undefined} onClick={() => onIndex(i)} className={cn("relative block h-12 w-16 overflow-hidden", i === index ? "outline-2 outline-gold" : "opacity-60 hover:opacity-100")}>
                  <Image src={x.url} alt="" fill sizes="96px" quality={70} className="object-cover" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </dialog>
  );
}
