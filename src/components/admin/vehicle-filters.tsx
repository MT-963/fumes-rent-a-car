"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Search } from "lucide-react";
import { Input, Select } from "./ui";
import { useAdmin } from "./admin-context";

export function VehicleFilters({ q, status, featured }: { q: string; status: string; featured: boolean }) {
  const { t } = useAdmin();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [text, setText] = useState(q);

  const push = (next: { q?: string; status?: string; featured?: boolean }) => {
    const p = new URLSearchParams();
    const nq = next.q ?? text;
    const ns = next.status ?? status;
    const nf = next.featured ?? featured;
    if (nq) p.set("q", nq);
    if (ns) p.set("status", ns);
    if (nf) p.set("featured", "1");
    const s = p.toString();
    start(() => router.replace(s ? `/admin/vehicles?${s}` : "/admin/vehicles"));
  };

  useEffect(() => {
    if (text === q) return;
    const id = setTimeout(() => push({ q: text }), 350);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  return (
    <div className={`flex flex-col gap-3 sm:flex-row sm:items-center ${pending ? "opacity-70" : ""}`}>
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-steel" />
        <Input
          type="search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t.vehicles.searchPlaceholder}
          aria-label={t.common.search}
          className="ps-9"
        />
      </div>
      <Select value={status} onChange={(e) => push({ status: e.target.value })} aria-label={t.vehicles.status} className="sm:w-44">
        <option value="">{t.common.all}</option>
        <option value="active">{t.common.active}</option>
        <option value="hidden">{t.common.hidden}</option>
      </Select>
      <label className="flex h-11 items-center gap-2 rounded-xs border border-ivory/15 bg-graphite px-3 text-sm">
        <input type="checkbox" checked={featured} onChange={(e) => push({ featured: e.target.checked })} className="size-4 accent-ink" />
        {t.vehicles.featuredOnly}
      </label>
    </div>
  );
}
