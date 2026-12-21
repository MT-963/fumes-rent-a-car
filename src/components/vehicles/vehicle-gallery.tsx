"use client";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, type PanInfo } from "motion/react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import type { VehicleImageView } from "@/lib/data/types";
import { fmt } from "@/lib/i18n/format";
import { cn } from "@/lib/utils";
import { VehicleImagePlaceholder } from "./vehicle-image-placeholder";

type Labels = {
  noImage: string;
  openFullscreen: string;
  closeViewer: string;
  next: string;
  previous: string;
  imageCounter: string;
  imageAlt: string;
};

type Props = { images: VehicleImageView[]; vehicleName: string; labels: Labels; rtl: boolean };

const SWIPE_THRESHOLD = 60;

export function VehicleGallery({ images, vehicleName, labels, rtl }: Props) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);
  const count = images.length;

  const go = useCallback(
    (delta: number) => {
      if (count < 2) return;
      setDirection(delta);
      setIndex((i) => (i + delta + count) % count);
    },
    [count],
  );

  const onDragEnd = (_: unknown, info: PanInfo) => {
    // In RTL, swiping right moves forward (reading direction).
    const dx = rtl ? -info.offset.x : info.offset.x;
    if (dx < -SWIPE_THRESHOLD) go(1);
    else if (dx > SWIPE_THRESHOLD) go(-1);
  };

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFullscreen(false);
      if (e.key === "ArrowRight") go(rtl ? -1 : 1);
      if (e.key === "ArrowLeft") go(rtl ? 1 : -1);
    };
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [fullscreen, go, rtl]);

  if (!count) {
    return (
      <div className="aspect-[16/10] overflow-hidden">
        <VehicleImagePlaceholder label={labels.noImage} />
      </div>
    );
  }

  const current = images[index];
  const alt = (n: number) => fmt(labels.imageAlt, { vehicle: vehicleName, n });
  const slide = {
    enter: (d: number) => ({ opacity: 0, x: (rtl ? -d : d) * 40 }),
    center: { opacity: 1, x: 0 },
    exit: (d: number) => ({ opacity: 0, x: (rtl ? d : -d) * 40 }),
  };

  const renderArrows = (big?: boolean) =>
    count > 1 ? (
      <>
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label={labels.previous}
          className={cn(
            "absolute start-3 top-1/2 z-10 flex -translate-y-1/2 items-center justify-center rounded-full bg-ink/55 text-white backdrop-blur transition hover:bg-ink",
            big ? "size-12 md:start-6" : "size-11",
          )}
        >
          <ChevronLeft className="flip-rtl size-5" />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label={labels.next}
          className={cn(
            "absolute end-3 top-1/2 z-10 flex -translate-y-1/2 items-center justify-center rounded-full bg-ink/55 text-white backdrop-blur transition hover:bg-ink",
            big ? "size-12 md:end-6" : "size-11",
          )}
        >
          <ChevronRight className="flip-rtl size-5" />
        </button>
      </>
    ) : null;

  return (
    <div>
      <div className="group relative aspect-[16/10] overflow-hidden bg-charcoal">
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={current.id}
            custom={direction}
            variants={slide}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            drag={count > 1 ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={onDragEnd}
            className="absolute inset-0 cursor-grab active:cursor-grabbing"
          >
            <Image
              src={current.url}
              alt={alt(index + 1)}
              fill
              priority={index === 0}
              sizes="(min-width: 1024px) 60vw, 100vw"
              quality={90}
              draggable={false}
              className="object-cover select-none"
            />
          </motion.div>
        </AnimatePresence>
        {renderArrows()}
        <button
          type="button"
          onClick={() => setFullscreen(true)}
          aria-label={labels.openFullscreen}
          className="absolute end-3 bottom-3 z-10 flex size-11 items-center justify-center rounded-full bg-ink/55 text-white backdrop-blur transition hover:bg-ink"
        >
          <Expand className="size-4" />
        </button>
        {count > 1 && (
          <span className="absolute start-3 bottom-3 z-10 rounded-full bg-ink/55 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur" dir="ltr">
            {fmt(labels.imageCounter, { n: index + 1, total: count })}
          </span>
        )}
      </div>

      {count > 1 && (
        <ul className="no-scrollbar mt-3 flex gap-3 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <li key={img.id} className="shrink-0">
              <button
                type="button"
                onClick={() => {
                  setDirection(i > index ? 1 : -1);
                  setIndex(i);
                }}
                aria-label={alt(i + 1)}
                aria-current={i === index ? "true" : undefined}
                className={cn(
                  "relative block h-16 w-24 overflow-hidden bg-charcoal transition md:h-20 md:w-32",
                  i === index ? "ring-2 ring-gold ring-offset-2 ring-offset-paper" : "opacity-60 hover:opacity-100",
                )}
              >
                <Image src={img.url} alt="" fill sizes="128px" quality={70} className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <AnimatePresence>
        {fullscreen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={vehicleName}
            className="fixed inset-0 z-[70] flex flex-col bg-ink/97"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="flex items-center justify-between p-4 text-white md:p-6">
              <span className="text-sm text-white/70" dir="ltr">
                {fmt(labels.imageCounter, { n: index + 1, total: count })}
              </span>
              <button
                type="button"
                onClick={() => setFullscreen(false)}
                aria-label={labels.closeViewer}
                autoFocus
                className="flex size-12 items-center justify-center rounded-full border border-white/20 hover:border-white"
              >
                <X className="size-5" />
              </button>
            </div>
            <div className="relative flex-1">
              <AnimatePresence initial={false} custom={direction} mode="popLayout">
                <motion.div
                  key={current.id}
                  custom={direction}
                  variants={slide}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.45 }}
                  drag={count > 1 ? "x" : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.2}
                  onDragEnd={onDragEnd}
                  className="absolute inset-0"
                >
                  <Image src={current.url} alt={alt(index + 1)} fill sizes="100vw" quality={90} draggable={false} className="object-contain select-none" />
                </motion.div>
              </AnimatePresence>
              {renderArrows(true)}
            </div>
            <div className="h-6 md:h-10" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
