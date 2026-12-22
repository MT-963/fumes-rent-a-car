"use client";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Wand2, X } from "lucide-react";
import { saveVehicle } from "@/app/admin/_actions/vehicles";
import { AVAILABILITY_VALUES, CURRENCY_VALUES, FUEL_VALUES, TRANSMISSION_VALUES } from "@/lib/admin/enums";
import type { VehicleInput } from "@/lib/admin/schemas";
import type { Dictionary } from "@/lib/i18n/dictionaries/tr";
import { locales, type Locale } from "@/lib/i18n/config";
import { slugify, cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, Field, Input, Select, Textarea, Toggle } from "./ui";
import { actionErrorMessage, fmt, useAdmin } from "./admin-context";
import { DropZone, filterValidFiles, uploadVehicleFiles } from "./image-manager";
import type { VehicleFormState as FormState } from "@/lib/admin/vehicle-form-state";

const num = (v: string) => (v.trim() === "" ? null : Number(v));
const int = (v: string) => (v.trim() === "" ? null : Math.trunc(Number(v)));

function toInput(s: FormState): VehicleInput {
  return {
    brand: s.brand.trim(),
    model: s.model.trim(),
    slug: s.slug.trim(),
    model_year: int(s.model_year),
    category: s.category || null,
    availability: (s.availability || null) as VehicleInput["availability"],
    transmission: (s.transmission || null) as VehicleInput["transmission"],
    fuel_type: (s.fuel_type || null) as VehicleInput["fuel_type"],
    passenger_capacity: int(s.passenger_capacity),
    doors: int(s.doors),
    luggage_capacity: int(s.luggage_capacity),
    air_conditioning: s.air_conditioning === "" ? null : s.air_conditioning === "yes",
    daily_price: num(s.daily_price),
    currency: s.currency as VehicleInput["currency"],
    show_price: s.show_price,
    is_active: s.is_active,
    is_featured: s.is_featured,
    display_order: int(s.display_order) ?? 0,
    translations: locales.map((l) => ({
      locale: l,
      name: s.translations[l].name.trim(),
      description: s.translations[l].description.trim(),
      features: s.translations[l].features.split("\n").map((f) => f.trim()).filter(Boolean),
    })),
  };
}

/** Client-side checks mirroring the server schema, with translated messages. */
function validate(s: FormState, t: ReturnType<typeof useAdmin>["t"]) {
  const e: Record<string, string> = {};
  const req = t.common.validation;
  if (!s.brand.trim()) e.brand = req;
  if (!s.model.trim()) e.model = req;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s.slug.trim())) e.slug = t.form.slugHint.replace("{slug}", "…");
  const range = (k: keyof FormState, v: string, min: number, max: number) => {
    if (v.trim() === "") return;
    const n = Number(v);
    if (!Number.isFinite(n) || n < min || n > max || !Number.isInteger(n)) e[k] = `${min} – ${max}`;
  };
  range("model_year", s.model_year, 1980, 2100);
  range("passenger_capacity", s.passenger_capacity, 1, 60);
  range("doors", s.doors, 1, 10);
  range("luggage_capacity", s.luggage_capacity, 0, 5000);
  range("display_order", s.display_order, -100000, 100000);
  if (s.daily_price.trim() !== "" && (!Number.isFinite(Number(s.daily_price)) || Number(s.daily_price) < 0)) e.daily_price = "≥ 0";
  for (const l of locales) if (!s.translations[l].name.trim()) e[`name_${l}`] = req;
  return e;
}

type Props = {
  id: string | null;
  initial: FormState;
  site: Pick<Dictionary, "transmissions" | "fuels" | "availability">;
  categories: { value: string; label: string }[];
  /** false until the availability migration is applied */
  hasAvailability: boolean;
};

