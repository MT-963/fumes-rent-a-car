"use client";
import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import { cn } from "@/lib/utils";

type Props = {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
  /** On larger screens the dialog opens next to this element; without it, in the middle. */
  anchor?: RefObject<HTMLElement | null>;
  className?: string;
};

const GAP = 8;
const EDGE = 12;

/**
 * A native modal dialog: the browser keeps the focus inside, closes it with
 * Escape (and the back gesture on Android) and returns the focus afterwards.
 * Phones get the full screen.
 */
export function Dialog({ open, onClose, label, children, anchor, className }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!open) {
      if (el.open) el.close();
      return;
    }
    if (!el.open) {
      el.showModal();
      // Not on touch screens, where the keyboard would cover the list at once.
      if (window.matchMedia("(pointer: fine)").matches) el.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    }
    const place = () => {
      const target = anchor?.current;
      if (!target || !window.matchMedia("(min-width: 768px)").matches) {
        el.style.removeProperty("left");
        el.style.removeProperty("top");
        el.style.removeProperty("margin");
        return;
      }
      const a = target.getBoundingClientRect();
      const { offsetWidth: w, offsetHeight: h } = el;
      const rtl = getComputedStyle(el).direction === "rtl";
      const left = Math.max(EDGE, Math.min(rtl ? a.right - w : a.left, document.documentElement.clientWidth - w - EDGE));
      const below = a.bottom + GAP;
      const top = below + h + EDGE <= window.innerHeight ? below : a.top - GAP - h >= EDGE ? a.top - GAP - h : Math.max(EDGE, window.innerHeight - h - EDGE);
      Object.assign(el.style, { margin: "0", left: `${left}px`, top: `${top}px` });
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(el);
    window.addEventListener("resize", place);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
    };
  }, [open, anchor]);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      data-inquiry-dialog
      onClose={(e) => e.target === e.currentTarget && onClose()}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className={cn(
        "inquiry-dialog fixed m-0 h-dvh max-h-none w-full max-w-none flex-col overflow-clip bg-white p-0 text-coal open:flex",
        "md:h-fit md:max-h-[calc(100dvh-1.5rem)] md:rounded-sm md:shadow-[0_24px_64px_-16px_rgba(21,23,26,0.35)]",
        anchor ? "inquiry-dialog-anchored" : "md:m-auto",
        className,
      )}
    >
      {open && children}
    </dialog>
  );
}
