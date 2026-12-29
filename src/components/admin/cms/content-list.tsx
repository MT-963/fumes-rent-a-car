"use client";
import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, Eye, EyeOff, ImageIcon, Pencil, Star, Trash2 } from "lucide-react";
import { deleteContent, publishAll, reorderContent, setContentFlag } from "@/app/admin/_actions/cms";
import type { ContentListRow, Option } from "@/lib/admin/content-queries";
import { CATEGORY_KINDS, collections, REVIEW_STATUSES, type CollectionDef, type CollectionKey } from "@/lib/content/collections";
import { locales } from "@/lib/i18n/config";
import { formatDate } from "@/lib/i18n/format";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge, Input, Select } from "../ui";
import { ConfirmDialog } from "../confirm-dialog";
import { actionErrorMessage, fmt, useAdmin } from "../admin-context";

const iconBtn = "flex size-9 items-center justify-center rounded-xs text-steel transition-colors hover:bg-ivory/5 hover:text-ivory disabled:opacity-30";
type State = "published" | "draft" | "scheduled" | "expired";

export function ContentList({ collection, rows, categories, now }: { collection: CollectionKey; rows: ContentListRow[]; categories: Option[]; now: number }) {
  const { t, locale } = useAdmin();
  const c = t.cms;
  const def: CollectionDef = collections[collection];
  const router = useRouter();
  const [pending, start] = useTransition();
  const [f, setF] = useState({ q: "", state: "", review: "", missing: "", group: "" });
  const [publishing, setPublishing] = useState(false);
  const [approving, setApproving] = useState(false);
  const [removing, setRemoving] = useState<ContentListRow | null>(null);
  const kinds = collection === "content-categories";
  const groups: Option[] = kinds ? CATEGORY_KINDS.map((k) => ({ value: k, label: c.options.kind[k] })) : categories;
  const groupName = new Map(groups.map((g) => [g.value, g.label]));

  const stateOf = (r: ContentListRow): State =>
    !r.published ? "draft" : r.publishedAt && Date.parse(r.publishedAt) > now ? "scheduled" : r.endsAt && Date.parse(r.endsAt) <= now ? "expired" : "published";
  const needle = f.q.trim().toLocaleLowerCase(locale);
  const filtered = needle || f.state || f.review || f.missing || f.group;
  const shown = rows.filter((r) =>
    (!needle || `${r.title} ${r.subtitle}`.toLocaleLowerCase(locale).includes(needle)) &&
    (!f.state || stateOf(r) === f.state) && (!f.review || r.review === f.review) &&
    (!f.missing || !r.langs.includes(f.missing as "tr")) && (!f.group || r.group === f.group));

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, message: string) =>
    start(async () => {
      const res = await fn();
      if (res.ok) {
        toast.success(message);
        router.refresh();
      } else toast.error(actionErrorMessage(t, res.error ?? ""));
    });
  const ready = shown.filter((r) => r.review === "ready" && !r.published && r.langs.length > 0);
  const publishReady = () =>
    start(async () => {
      let done = 0;
      let failed = "";
      for (const r of ready) {
        const res = await setContentFlag(collection, r.id, "is_published", true);
        if (res.ok) done++;
        else failed = res.error;
      }
      setPublishing(false);
      if (done) toast.success(fmt(c.list.publishedCount, { n: done }));
      if (failed) toast.error(actionErrorMessage(t, failed));
      router.refresh();
    });
  const waiting = shown.filter((r) => r.opinion?.google && !r.published);
  const move = (id: string, by: number) => {
    const ids = rows.map((r) => r.id);
    const i = ids.indexOf(id);
    [ids[i], ids[i + by]] = [ids[i + by], ids[i]];
    run(() => reorderContent(collection, ids), c.list.updated);
  };
  const tone = { published: "success", scheduled: "gold", draft: "muted", expired: "muted" } as const;
  const filter = (name: "state" | "review" | "missing" | "group", label: string, options: Option[]) => (
    <Select aria-label={label} value={f[name]} onChange={(e) => setF({ ...f, [name]: e.target.value })} className="sm:w-auto">
      <option value="">{label}: {c.list.all}</option>
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </Select>
  );

  if (!rows.length) return <p className="border border-dashed border-ivory/15 p-12 text-center text-steel">{c.list.empty}</p>;
  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Input type="search" aria-label={c.list.search} placeholder={c.list.search} value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} className="sm:max-w-xs" />
        {def.publish && filter("state", c.list.status, (["published", "draft", ...(def.scheduled ? ["scheduled"] : []), ...(collection === "offers" ? ["expired"] : [])] as State[]).map((s) => ({ value: s, label: c.list[s] })))}
        {def.review && filter("review", c.list.review, REVIEW_STATUSES.map((s) => ({ value: s, label: c.options.review_status[s] })))}
        {def.trTable && filter("missing", c.list.language, locales.map((l) => ({ value: l, label: fmt(c.list.missing, { lang: t.locales[l] }) })))}
        {groups.length > 0 && filter("group", kinds ? c.fields.kind : c.list.category, groups)}
      </div>
      <p className="mb-3 text-sm text-steel" aria-live="polite">
        {fmt(c.list.count, { n: shown.length })}
        {filtered && def.ordered ? ` · ${c.list.orderHint}` : ""}
      </p>
      {ready.length > 0 && <Button type="button" variant="gold" className="mb-4" disabled={pending} onClick={() => setPublishing(true)}>{fmt(c.list.publishReady, { n: ready.length })}</Button>}
      {waiting.length > 1 && <Button type="button" variant="gold" className="mb-4" disabled={pending} onClick={() => setApproving(true)}>{fmt(c.google.approveAll, { n: waiting.length })}</Button>}
      {!shown.length && <p className="border border-dashed border-ivory/15 p-12 text-center text-steel">{c.list.noMatch}</p>}
      <ul className={cn("divide-y divide-ivory/10 border-ivory/10 bg-graphite", shown.length && "border", pending && "opacity-60")}>
        {shown.map((r) => {
          const state = stateOf(r);
          const index = rows.indexOf(r);
          return (
            <li key={r.id} data-content={r.subtitle || r.id} className="flex flex-col gap-3 px-4 py-3 md:flex-row md:items-center md:gap-4 md:px-5">
              <div className="flex min-w-0 flex-1 items-center gap-4">
                {def.image && (
                  <span className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xs bg-ivory/5">
                    {r.image ? <Image src={r.image} alt="" fill sizes="96px" className="object-cover" /> : <ImageIcon className="size-5 text-ivory/30" />}
                  </span>
                )}
                <div className="min-w-0">
                  <Link href={`/admin/${collection}/${r.id}`} className="line-clamp-2 font-semibold hover:text-gold">{r.title}</Link>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    {def.publish && <Badge tone={tone[state]}>{c.list[state]}{state === "scheduled" ? ` · ${formatDate(r.publishedAt!, locale)}` : ""}</Badge>}
                    {r.review && !r.published && <Badge tone={r.review === "ready" ? "gold" : "neutral"}>{c.options.review_status[r.review]}</Badge>}
                    {r.group && <span className="text-xs text-steel">{groupName.get(r.group)}</span>}
                    {def.trTable && (
                      <span className="flex gap-1 text-[0.65rem] font-semibold" title={c.list.languages} dir="ltr">
                        {locales.map((l) => <span key={l} className={cn("rounded-xs px-1 uppercase", r.langs.includes(l) ? "bg-ivory/10 text-ivory" : "text-ivory/30 line-through")}>{l}</span>)}
                      </span>
                    )}
                    {r.opinion && <span className="text-xs text-steel"><span aria-label={`${r.opinion.rating} / 5`} role="img" className="text-gold">{"★".repeat(r.opinion.rating)}</span> · {formatDate(r.opinion.date, locale)}{r.opinion.google ? " · Google" : ""}</span>}
                  </div>
                  {r.opinion && <p dir="auto" className="mt-2 line-clamp-3 max-w-3xl text-sm leading-relaxed text-steel">{r.opinion.body}</p>}
                </div>
              </div>
              <div className={cn("flex shrink-0 items-center md:justify-end", pending && "pointer-events-none")}>
                {r.opinion?.google && !r.published && (
                  <Button type="button" size="sm" className="me-2" aria-label={`${c.google.approve}: ${r.title}`} onClick={() => run(() => publishAll(collection, [r.id]), c.list.updated)}>{c.google.approve}</Button>
                )}
                {def.ordered && (
                  <>
                    <button type="button" className={iconBtn} aria-label={`${c.list.up}: ${r.title}`} title={c.list.up} disabled={!!filtered || index === 0} onClick={() => move(r.id, -1)}><ArrowUp className="size-4" /></button>
                    <button type="button" className={iconBtn} aria-label={`${c.list.down}: ${r.title}`} title={c.list.down} disabled={!!filtered || index === rows.length - 1} onClick={() => move(r.id, 1)}><ArrowDown className="size-4" /></button>
                  </>
                )}
                {def.featured && (
                  <button type="button" className={cn(iconBtn, r.featured && "text-gold")} aria-pressed={r.featured} aria-label={`${r.featured ? c.list.unfeature : c.list.feature}: ${r.title}`} title={r.featured ? c.list.unfeature : c.list.feature}
                    onClick={() => run(() => setContentFlag(collection, r.id, "is_featured", !r.featured), c.list.updated)}>
                    <Star className={cn("size-4", r.featured && "fill-current")} />
                  </button>
                )}
                {def.publish && (
                  <button type="button" className={cn(iconBtn, r.published && "text-success")} aria-pressed={r.published} aria-label={`${r.published ? c.list.unpublish : c.list.publish}: ${r.title}`} title={r.published ? c.list.unpublish : c.list.publish}
                    onClick={() => run(() => setContentFlag(collection, r.id, "is_published", !r.published), c.list.updated)}>
                    {r.published ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                  </button>
                )}
                <Link href={`/admin/${collection}/${r.id}`} className={iconBtn} aria-label={`${t.common.edit}: ${r.title}`} title={t.common.edit}><Pencil className="size-4" /></Link>
                <button type="button" className={cn(iconBtn, "hover:text-danger")} aria-label={`${t.common.delete}: ${r.title}`} title={t.common.delete} onClick={() => setRemoving(r)}><Trash2 className="size-4" /></button>
              </div>
            </li>
          );
        })}
      </ul>
      <ConfirmDialog
        open={publishing} title={fmt(c.list.publishReady, { n: ready.length })} text={fmt(c.list.publishReadyText, { n: ready.length })}
        confirmLabel={c.list.publish} cancelLabel={t.common.cancel} busy={pending} onCancel={() => setPublishing(false)} onConfirm={publishReady}
      />
      <ConfirmDialog
        open={approving} title={fmt(c.google.approveAll, { n: waiting.length })} text={fmt(c.google.approveAllText, { n: waiting.length })}
        confirmLabel={c.google.approve} cancelLabel={t.common.cancel} busy={pending} onCancel={() => setApproving(false)}
        onConfirm={() => run(async () => {
          const res = await publishAll(collection, waiting.map((r) => r.id));
          setApproving(false);
          return res;
        }, fmt(c.google.approved, { n: waiting.length }))}
      />
      <ConfirmDialog
        open={removing !== null} title={c.list.deleteTitle} text={fmt(c.list.deleteText, { name: removing?.title ?? "" })}
        confirmLabel={t.common.delete} cancelLabel={t.common.cancel} busy={pending} busyLabel={t.common.deleting}
        onCancel={() => setRemoving(null)}
        onConfirm={() => run(async () => {
          const res = await deleteContent(collection, removing!.id);
          setRemoving(null);
          return res;
        }, c.list.deleted)}
      />
    </div>
  );
}