export function VehicleForm({ id, initial, site, categories, hasAvailability }: Props) {
  const { t } = useAdmin();
  const router = useRouter();
  const [state, setState] = useState<FormState>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [tab, setTab] = useState<Locale>("tr");
  const [staged, setStaged] = useState<File[]>([]);
  const [pending, start] = useTransition();
  const [slugTouched, setSlugTouched] = useState(Boolean(id));
  const dirty = useMemo(() => JSON.stringify(state) !== JSON.stringify(initial) || staged.length > 0, [state, initial, staged]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setState((s) => {
      const next = { ...s, [key]: value };
      if (!slugTouched && (key === "brand" || key === "model")) next.slug = slugify(`${next.brand} ${next.model}`);
      // Pre-fill empty translation names with brand + model for convenience.
      if (key === "brand" || key === "model") {
        const prevAuto = `${s.brand} ${s.model}`.trim();
        const auto = `${next.brand} ${next.model}`.trim();
        const tr = { ...next.translations };
        for (const l of locales) if (!tr[l].name || tr[l].name === prevAuto) tr[l] = { ...tr[l], name: auto };
        next.translations = tr;
      }
      return next;
    });
  };
  const setTr = (l: Locale, key: "name" | "description" | "features", value: string) =>
    setState((s) => ({ ...s, translations: { ...s.translations, [l]: { ...s.translations[l], [key]: value } } }));

  const submit = () => {
    const e = validate(state, t);
    setErrors(e);
    if (Object.keys(e).length) {
      const firstLocaleError = locales.find((l) => e[`name_${l}`]);
      if (firstLocaleError) setTab(firstLocaleError);
      toast.error(t.common.validation);
      return;
    }
    start(async () => {
      const res = await saveVehicle(id, toInput(state));
      if (!res.ok) {
        if (res.fieldErrors) {
          const mapped: Record<string, string> = {};
          for (const k of Object.keys(res.fieldErrors)) mapped[k === "slug" ? "slug" : k] = res.error === "slugTaken" ? t.form.slugTaken : t.common.validation;
          setErrors(mapped);
        }
        toast.error(actionErrorMessage(t, res.error));
        return;
      }
      const newId = res.data!.id;
      if (staged.length) {
        const toastId = toast.loading(fmt(t.images.uploading, { n: staged.length }));
        try {
          const n = await uploadVehicleFiles(newId, staged);
          toast.success(fmt(t.images.uploaded, { n }), { id: toastId });
        } catch {
          toast.error(t.common.error, { id: toastId });
        }
      }
      toast.success(id ? t.form.updated : t.form.created);
      setStaged([]);
      if (!id) router.replace(`/admin/vehicles/${newId}`);
      else router.refresh();
    });
  };

  const optional = t.common.optional;
  const ns = t.form.notSpecified;

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); submit(); }}
      className="grid gap-6 pb-24 xl:grid-cols-3"
      noValidate
    >
      <div className="space-y-6 xl:col-span-2">
        <Card title={t.form.general} description={t.form.emptyHint}>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label={t.form.brand} htmlFor="brand" error={errors.brand}>
              <Input id="brand" value={state.brand} onChange={(e) => set("brand", e.target.value)} aria-invalid={!!errors.brand} maxLength={60} />
            </Field>
            <Field label={t.form.model} htmlFor="model" error={errors.model}>
              <Input id="model" value={state.model} onChange={(e) => set("model", e.target.value)} aria-invalid={!!errors.model} maxLength={80} />
            </Field>
            <Field label={t.form.year} htmlFor="year" optional={optional} error={errors.model_year}>
              <Input id="year" type="number" inputMode="numeric" min={1980} max={2100} value={state.model_year} onChange={(e) => set("model_year", e.target.value)} aria-invalid={!!errors.model_year} dir="ltr" />
            </Field>
            <Field label={t.form.category} htmlFor="category" optional={optional}>
              <Select id="category" value={state.category} onChange={(e) => set("category", e.target.value)}>
                <option value="">{ns}</option>
                {categories.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </Select>
            </Field>
            <Field label={t.form.slug} htmlFor="slug" hint={t.form.slugHint.replace("{slug}", state.slug || "…")} error={errors.slug} className="sm:col-span-2">
              <div className="flex gap-2">
                <Input id="slug" value={state.slug} dir="ltr" aria-invalid={!!errors.slug} maxLength={120}
                  onChange={(e) => { setSlugTouched(true); set("slug", e.target.value.toLowerCase().replace(/\s+/g, "-")); }} />
                <Button type="button" variant="outline" size="md" className="shrink-0 px-3" title={t.form.generateSlug} aria-label={t.form.generateSlug}
                  onClick={() => set("slug", slugify(`${state.brand} ${state.model}`))}>
                  <Wand2 className="size-4" />
                </Button>
              </div>
            </Field>
          </div>
        </Card>

        <Card title={t.form.translations} description={t.form.translationsHint}>
          <div role="tablist" className="mb-5 flex gap-1 border-b border-ivory/10">
            {locales.map((l) => (
              <button key={l} type="button" role="tab" aria-selected={tab === l} onClick={() => setTab(l)}
                className={cn("-mb-px flex h-10 items-center gap-2 border-b-2 px-4 text-sm font-semibold",
                  tab === l ? "border-gold text-ivory" : "border-transparent text-steel hover:text-ivory")}>
                {t.locales[l]}
                {errors[`name_${l}`] && <span className="size-1.5 rounded-full bg-danger" />}
              </button>
            ))}
          </div>
          {locales.map((l) => (
            <div key={l} role="tabpanel" hidden={tab !== l} dir={l === "ar" ? "rtl" : "ltr"} lang={l} className="space-y-5">
              <Field label={`${t.form.name} (${l.toUpperCase()})`} htmlFor={`name_${l}`} error={errors[`name_${l}`]}>
                <Input id={`name_${l}`} value={state.translations[l].name} onChange={(e) => setTr(l, "name", e.target.value)} aria-invalid={!!errors[`name_${l}`]} maxLength={120} />
              </Field>
              <Field label={t.form.description} htmlFor={`desc_${l}`} optional={optional}>
                <Textarea id={`desc_${l}`} rows={6} value={state.translations[l].description} onChange={(e) => setTr(l, "description", e.target.value)} maxLength={5000} />
              </Field>
              <Field label={t.form.features} htmlFor={`feat_${l}`} optional={optional} hint={t.form.featuresHint}>
                <Textarea id={`feat_${l}`} rows={5} value={state.translations[l].features} onChange={(e) => setTr(l, "features", e.target.value)} />
              </Field>
            </div>
          ))}
        </Card>

        <Card title={t.form.technical} description={t.form.emptyHint}>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <Field label={t.form.transmission} htmlFor="transmission" optional={optional}>
              <Select id="transmission" value={state.transmission} onChange={(e) => set("transmission", e.target.value)}>
                <option value="">{ns}</option>
                {TRANSMISSION_VALUES.map((c) => <option key={c} value={c}>{site.transmissions[c]}</option>)}
              </Select>
            </Field>
            <Field label={t.form.fuel} htmlFor="fuel" optional={optional}>
              <Select id="fuel" value={state.fuel_type} onChange={(e) => set("fuel_type", e.target.value)}>
                <option value="">{ns}</option>
                {FUEL_VALUES.map((c) => <option key={c} value={c}>{site.fuels[c]}</option>)}
              </Select>
            </Field>
            <Field label={t.form.ac} htmlFor="ac" optional={optional}>
              <Select id="ac" value={state.air_conditioning} onChange={(e) => set("air_conditioning", e.target.value as FormState["air_conditioning"])}>
                <option value="">{ns}</option>
                <option value="yes">{t.common.yes}</option>
                <option value="no">{t.common.no}</option>
              </Select>
            </Field>
            <Field label={t.form.passengers} htmlFor="pax" optional={optional} error={errors.passenger_capacity}>
              <Input id="pax" type="number" inputMode="numeric" min={1} max={60} value={state.passenger_capacity} onChange={(e) => set("passenger_capacity", e.target.value)} aria-invalid={!!errors.passenger_capacity} dir="ltr" />
            </Field>
            <Field label={t.form.doors} htmlFor="doors" optional={optional} error={errors.doors}>
              <Input id="doors" type="number" inputMode="numeric" min={1} max={10} value={state.doors} onChange={(e) => set("doors", e.target.value)} aria-invalid={!!errors.doors} dir="ltr" />
            </Field>
            <Field label={t.form.luggage} htmlFor="luggage" optional={optional} error={errors.luggage_capacity}>
              <Input id="luggage" type="number" inputMode="numeric" min={0} max={5000} value={state.luggage_capacity} onChange={(e) => set("luggage_capacity", e.target.value)} aria-invalid={!!errors.luggage_capacity} dir="ltr" />
            </Field>
          </div>
        </Card>

        {!id && (
          <Card title={t.images.title} description={t.images.staged}>
            {staged.length > 0 && (
              <ul className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {staged.map((f, i) => (
                  <li key={`${f.name}-${i}`} className="relative overflow-hidden rounded-xs border border-ivory/10">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={URL.createObjectURL(f)} alt="" className="aspect-[4/3] w-full object-cover" />
                    {i === 0 && <span className="absolute start-2 top-2 rounded-full bg-gold px-2 py-0.5 text-[0.65rem] font-semibold">{t.images.primary}</span>}
                    <button type="button" onClick={() => setStaged((s) => s.filter((_, j) => j !== i))} aria-label={t.images.remove}
                      className="absolute end-2 top-2 flex size-7 items-center justify-center rounded-full bg-ink/70 text-ivory"><X className="size-3.5" /></button>
                  </li>
                ))}
              </ul>
            )}
            <DropZone onFiles={(files) => setStaged((s) => [...s, ...filterValidFiles(files, t)].slice(0, 30))} />
          </Card>
        )}
      </div>

      <div className="space-y-6">
        <Card title={t.form.publication}>
          <div className="space-y-5">
            <Toggle id="is_active" checked={state.is_active} onChange={(v) => set("is_active", v)} label={t.form.isActive} hint={t.form.isActiveHint} />
            <Toggle id="is_featured" checked={state.is_featured} onChange={(v) => set("is_featured", v)} label={t.form.isFeatured} hint={t.form.isFeaturedHint} />
            <Field label={t.form.availability} htmlFor="availability" hint={hasAvailability ? t.form.availabilityHint : t.form.availabilityMigration}>
              <Select id="availability" value={state.availability} disabled={!hasAvailability} onChange={(e) => set("availability", e.target.value)}>
                <option value="">{ns}</option>
                {AVAILABILITY_VALUES.map((a) => <option key={a} value={a}>{site.availability[a]}</option>)}
              </Select>
            </Field>
            <Field label={t.form.displayOrder} htmlFor="order" hint={t.form.displayOrderHint} error={errors.display_order}>
              <Input id="order" type="number" inputMode="numeric" value={state.display_order} onChange={(e) => set("display_order", e.target.value)} dir="ltr" />
            </Field>
          </div>
        </Card>
        <Card title={t.form.pricing}>
          <div className="space-y-5">
            <div className="grid grid-cols-[1fr_7rem] gap-3">
              <Field label={t.form.dailyPrice} htmlFor="price" optional={optional} error={errors.daily_price}>
                <Input id="price" type="number" inputMode="decimal" min={0} step="0.01" value={state.daily_price} onChange={(e) => set("daily_price", e.target.value)} aria-invalid={!!errors.daily_price} dir="ltr" />
              </Field>
              <Field label={t.form.currency} htmlFor="currency">
                <Select id="currency" value={state.currency} onChange={(e) => set("currency", e.target.value)} dir="ltr">
                  {CURRENCY_VALUES.map((c) => <option key={c} value={c}>{c}</option>)}
                </Select>
              </Field>
            </div>
            <Toggle id="show_price" checked={state.show_price} onChange={(v) => set("show_price", v)} label={t.form.showPrice} hint={t.form.showPriceHint} />
          </div>
        </Card>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ivory/10 bg-graphite/95 backdrop-blur lg:start-64">
        <div className="mx-auto flex max-w-7xl items-center justify-end gap-2 px-4 py-3 md:px-8">
          <Button type="button" variant="outline" onClick={() => router.push("/admin/vehicles")} disabled={pending}>{t.common.cancel}</Button>
          <Button type="submit" variant="dark" disabled={pending}>{pending ? t.common.saving : t.common.save}</Button>
        </div>
      </div>
    </form>
  );
}
