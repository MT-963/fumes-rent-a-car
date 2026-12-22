"use client";
import { useEffect, useRef, useState } from "react";
import type { CategoryView } from "@/lib/data/content";
import type { ContentDictionary } from "@/lib/i18n/dictionaries/content-tr";
import type { Locale } from "@/lib/i18n/config";
import { fmt } from "@/lib/i18n/format";
import { buttonClasses } from "@/components/ui/button";
import { FilterBar, searchable } from "./filter-bar";
import { PostCard, type PostSummary } from "./post-card";

const PAGE_SIZE = 9;

export function BlogExplorer({ posts, categories, locale, t, common }: { posts: PostSummary[]; categories: CategoryView[]; locale: Locale; t: ContentDictionary["blog"]; common: ContentDictionary["common"] }) {
  const [f, setF] = useState({ q: "", category: "", tag: "", page: 1 });
  const top = useRef<HTMLDivElement>(null);
  // A shared address such as ?category=itineraries opens with that filter.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if ([...p.keys()].length) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the page is static, so the address is only known in the browser
      setF({ q: p.get("q") ?? "", category: p.get("category") ?? "", tag: p.get("tag") ?? "", page: Math.max(1, Number(p.get("page")) || 1) });
    }
  }, []);
  const update = (patch: Partial<typeof f>) => {
    const next = { ...f, page: 1, ...patch };
    setF(next);
    const p = new URLSearchParams(Object.entries(next).filter(([k, v]) => (k === "page" ? v !== 1 : v)).map(([k, v]) => [k, String(v)]));
    window.history.replaceState(null, "", `${window.location.pathname}${p.size ? `?${p}` : ""}`);
  };

  const used = categories.filter((c) => posts.some((p) => p.category?.id === c.id));
  const tag = posts.flatMap((p) => p.tags).find((x) => x.slug === f.tag);
  const needle = searchable(f.q.trim(), locale);
  const filtered = Boolean(needle || f.category || f.tag);
  const lead = filtered ? undefined : (posts.find((p) => p.featured) ?? posts[0]);
  const list = posts.filter((p) =>
    p !== lead && (!f.category || p.category?.slug === f.category) && (!f.tag || p.tags.some((x) => x.slug === f.tag)) &&
    (!needle || searchable([p.title, p.excerpt, p.category?.name, ...p.tags.map((x) => x.name)].join(" "), locale).includes(needle)));
  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const page = Math.min(f.page, pages);
  const go = (n: number) => {
    update({ page: n });
    top.current?.scrollIntoView();
  };

  return (
    <div>
      {lead && page === 1 && <div className="mb-16 md:mb-20"><PostCard post={lead} locale={locale} t={t} large priority as="h2" /></div>}
      <div ref={top} className="scroll-mt-28">
        <FilterBar query={f.q} onQuery={(q) => update({ q })} searchLabel={t.search} clearLabel={common.clear} groups={used} active={f.category} onActive={(category) => update({ category })} allLabel={common.all} groupsLabel={t.categories} />
      </div>
      {tag && (
        <button type="button" onClick={() => update({ tag: "" })} className="mt-4 min-h-11 text-sm font-semibold underline decoration-gold decoration-2 underline-offset-4">{tag.name} · {common.clear}</button>
      )}
      <p className="sr-only" role="status">{fmt(t.results, { n: list.length + (lead ? 1 : 0) })}</p>
      {!list.length && filtered && <p className="mt-16 text-lg text-muted">{common.noResults}</p>}
      <ul className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((p) => <li key={p.id}><PostCard post={p} locale={locale} t={t} as="h2" /></li>)}
      </ul>
      {pages > 1 && (
        <nav aria-label={fmt(common.page, { n: page, total: pages })} className="mt-16 flex items-center justify-center gap-6">
          <button type="button" disabled={page === 1} onClick={() => go(page - 1)} className={buttonClasses("line", "md")}>{common.previous}</button>
          <span className="text-sm text-muted">{fmt(common.page, { n: page, total: pages })}</span>
          <button type="button" disabled={page === pages} onClick={() => go(page + 1)} className={buttonClasses("line", "md")}>{common.next}</button>
        </nav>
      )}
    </div>
  );
}
