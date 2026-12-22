"use client";
import { useState } from "react";
import type { CategoryView, FaqView } from "@/lib/data/content";
import type { ContentDictionary } from "@/lib/i18n/dictionaries/content-tr";
import { fmt } from "@/lib/i18n/format";
import { Accordion } from "./accordion";
import { FilterBar, searchable } from "./filter-bar";

export function FaqExplorer({ faqs, categories, locale, t, common }: { faqs: FaqView[]; categories: CategoryView[]; locale: string; t: ContentDictionary["faq"]; common: ContentDictionary["common"] }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState("");
  const used = categories.filter((c) => faqs.some((f) => f.categoryId === c.id));
  const needle = searchable(query.trim(), locale);
  const shown = faqs.filter((f) => (!active || used.find((c) => c.slug === active)?.id === f.categoryId) && (!needle || searchable(`${f.question} ${f.answer}`, locale).includes(needle)));
  const groups = [...used.map((c) => ({ ...c, items: shown.filter((f) => f.categoryId === c.id) })), { id: "", slug: "", name: "", items: shown.filter((f) => !used.some((c) => c.id === f.categoryId)) }].filter((g) => g.items.length);

  return (
    <div>
      <FilterBar query={query} onQuery={setQuery} searchLabel={t.search} clearLabel={common.clear} groups={used} active={active} onActive={setActive} allLabel={common.all} groupsLabel={t.categories} />
      <p className="sr-only" role="status">{fmt(t.results, { n: shown.length })}</p>
      {!shown.length && <p className="mt-16 text-lg text-muted">{common.noResults}</p>}
      <div className="mt-12 space-y-14">
        {groups.map((g) => (
          <section key={g.id} className="grid gap-4 lg:grid-cols-12 lg:gap-10">
            <h2 className="text-lg font-semibold lg:col-span-4 lg:pt-5">{g.name}</h2>
            <Accordion items={g.items} className="lg:col-span-8" />
          </section>
        ))}
      </div>
    </div>
  );
}
