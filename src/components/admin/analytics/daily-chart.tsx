"use client";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { useAdmin } from "../admin-context";

export type Day = { day: string; label: string; views: number; visitors: number; whatsapp: number };
type Metric = "views" | "visitors" | "whatsapp";

/** One measure at a time, so one scale. Every value is also in the table below. */
export function DailyChart({ days }: { days: Day[] }) {
  const { t } = useAdmin();
  const a = t.cms.analytics;
  const [metric, setMetric] = useState<Metric>("views");
  const [active, setActive] = useState<number | null>(null);
  const metrics: Metric[] = ["views", "visitors", "whatsapp"];
  const max = Math.max(1, ...days.map((d) => d[metric]));
  const top = max <= 4 ? 4 : Math.ceil(max / 4 / 10 ** Math.floor(Math.log10(max / 4))) * 4 * 10 ** Math.floor(Math.log10(max / 4));
  const ticks = [top, top / 2, 0];
  const every = Math.ceil(days.length / 7);
  const shown = active === null ? null : days[active];
  return (
    <div>
      <div role="group" aria-label={a.daily} className="flex flex-wrap gap-1">
        {metrics.map((m) => (
          <button key={m} type="button" aria-pressed={metric === m} onClick={() => setMetric(m)} className={cn("min-h-10 rounded-xs px-3 text-sm font-semibold", metric === m ? "bg-coal/12 text-coal" : "text-muted hover:text-coal")}>{a[m]}</button>
        ))}
      </div>
      <p className="mt-4 h-6 text-sm text-muted" aria-live="polite">{shown && <><span className="font-semibold text-coal">{shown[metric]}</span> · {shown.label}</>}</p>
      <div className="relative mt-2 h-56 ps-10" onMouseLeave={() => setActive(null)}>
        {ticks.map((n) => (
          <div key={n} aria-hidden className="absolute inset-x-0 border-t border-coal/8" style={{ bottom: `${(n / top) * 100}%` }}>
            <span className="absolute start-0 -top-2 bg-white pe-2 text-xs leading-4 text-muted">{n}</span>
          </div>
        ))}
        <div className="relative flex h-full items-end">
          {days.map((d, i) => (
            <button key={d.day} type="button" aria-label={`${d.label}: ${d[metric]}`} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => setActive(i)} className="group flex h-full min-w-0 flex-1 items-end justify-center px-px">
              <span className={cn("block w-full max-w-8 rounded-t-sm bg-gold transition-opacity", active !== null && active !== i && "opacity-45")} style={{ height: `${(d[metric] / top) * 100}%` }} />
            </button>
          ))}
        </div>
      </div>
      <div aria-hidden className="mt-2 flex ps-10 text-xs text-muted">
        {days.map((d, i) => <span key={d.day} className="min-w-0 flex-1 text-center whitespace-nowrap">{i % every === 0 && <span className="relative inline-block w-0"><span className="absolute start-0 -translate-x-1/2 rtl:translate-x-1/2">{d.label.replace(/[\s/.\u200f]+\d{4}.*$/, "")}</span>&nbsp;</span>}</span>)}
      </div>
      <details className="mt-8 text-sm">
        <summary className="cursor-pointer text-muted hover:text-coal">{a.table}</summary>
        <div className="mt-3 max-h-80 overflow-auto">
          <table className="w-full">
            <thead><tr className="text-muted">{[a.day, a.views, a.visitors, a.whatsapp].map((h) => <th key={h} scope="col" className="border-b border-coal/10 py-2 pe-3 text-start font-medium">{h}</th>)}</tr></thead>
            <tbody>{days.map((d) => <tr key={d.day}><th scope="row" className="border-b border-coal/5 py-2 text-start font-normal">{d.label}</th><td className="border-b border-coal/5">{d.views}</td><td className="border-b border-coal/5">{d.visitors}</td><td className="border-b border-coal/5">{d.whatsapp}</td></tr>)}</tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
