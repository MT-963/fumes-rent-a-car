"use client";
import type { ReactNode } from "react";
import { Check, Minus, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";

export const inputClass =
  "h-12 w-full min-w-0 rounded-xs border border-coal/20 bg-white px-3.5 text-base text-coal outline-none transition-colors placeholder:text-muted/80 hover:border-coal/40 focus:border-coal aria-[invalid=true]:border-danger";

export function ErrorText({ id, children }: { id: string; children?: ReactNode }) {
  if (!children) return null;
  return <p id={id} role="alert" className="mt-1.5 text-[0.8rem] leading-snug text-danger">{children}</p>;
}

/** Checkbox with a full-size touch area. */
export function CheckRow({ checked, onChange, children, className }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode; className?: string }) {
  return (
    <label className={cn("inline-flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold", className)}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span aria-hidden className="flex size-5 shrink-0 items-center justify-center rounded-xs border border-coal/40 bg-white text-white transition-colors peer-checked:border-coal peer-checked:bg-coal peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-coal">
        <Check className="size-3.5 stroke-[3]" />
      </span>
      <span>{children}</span>
    </label>
  );
}

export function Stepper({ value, max, onChange, label, increase, decrease }: { value: number; max: number; onChange: (n: number) => void; label: string; increase: string; decrease: string }) {
  const button = "flex size-11 items-center justify-center rounded-xs border border-coal/20 bg-white transition-colors hover:border-coal disabled:opacity-35 disabled:hover:border-coal/20";
  return (
    <div role="group" aria-label={label} className="flex shrink-0 items-center" dir="ltr">
      <button type="button" className={button} disabled={value <= 0} onClick={() => onChange(value - 1)} aria-label={decrease.replace("{item}", label)}><Minus className="size-4" /></button>
      <output aria-live="polite" className="w-10 text-center font-semibold tabular-nums">{value}</output>
      <button type="button" className={button} disabled={value >= max} onClick={() => onChange(value + 1)} aria-label={increase.replace("{item}", label)}><Plus className="size-4" /></button>
    </div>
  );
}

export function DialogHeader({ title, close, onClose, children }: { title: string; close: string; onClose: () => void; children?: ReactNode }) {
  return (
    <div className="flex shrink-0 items-center justify-between gap-4 border-b border-coal/10 ps-5 pe-2 pt-[env(safe-area-inset-top)] md:ps-6">
      <h2 className="py-4 text-lg font-semibold">{title}</h2>
      <div className="flex items-center gap-1">
        {children}
        <button type="button" onClick={onClose} aria-label={close} className="flex size-11 items-center justify-center rounded-xs hover:bg-mist"><X className="size-5" /></button>
      </div>
    </div>
  );
}
