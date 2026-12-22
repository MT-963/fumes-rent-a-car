"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { deleteCategory, saveCategory } from "@/app/admin/_actions/categories";
import { locales, type Locale } from "@/lib/i18n/config";
import { Button } from "@/components/ui/button";
import { Card, Field, Input } from "./ui";
import { ConfirmDialog } from "./confirm-dialog";
import { actionErrorMessage, fmt, useAdmin } from "./admin-context";

export type CategoryRow = { slug: string; name_tr: string; name_ar: string; name_en: string; display_order: number; vehicles: number };
type Draft = { slug: string | null; name_tr: string; name_ar: string; name_en: string; display_order: string };

export function CategoryManager({ rows }: { rows: CategoryRow[] }) {
  const { t, locale } = useAdmin();
  const router = useRouter();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [invalid, setInvalid] = useState(false);
  const [removing, setRemoving] = useState<CategoryRow | null>(null);
  const [pending, start] = useTransition();
  const nextOrder = Math.max(0, ...rows.map((r) => r.display_order)) + 1;
  const key = (l: Locale) => `name_${l}` as const;

  const submit = () => {
    if (!draft) return;
    if (locales.some((l) => !draft[key(l)].trim()) || !Number.isInteger(Number(draft.display_order))) {
      setInvalid(true);
      return;
    }
    start(async () => {
      const { slug, display_order, ...names } = draft;
      const res = await saveCategory(slug, { ...names, display_order: Number(display_order) });
      if (!res.ok) {
        toast.error(actionErrorMessage(t, res.error));
        return;
      }
      toast.success(t.categories.saved);
      setDraft(null);
      router.refresh();
    });
  };

  const remove = () =>
    start(async () => {
      const res = await deleteCategory(removing!.slug);
      setRemoving(null);
      if (res.ok) {
        toast.success(t.categories.deleted);
        router.refresh();
      } else toast.error(actionErrorMessage(t, res.error));
    });

  const open = (d: Draft) => {
    setInvalid(false);
    setDraft(d);
  };

  return (
    <div className="space-y-6">
      {draft ? (
        <Card title={draft.slug ? t.categories.edit : t.categories.add}>
          <form onSubmit={(e) => { e.preventDefault(); submit(); }} noValidate className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {locales.map((l) => (
                <Field key={l} label={`${t.categories.name} (${t.locales[l]})`} htmlFor={`cat-${l}`} error={invalid && !draft[key(l)].trim() ? t.common.validation : undefined}>
                  <Input id={`cat-${l}`} lang={l} dir={l === "ar" ? "rtl" : "ltr"} maxLength={60} value={draft[key(l)]} onChange={(e) => setDraft({ ...draft, [key(l)]: e.target.value })} />
                </Field>
              ))}
              <Field label={t.form.displayOrder} htmlFor="cat-order">
                <Input id="cat-order" type="number" dir="ltr" value={draft.display_order} onChange={(e) => setDraft({ ...draft, display_order: e.target.value })} />
              </Field>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setDraft(null)} disabled={pending}>{t.common.cancel}</Button>
              <Button type="submit" variant="dark" disabled={pending}>{pending ? t.common.saving : t.common.save}</Button>
            </div>
          </form>
        </Card>
      ) : (
        <Button type="button" variant="dark" onClick={() => open({ slug: null, name_tr: "", name_ar: "", name_en: "", display_order: String(nextOrder) })}>
          <Plus className="size-4" /> {t.categories.add}
        </Button>
      )}

      <ul className="divide-y divide-ivory/10 border border-ivory/10 bg-graphite">
        {rows.map((r) => (
          <li key={r.slug} data-category={r.slug} className="flex items-center gap-4 px-5 py-3">
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{r[key(locale)]}</p>
              <p className="mt-0.5 truncate text-sm text-steel">{locales.filter((l) => l !== locale).map((l) => r[key(l)]).join(" · ")}</p>
            </div>
            <span className="text-sm text-steel">{fmt(t.categories.vehicles, { n: r.vehicles })}</span>
            <button type="button" aria-label={`${t.common.edit}: ${r[key(locale)]}`} onClick={() => open({ ...r, display_order: String(r.display_order) })} className="flex size-10 items-center justify-center text-steel hover:text-ivory">
              <Pencil className="size-4" />
            </button>
            <button type="button" aria-label={`${t.common.delete}: ${r[key(locale)]}`} onClick={() => (r.vehicles ? toast.error(t.categories.inUse) : setRemoving(r))} className="flex size-10 items-center justify-center text-steel hover:text-danger">
              <Trash2 className="size-4" />
            </button>
          </li>
        ))}
      </ul>

      <ConfirmDialog
        open={removing !== null}
        title={t.categories.deleteTitle}
        text={fmt(t.categories.deleteText, { name: removing?.[key(locale)] ?? "" })}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        busy={pending}
        busyLabel={t.common.deleting}
        onConfirm={remove}
        onCancel={() => setRemoving(null)}
      />
    </div>
  );
}
