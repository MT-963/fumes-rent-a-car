"use client";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ExternalLink, ImagePlus, Plus, Trash2 } from "lucide-react";
import { saveContent } from "@/app/admin/_actions/cms";
import type { EditorItem, EditorOptions, Option } from "@/lib/admin/content-queries";
import {
  collections, REVIEW_STATUSES, SOURCE_STATUSES,
  type CollectionDef, type CollectionKey, type FaqEntry, type FieldDef, type FieldValue, type SourceRow,
} from "@/lib/content/collections";
import { contentImageUrl } from "@/lib/content/images";
import { fromIstanbulInput, toIstanbulInput } from "@/lib/content/time";
import { localeMeta, locales, type Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";
import { Button, buttonClasses } from "@/components/ui/button";
import { Badge, Card, Field, Input, Select, Textarea, Toggle } from "../ui";
import { actionErrorMessage, fmt, useAdmin } from "../admin-context";
import { MediaPicker } from "./media-library";
import { RichEditor } from "./rich-editor";

const AUTOSAVE_MS = 4000;
const emptySource: SourceRow = { title: "", url: "", publisher: "", language: "", claim: "", published_on: "", verified_on: null, status: "verified", notes: "", is_public: true };
const strip = (html: string) => html.replace(/<[^>]*>/g, "").trim();

export function ContentForm({ collection, id: initialId, initial, options }: { collection: CollectionKey; id: string | null; initial: EditorItem; options: EditorOptions }) {
  const { t, locale } = useAdmin();
  const c = t.cms;
  const e = c.editor;
  const def: CollectionDef = collections[collection];
  const router = useRouter();
  const [data, setData] = useState(initial);
  const [id, setId] = useState(initialId);
  const [published, setPublished] = useState(initial.published);
  const [publishAt, setPublishAt] = useState(toIstanbulInput(initial.publishedAt));
  const [tab, setTab] = useState<Locale>("tr");
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  // Typing may continue while a request is running, so "dirty" compares with what was sent.
  const [saved, setSaved] = useState(initial);
  const [dateChanged, setDateChanged] = useState(false);
  const dirty = data !== saved || dateChanged;
  const [saving, setSaving] = useState(false);
  const [autosavedAt, setAutosavedAt] = useState<string | null>(null);
  const [picking, setPicking] = useState<string | null>(null);
  const [now] = useState(() => Date.now());

  const change = (next: (d: EditorItem) => EditorItem) => setData(next);
  const setItem = (name: string, value: FieldValue) => change((d) => ({ ...d, item: { ...d.item, [name]: value } }));
  const setText = (l: Locale, name: string, value: FieldValue) => change((d) => ({ ...d, translations: { ...d.translations, [l]: { ...d.translations[l], [name]: value } } }));

  const isComplete = (l: Locale) => def.complete.every((name) => {
    const value = String(data.translations[l]?.[name] ?? "");
    return (name === "body" ? strip(value) : value.trim()) !== "";
  });

  const save = useCallback(async (publish?: { value: boolean }, auto = false) => {
    setSaving(true);
    const { item, translations, links, sources } = data;
    const res = await saveContent(collection, id, { item, translations, links, sources }, publish && { value: publish.value, at: fromIstanbulInput(publishAt) });
    setSaving(false);
    if (!res.ok) {
      setErrors(res.fieldErrors ?? {});
      if (!auto) {
        toast.error(actionErrorMessage(t, res.error));
        const bad = Object.keys(res.fieldErrors ?? {}).find((k) => k.startsWith("translations."));
        if (bad) setTab(bad.split(".")[1] as Locale);
      }
      return;
    }
    setErrors({});
    setSaved(data);
    setDateChanged(false);
    if (publish) {
      setPublished(publish.value);
      if (publish.value && !publishAt && def.scheduled) setPublishAt(toIstanbulInput(new Date().toISOString()));
    }
    if (!id) {
      setId(res.data!.id);
      window.history.replaceState(null, "", `/admin/${collection}/${res.data!.id}`);
    }
    if (auto) setAutosavedAt(new Intl.DateTimeFormat(locale, { timeStyle: "short", numberingSystem: "latn" }).format(new Date()));
    else {
      toast.success(e.saved);
      // A new item keeps its form: loading the page of the item would drop what is typed meanwhile.
      if (initialId) router.refresh();
    }
  }, [collection, data, def.scheduled, e.saved, id, initialId, locale, publishAt, router, t]);

  // Drafts save themselves. Published content is only changed by the button,
  // so that unfinished edits never reach visitors.
  const canAutosave = def.autosave && !published && dirty && !saving && strip(String(data.translations.tr?.[def.title] ?? "") + String(data.item.slug ?? "")) !== "";
  useEffect(() => {
    if (!canAutosave) return;
    const timer = setTimeout(() => save(undefined, true), AUTOSAVE_MS);
    return () => clearTimeout(timer);
  }, [canAutosave, save]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (ev: BeforeUnloadEvent) => ev.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const itemOptions = (f: FieldDef): Option[] => {
    if (f.type === "category") return options.categories;
    if (f.type === "destination") return options.destinations;
    if (f.type === "post") return options.posts;
    if (f.name === "locale") return locales.map((l) => ({ value: l, label: t.locales[l] }));
    return (f.options ?? []).map((o) => ({ value: o, label: c.options[f.name]?.[o] ?? o }));
  };

  const renderField = (f: FieldDef, value: FieldValue, onChange: (v: FieldValue) => void, scope: Locale | null) => {
    const fid = scope ? `${f.name}-${scope}` : f.name;
    const path = scope ? `translations.${scope}.${f.name}` : `item.${f.name}`;
    const invalid = Object.keys(errors).some((k) => k === path || k.startsWith(`${path}.`));
    const dir = f.type === "slug" || f.type === "url" ? "ltr" : scope ? localeMeta[scope].dir : f.name === "name_ar" ? "rtl" : undefined;
    const common = { id: fid, "aria-invalid": invalid, dir };
    const text = String(value ?? "");
    let control: ReactNode;
    switch (f.type) {
      case "textarea":
        control = <Textarea {...common} lang={scope ?? undefined} rows={f.rows ?? 4} maxLength={f.max} value={text} onChange={(ev) => onChange(ev.target.value)} />;
        break;
      case "richtext":
        control = <RichEditor id={fid} locale={scope!} value={text} invalid={invalid} onChange={onChange} />;
        break;
      case "number":
        control = <Input {...common} dir="ltr" type="number" step={f.integer ? 1 : "any"} min={f.min} max={f.max} value={text} onChange={(ev) => onChange(ev.target.value === "" ? null : Number(ev.target.value))} />;
        break;
      case "date":
        control = <Input {...common} dir="ltr" type="date" value={text} onChange={(ev) => onChange(ev.target.value || null)} />;
        break;
      case "datetime":
        control = <Input {...common} dir="ltr" type="datetime-local" value={toIstanbulInput(value as string | null)} onChange={(ev) => onChange(fromIstanbulInput(ev.target.value))} />;
        break;
      case "select": case "category": case "destination": case "post":
        control = (
          <Select {...common} value={text} onChange={(ev) => onChange(ev.target.value || null)}>
            {!f.required && <option value="">{e.none}</option>}
            {itemOptions(f).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Select>
        );
        break;
      case "image": {
        const url = contentImageUrl(value as string | null);
        control = (
          <div className="flex items-center gap-4">
            <div className={cn("relative flex h-24 w-36 shrink-0 items-center justify-center overflow-hidden rounded-xs bg-ivory/5", invalid && "ring-1 ring-danger")}>
              {url ? <Image src={url} alt="" fill sizes="256px" className="object-cover" /> : <ImagePlus className="size-6 stroke-[1.4] text-ivory/40" />}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button id={fid} type="button" variant="outline" size="sm" onClick={() => setPicking(f.name)}>{url ? e.changeImage : e.chooseImage}</Button>
              {url && !f.required && <Button type="button" variant="ghost" size="sm" className="text-danger" onClick={() => onChange(null)}><Trash2 className="size-4" /> {e.removeImage}</Button>}
            </div>
          </div>
        );
        break;
      }
      case "vehicleCategories":
        control = <CheckList name={f.name} options={options.vehicleCategories} value={value as string[]} onChange={onChange} />;
        break;
      case "faqs":
        control = <FaqList value={value as FaqEntry[]} scope={scope!} onChange={onChange} />;
        break;
      default:
        control = <Input {...common} lang={scope ?? undefined} type={f.type === "url" ? "url" : "text"} placeholder={f.type === "url" ? "https://" : undefined} maxLength={f.max} value={text} onChange={(ev) => onChange(ev.target.value)} />;
    }
    return (
      <Field key={fid} label={c.fields[f.name] ?? f.name} htmlFor={f.type === "richtext" ? undefined : fid} hint={c.hints[f.name]} error={invalid ? t.common.validation : undefined} className={f.half ? "" : "sm:col-span-2"}>
        {control}
      </Field>
    );
  };

  const future = publishAt !== "" && Date.parse(`${publishAt}:00+03:00`) > now;
  const dateText = publishAt ? publishAt.replace("T", " ") : "";
  const linkOptions = (source: string): Option[] => (options[source as keyof EditorOptions] ?? []).filter((o) => source !== "posts" || o.value !== id);

  return (
    <form onSubmit={(ev) => { ev.preventDefault(); save(); }} noValidate className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
      <div className="min-w-0 space-y-6">
        {def.trTable && (
          <Card title={e.texts}>
            <div role="tablist" aria-label={e.tabs} className="mb-6 flex gap-1 border-b border-ivory/10">
              {locales.map((l) => (
                <button key={l} id={`tab-${l}`} type="button" role="tab" aria-selected={tab === l} aria-controls={`panel-${l}`} onClick={() => setTab(l)}
                  className={cn("-mb-px flex min-h-11 items-center gap-2 border-b-2 px-3 text-sm font-semibold", tab === l ? "border-gold text-ivory" : "border-transparent text-steel hover:text-ivory")}>
                  {t.locales[l]}
                  <span className={cn("size-2 rounded-full", isComplete(l) ? "bg-success" : "bg-ivory/20")} title={isComplete(l) ? e.complete : e.notComplete} />
                </button>
              ))}
            </div>
            {locales.map((l) => (
              <div key={l} id={`panel-${l}`} role="tabpanel" aria-labelledby={`tab-${l}`} hidden={tab !== l}>
                {!isComplete(l) && <p className="mb-5 text-xs text-steel">{e.notComplete}</p>}
                <div className="grid gap-5 sm:grid-cols-2">{def.tr.map((f) => renderField(f, data.translations[l][f.name], (v) => setText(l, f.name, v), l))}</div>
              </div>
            ))}
          </Card>
        )}
        <Card title={e.details}>
          <div className="grid gap-5 sm:grid-cols-2">{def.item.map((f) => renderField(f, data.item[f.name], (v) => setItem(f.name, v), null))}</div>
        </Card>
        {def.links.length > 0 && (
          <Card title={e.links} description={c.linkHint}>
            <div className="space-y-6">
              {def.links.map((l) => (
                <fieldset key={l.table}>
                  <legend className="mb-2 text-sm font-medium">{c.linkLabels[l.table]}</legend>
                  <CheckList name={l.table} options={linkOptions(l.source)} value={data.links[l.table]} onChange={(v) => change((d) => ({ ...d, links: { ...d.links, [l.table]: v } }))} />
                </fieldset>
              ))}
            </div>
          </Card>
        )}
        {def.sources && <Sources value={data.sources} errors={errors} onChange={(sources) => change((d) => ({ ...d, sources }))} />}
      </div>

      <aside className="space-y-6 xl:sticky xl:top-8">
        <Card title={def.publish ? e.publication : t.common.actions}>
          <div className="space-y-5">
            {def.publish && (
              <div>
                <Badge tone={published ? (future ? "gold" : "success") : "muted"}>
                  {!published ? e.notLive : future ? fmt(e.isScheduled, { date: dateText }) : def.scheduled ? fmt(e.isLive, { date: dateText }) : e.live}
                </Badge>
              </div>
            )}
            {def.review && (
              <Field label={e.review} htmlFor="review_status">
                <Select id="review_status" value={String(data.item.review_status)} onChange={(ev) => setItem("review_status", ev.target.value)}>
                  {REVIEW_STATUSES.map((s) => <option key={s} value={s}>{c.options.review_status[s]}</option>)}
                </Select>
              </Field>
            )}
            {def.featured && <Toggle id="is_featured" label={e.featured} hint={c.featuredHints[collection]} checked={Boolean(data.item.is_featured)} onChange={(v) => setItem("is_featured", v)} />}
            {def.scheduled && (
              <Field label={e.publishAt} htmlFor="publish-at" hint={e.publishAtHint}>
                <Input id="publish-at" type="datetime-local" dir="ltr" value={publishAt} onChange={(ev) => { setPublishAt(ev.target.value); if (published) setDateChanged(true); }} />
              </Field>
            )}
            <div className="grid gap-2">
              {published ? (
                <>
                  <Button type="button" data-save variant="gold" disabled={saving} onClick={() => save({ value: true })}>{saving ? e.saving : e.update}</Button>
                  <Button type="button" variant="outline" disabled={saving} onClick={() => save({ value: false })}>{e.unpublish}</Button>
                </>
              ) : (
                <>
                  <Button type="submit" data-save variant="dark" disabled={saving}>{saving ? e.saving : e.saveDraft}</Button>
                  {def.publish && <Button type="button" data-publish variant="gold" disabled={saving} onClick={() => save({ value: true })}>{future ? e.schedule : e.publish}</Button>}
                </>
              )}
            </div>
            <p className="min-h-4 text-xs text-steel" aria-live="polite">{dirty ? e.unsaved : autosavedAt ? fmt(e.autosaved, { time: autosavedAt }) : ""}</p>
            {(collection === "blog" || collection === "destinations") && (
              id ? (
                <div className="flex flex-wrap gap-2 border-t border-ivory/10 pt-4">
                  <span className="w-full text-xs text-steel">{e.preview}</span>
                  {locales.map((l) => (
                    <a key={l} href={`/${l}/preview/${collection}/${id}`} target="_blank" rel="noopener" className={buttonClasses("outline", "sm", "uppercase")}>{l} <ExternalLink className="size-3.5" /></a>
                  ))}
                </div>
              ) : <p className="border-t border-ivory/10 pt-4 text-xs text-steel">{e.previewHint}</p>
            )}
            <Link href={`/admin/${collection}`} className="inline-block text-sm text-steel underline-offset-4 hover:text-ivory hover:underline">{t.common.back}</Link>
          </div>
        </Card>
      </aside>

      {picking && (
        <MediaPicker onClose={() => setPicking(null)} onPick={(image) => {
          setItem(picking, image.path);
          setPicking(null);
        }} />
      )}
    </form>
  );
}

function CheckList({ name, options, value, onChange }: { name: string; options: Option[]; value: string[]; onChange: (v: string[]) => void }) {
  const { t } = useAdmin();
  if (!options.length) return <p className="text-sm text-steel">{t.cms.list.empty}</p>;
  return (
    <ul className="flex max-h-64 flex-wrap gap-2 overflow-y-auto">
      {options.map((o) => {
        const on = value.includes(o.value);
        return (
          <li key={o.value}>
            <label className={cn("flex min-h-10 cursor-pointer items-center gap-2 rounded-xs border px-3 text-sm has-focus-visible:ring-2 has-focus-visible:ring-gold", on ? "border-gold bg-gold/10" : "border-ivory/15 text-steel hover:border-ivory/40")}>
              <input type="checkbox" name={name} value={o.value} checked={on} onChange={() => onChange(on ? value.filter((v) => v !== o.value) : [...value, o.value])} className="accent-gold" />
              {o.label}
            </label>
          </li>
        );
      })}
    </ul>
  );
}

function FaqList({ value, scope, onChange }: { value: FaqEntry[]; scope: Locale; onChange: (v: FaqEntry[]) => void }) {
  const { t } = useAdmin();
  const f = t.cms.faqs;
  const set = (i: number, patch: Partial<FaqEntry>) => onChange(value.map((x, n) => (n === i ? { ...x, ...patch } : x)));
  return (
    <div className="space-y-3">
      {value.map((entry, i) => (
        <div key={i} className="grid gap-2 border border-ivory/10 p-3" dir={localeMeta[scope].dir}>
          <div className="flex gap-2">
            <Input aria-label={`${f.q} ${i + 1}`} placeholder={f.q} maxLength={300} value={entry.q} onChange={(e) => set(i, { q: e.target.value })} />
            <button type="button" aria-label={`${f.remove} ${i + 1}`} onClick={() => onChange(value.filter((_, n) => n !== i))} className="flex size-11 shrink-0 items-center justify-center text-steel hover:text-danger"><Trash2 className="size-4" /></button>
          </div>
          <Textarea aria-label={`${f.a} ${i + 1}`} placeholder={f.a} rows={3} maxLength={3000} value={entry.a} onChange={(e) => set(i, { a: e.target.value })} />
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={() => onChange([...value, { q: "", a: "" }])}><Plus className="size-4" /> {f.add}</Button>
    </div>
  );
}

function Sources({ value, errors, onChange }: { value: SourceRow[]; errors: Record<string, string[]>; onChange: (v: SourceRow[]) => void }) {
  const { t } = useAdmin();
  const s = t.cms.sources;
  const set = (i: number, patch: Partial<SourceRow>) => onChange(value.map((x, n) => (n === i ? { ...x, ...patch } : x)));
  const text = (i: number, name: "title" | "url" | "publisher" | "language" | "published_on" | "claim" | "notes", max: number, wide = false) => (
    <Field label={s[name]} htmlFor={`src-${i}-${name}`} className={wide ? "sm:col-span-2" : ""} error={errors[`sources.${i}.${name}`] ? t.common.validation : undefined}>
      <Input id={`src-${i}-${name}`} dir={name === "url" ? "ltr" : undefined} maxLength={max} value={value[i][name]} onChange={(e) => set(i, { [name]: e.target.value })} />
    </Field>
  );
  return (
    <Card title={`${t.cms.editor.sources} (${value.length})`} description={s.hint}>
      <div className="space-y-3">
        {value.map((src, i) => (
          <details key={i} open={!src.url} className="border border-ivory/10">
            <summary className="flex cursor-pointer items-center gap-3 px-4 py-3 text-sm">
              <span className="min-w-0 flex-1 truncate font-medium">{src.title || src.url || s.title}</span>
              {src.is_public && <Badge tone="gold">{s.is_public}</Badge>}
              <Badge tone={src.status === "verified" ? "success" : "muted"}>{t.cms.options.status[src.status]}</Badge>
            </summary>
            <div className="grid gap-4 border-t border-ivory/10 p-4 sm:grid-cols-2">
              {text(i, "title", 300, true)}
              {text(i, "url", 1000, true)}
              {text(i, "publisher", 200)}
              {text(i, "language", 20)}
              {text(i, "published_on", 40)}
              <Field label={s.verified_on} htmlFor={`src-${i}-verified`}>
                <Input id={`src-${i}-verified`} type="date" dir="ltr" value={src.verified_on ?? ""} onChange={(e) => set(i, { verified_on: e.target.value || null })} />
              </Field>
              {text(i, "claim", 1000, true)}
              {text(i, "notes", 2000, true)}
              <Field label={s.status} htmlFor={`src-${i}-status`}>
                <Select id={`src-${i}-status`} value={src.status} onChange={(e) => set(i, { status: e.target.value })}>
                  {SOURCE_STATUSES.map((x) => <option key={x} value={x}>{t.cms.options.status[x]}</option>)}
                </Select>
              </Field>
              <div className="flex items-end justify-between gap-3">
                <div className="flex-1 pb-2"><Toggle id={`src-${i}-public`} label={s.is_public} checked={src.is_public} onChange={(v) => set(i, { is_public: v })} /></div>
                <button type="button" aria-label={s.remove} title={s.remove} onClick={() => onChange(value.filter((_, n) => n !== i))} className="flex size-11 items-center justify-center text-steel hover:text-danger"><Trash2 className="size-4" /></button>
              </div>
            </div>
          </details>
        ))}
        <Button type="button" variant="outline" size="sm" onClick={() => onChange([...value, emptySource])}><Plus className="size-4" /> {s.add}</Button>
      </div>
    </Card>
  );
}
