import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold md:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1.5 text-sm text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ title, description, children, className, id }: { title?: string; description?: string; children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={cn("scroll-mt-24 rounded-sm border border-coal/10 bg-white shadow-[0_1px_2px_rgba(21,23,26,0.04)]", className)}>
      {title && (
        <header className="border-b border-coal/8 px-5 py-4 md:px-6">
          <h2 className="font-semibold">{title}</h2>
          {description && <p className="mt-1 text-sm text-muted">{description}</p>}
        </header>
      )}
      <div className="p-5 md:p-6">{children}</div>
    </section>
  );
}

export function Field({ label, htmlFor, hint, error, optional, children, className }: {
  label: string; htmlFor?: string; hint?: string; error?: string; optional?: string; children: ReactNode; className?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <label htmlFor={htmlFor} className="mb-1.5 flex items-baseline gap-2 text-sm font-medium text-coal">
        {label}
        {optional && <span className="text-xs font-normal text-muted">({optional})</span>}
      </label>
      {children}
      {error ? (
        <p className="mt-1.5 text-xs font-medium text-danger" role="alert">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

const control =
  "w-full rounded-xs border border-coal/20 bg-white px-3 text-sm text-coal outline-none transition-colors placeholder:text-muted/70 focus:border-gold focus:ring-2 focus:ring-gold/30 aria-[invalid=true]:border-danger disabled:bg-mist";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(control, "h-11", className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(control, "min-h-28 py-2.5 leading-relaxed", className)} {...props} />;
}

export function Select({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <select className={cn(control, "h-11 pe-8", className)} {...props}>
      {children}
    </select>
  );
}

export function Toggle({ checked, onChange, label, hint, id }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string; id: string }) {
  return (
    <div className="flex items-start justify-between gap-6">
      <div>
        <label htmlFor={id} className="text-sm font-medium">{label}</label>
        {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors",
          checked ? "bg-gold" : "bg-coal/25",
        )}
      >
        <span
          className={cn(
            "inline-block size-5 rounded-full bg-white shadow transition-transform",
            checked ? "translate-x-6 rtl:-translate-x-6" : "translate-x-1 rtl:-translate-x-1",
          )}
        />
      </button>
    </div>
  );
}

export function Badge({ tone = "neutral", children }: { tone?: "neutral" | "success" | "gold" | "muted"; children: ReactNode }) {
  const tones = {
    neutral: "bg-coal/8 text-coal",
    success: "bg-success/12 text-success",
    gold: "bg-gold/25 text-coal",
    muted: "bg-coal/5 text-muted",
  };
  return <span className={cn("inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap", tones[tone])}>{children}</span>;
}

/** Shown when a feature needs a SQL migration that has not been run yet. */
export function MigrationNotice({ text, file = "supabase/update-2026-12-22.sql" }: { text: string; file?: string }) {
  return (
    <div role="status" className="border border-gold/50 bg-white p-5 text-sm leading-relaxed">
      <p>{text}</p>
      <code dir="ltr" className="mt-2 block text-start break-all text-muted">{file}</code>
    </div>
  );
}

/** SQL file that adds the FAQ, blog, destinations, offers, reviews, gallery and statistics. */
export const EXPANSION_SQL = "supabase/update-2026-12-22-expansion.sql";
