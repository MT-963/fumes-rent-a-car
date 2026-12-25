"use client";
import { TIMES } from "@/lib/inquiry/dates";
import { cn } from "@/lib/utils";

/** The device's own list: a wheel on phones, a keyboard-friendly menu on computers. Always 24 hours. */
export function TimeSelect({ value, after, onChange, label, className, ...rest }: {
  value: string | null; /** Only times later than this one. */ after?: string | null; onChange: (v: string) => void; label: string; className?: string;
  "aria-invalid"?: boolean; "aria-describedby"?: string;
}) {
  const times = after ? TIMES.filter((x) => x > after) : TIMES;
  return (
    <select {...rest} aria-label={label} value={value && times.includes(value) ? value : ""} onChange={(e) => onChange(e.target.value)}
      className={cn("cursor-pointer appearance-none bg-transparent text-base font-semibold tabular-nums outline-none", !value && "text-muted", className)}>
      <option value="" disabled>--:--</option>
      {times.map((x) => <option key={x} value={x}>{x}</option>)}
    </select>
  );
}
