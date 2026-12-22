"use client";
import { useMemo, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { RotateCcw } from "lucide-react";
import { savePageContent } from "@/app/admin/_actions/content";
import type { PageKey } from "@/content/types";
import { locales, type Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, Field, Input, Textarea, Toggle } from "./ui";
import { actionErrorMessage, fmt, useAdmin } from "./admin-context";

type Json = string | boolean | number | null | Json[] | { [k: string]: Json };
type Content = Record<PageKey, Record<Locale, Json>>;

const LONG_KEYS = new Set(["description", "body", "intro"]);

export function ContentEditor({ content, defaults }: { content: Content; defaults: Content }) {
  const { t } = useAdmin();
  const router = useRouter();
  const params = useSearchParams();
  const pages = Object.keys(t.content.pages) as PageKey[];
  const initialPage = (pages as string[]).includes(params.get("page") ?? "") ? (params.get("page") as PageKey) : "home";
  const [page, setPage] = useState<PageKey>(initialPage);
  const [locale, setLocale] = useState<Locale>("tr");
  const [drafts, setDrafts] = useState<Content>(content);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [pending, start] = useTransition();

  const value = drafts[page][locale];
  const dirty = useMemo(() => JSON.stringify(value) !== JSON.stringify(content[page][locale]), [value, content, page, locale]);


  const update = (next: Json) => setDrafts((d) => ({ ...d, [page]: { ...d[page], [locale]: next } }));

  const save = () =>
    start(async () => {
      const res = await savePageContent(page, locale, value);
      if (res.ok) {
        setErrors({});
        toast.success(t.content.saved);
        router.refresh();
      } else {
        setErrors(res.fieldErrors ?? {});
        toast.error(actionErrorMessage(t, res.error));
      }
    });

  const label = (key: string) => (t.content.fields as Record<string, string>)[key] ?? key;

  const render = (v: Json, path: (string | number)[], onChange: (n: Json) => void): React.ReactNode => {
    const key = String(path[path.length - 1] ?? "");
    const id = path.join("-");
    const err = errors[path.join(".")]?.length ? t.common.validation : undefined;
    if (typeof v === "string") {
      const long = LONG_KEYS.has(key) || v.length > 90;
      return (
        <Field key={id} label={label(key)} htmlFor={id} error={err} hint={key === "body" && (page === "privacy" || page === "terms") ? t.content.legalHint : undefined}>
          {long ? (
            <Textarea id={id} value={v} rows={key === "body" ? (page === "privacy" || page === "terms" ? 18 : 6) : 3} onChange={(e) => onChange(e.target.value)} aria-invalid={!!err} />
          ) : (
            <Input id={id} value={v} onChange={(e) => onChange(e.target.value)} aria-invalid={!!err} />
          )}
        </Field>
      );
    }
    if (typeof v === "boolean") {
      return <Toggle key={id} id={id} checked={v} onChange={onChange} label={label(key)} />;
    }
    if (Array.isArray(v)) {
      return (
        <fieldset key={id} className="space-y-4">
          <legend className="mb-3 text-sm font-semibold">{label(key)}</legend>
          <div className="grid gap-4 md:grid-cols-2">
            {v.map((item, i) => (
              <div key={i} className="space-y-4 rounded-xs border border-ivory/10 bg-ink/40 p-4">
                <p className="text-xs font-semibold text-steel">{fmt(t.content.fields.item, { n: i + 1 })}</p>
                {render(item, [...path, i], (n) => onChange(v.map((x, j) => (j === i ? n : x))))}
              </div>
            ))}
          </div>
        </fieldset>
      );
    }
    if (v && typeof v === "object") {
      const entries = Object.entries(v);
      const isSection = path.length === 1 && page === "home";
      const body = (
        <div className="space-y-5">
          {entries.map(([k, child]) => render(child, [...path, k], (n) => onChange({ ...v, [k]: n })))}
        </div>
      );
      return isSection ? (
        <Card key={id} title={label(key)}>{body}</Card>
      ) : (
        <div key={id}>{body}</div>
      );
    }
    return null;
  };

  const root = value as { [k: string]: Json };
  const topLevel =
    page === "home"
      ? // "about" is no longer shown on the homepage; its saved text is kept.
        Object.entries(root).filter(([k]) => k !== "about").map(([k, child]) => render(child, [k], (n) => update({ ...root, [k]: n })))
      : <Card>{render(root, [], update)}</Card>;

  return (
    <div className="pb-24">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4 lg:mx-0 lg:px-0">
          {pages.map((p) => (
            <button key={p} type="button" onClick={() => { setPage(p); setErrors({}); }} aria-pressed={page === p}
              className={cn("h-10 shrink-0 rounded-xs px-4 text-sm font-medium whitespace-nowrap",
                page === p ? "bg-ivory text-ink" : "bg-graphite text-steel hover:text-ivory")}>
              {t.content.pages[p]}
            </button>
          ))}
        </div>
        <div role="tablist" className="flex gap-1 rounded-xs bg-graphite p-1">
          {locales.map((l) => (
            <button key={l} type="button" role="tab" aria-selected={locale === l} onClick={() => { setLocale(l); setErrors({}); }}
              className={cn("h-8 rounded-xs px-3 text-sm font-semibold", locale === l ? "bg-gold text-ink" : "text-steel hover:text-ivory")}>
              {t.locales[l]}
            </button>
          ))}
        </div>
      </div>

      <div dir={locale === "ar" ? "rtl" : "ltr"} lang={locale} className="space-y-6">
        {topLevel}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ivory/10 bg-graphite/95 backdrop-blur lg:start-64">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 md:px-8">
          <span className="truncate text-sm text-steel">
            {fmt(t.content.editing, { page: t.content.pages[page], locale: t.locales[locale] })}
          </span>
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="md" onClick={() => update(defaults[page][locale])} disabled={pending} title={t.content.resetDefault}>
              <RotateCcw className="size-4" /><span className="hidden sm:inline">{t.content.resetDefault}</span>
            </Button>
            <Button type="button" variant="dark" onClick={save} disabled={pending || !dirty}>
              {pending ? t.common.saving : t.common.save}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
