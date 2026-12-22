import Link from "next/link";
import { ChevronRight } from "lucide-react";

export type Crumb = { name: string; path: string };

export function Breadcrumbs({ items, label }: { items: Crumb[]; label: string }) {
  return (
    <nav aria-label={label}>
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
        {items.map((it, i) => (
          <li key={it.path} className="flex min-w-0 items-center gap-2">
            {i > 0 && <ChevronRight className="flip-rtl size-3.5 shrink-0" aria-hidden />}
            {i === items.length - 1 ? <span aria-current="page" className="line-clamp-1">{it.name}</span> : <Link href={it.path} className="hover:text-coal hover:underline">{it.name}</Link>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
