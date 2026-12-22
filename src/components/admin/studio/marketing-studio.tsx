"use client";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Copy, Download, ExternalLink, LoaderCircle, Save, Trash2 } from "lucide-react";
import { deleteCampaign, saveCampaign } from "@/app/admin/_actions/campaigns";
import { locales, type Locale } from "@/lib/i18n/config";
import { FORMATS, FORMAT_KEYS, LAYOUT_KEYS, type Campaign, type Design, type FormatKey, type LayoutKey } from "@/lib/marketing/types";
import { LAYOUT_COPY, type CampaignPreset } from "@/lib/marketing/presets";
import { CAMPAIGN_PRESETS } from "@/lib/marketing/campaign-presets";
import { loadDesignFonts, loadImage, renderDesign } from "@/lib/marketing/render";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, Field, Input, Select, Textarea, Toggle } from "../ui";
import { ConfirmDialog } from "../confirm-dialog";
import { actionErrorMessage, fmt, useAdmin } from "../admin-context";

export type StudioText = { name: string; specs: { label: string; value: string }[] };
export type StudioVehicle = { id: string; slug: string; text: Record<Locale, StudioText>; images: { id: string; url: string }[] };

type Props = {
  vehicles: StudioVehicle[];
  campaigns: Campaign[];
  canSave: boolean;
  whatsappNumber: string;
  phone: string;
  messages: Record<Locale, { general: string; vehicle: string }>;
  imageProvider: string | null;
};

/** The original logo, scaled down in proportion (lossless PNG). */
const LOGO_SRC = "/brand/fumes-logo-1280w.png";

export function MarketingStudio({ vehicles, campaigns, canSave, whatsappNumber, phone, messages, imageProvider }: Props) {
  const { t } = useAdmin();
  const s = t.studio;
  const router = useRouter();
  const canvas = useRef<HTMLCanvasElement>(null);

  const waUrl = (locale: Locale, v: StudioVehicle | null) =>
    buildWhatsAppUrl(whatsappNumber, v ? fmt(messages[locale].vehicle, { vehicle: v.text[locale].name }) : messages[locale].general);

  /** Fresh texts for a layout, language and vehicle. */
  const copyFor = (layout: LayoutKey, locale: Locale, v: StudioVehicle | null) => {
    const base = LAYOUT_COPY[layout][locale];
    // Without a vehicle, layouts that name one use the general headline.
    const source = !v && base.headline.includes("{vehicle}") ? LAYOUT_COPY.editorial[locale] : base;
    const put = (x: string) => fmt(x, { vehicle: v?.text[locale].name ?? "" });
    const headline = put(source.headline);
    const text = put(source.text);
    return { headline, text, cta: base.cta, caption: [headline, text, `${base.cta}: ${waUrl(locale, v)}`].filter(Boolean).join("\n\n") };
  };

  const [vehicleId, setVehicleId] = useState<string | null>(vehicles[0]?.id ?? null);
  const [design, setDesign] = useState<Design>(() => ({
    layout: "showcase",
    format: "portrait",
    locale: "tr",
    imageId: vehicles[0]?.images[0]?.id ?? null,
    ...copyFor("showcase", "tr", vehicles[0] ?? null),
    showSpecs: false,
    focusX: 50,
    focusY: 60,
    zoom: 1,
  }));
  const [campaignId, setCampaignId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [removing, setRemoving] = useState(false);
  const [pending, start] = useTransition();

  const vehicle = vehicles.find((v) => v.id === vehicleId) ?? null;
  const image = vehicle?.images.find((i) => i.id === design.imageId) ?? null;
  const size = FORMATS[design.format];
  const usesPhoto = design.layout !== "inquiry";
  const missingText = !design.headline.trim();
  const link = waUrl(design.locale, vehicle);

  const patch = (p: Partial<Design>) => setDesign((d) => ({ ...d, ...p }));

  const change = (p: { layout?: LayoutKey; locale?: Locale }) => {
    const next = { layout: p.layout ?? design.layout, locale: p.locale ?? design.locale };
    patch({ ...next, ...copyFor(next.layout, next.locale, vehicle) });
  };
  const pickVehicle = (id: string) => {
    const v = vehicles.find((x) => x.id === id) ?? null;
    setVehicleId(v?.id ?? null);
    patch({ imageId: v?.images[0]?.id ?? null, focusX: 50, focusY: 60, zoom: 1, ...copyFor(design.layout, design.locale, v) });
  };
  const applyPreset = (p: CampaignPreset) => {
    const v = vehicles.find((x) => x.slug === p.vehicleSlug) ?? vehicle;
    setVehicleId(v?.id ?? null);
    setCampaignId(null);
    setName(p.name);
    patch({ locale: "tr", layout: p.layout, headline: p.headline, text: p.text, cta: p.cta, caption: p.caption, imageId: v?.images[0]?.id ?? null, focusX: 50, focusY: 60, zoom: 1 });
  };
  const openCampaign = (id: string) => {
    const c = campaigns.find((x) => x.id === id);
    setCampaignId(c?.id ?? null);
    setName(c?.name ?? "");
    if (!c) return;
    setVehicleId(c.vehicle_id);
    const v = vehicles.find((x) => x.id === c.vehicle_id);
    // The saved photo may have been deleted since.
    setDesign({ ...c.design, imageId: v?.images.some((i) => i.id === c.design.imageId) ? c.design.imageId : (v?.images[0]?.id ?? null) });
  };

  const text = vehicle?.text[design.locale];
  const input = useMemo(
    () => ({ design, vehicleName: text?.name ?? null, specs: text?.specs ?? [], phone, photoUrl: image?.url ?? null }),
    [design, text, phone, image?.url],
  );

  useEffect(() => {
    let stale = false;
    (async () => {
      try {
        const [logo, photo] = await Promise.all([
          loadImage(LOGO_SRC),
          input.photoUrl ? loadImage(input.photoUrl) : null,
          loadDesignFonts(`${input.design.headline}${input.design.text}${input.design.cta}${input.vehicleName ?? ""}${input.specs.map((x) => x.label + x.value).join("")}`, input.design.locale === "ar"),
        ]);
        if (stale || !canvas.current) return;
        renderDesign(canvas.current, { ...input, logo, photo });
        setStatus("ready");
      } catch (e) {
        console.error(e);
        if (!stale) setStatus("error");
      }
    })();
    return () => {
      stale = true;
    };
  }, [input]);

  const download = (type: "image/png" | "image/jpeg") => {
    canvas.current?.toBlob(
      (blob) => {
        if (!blob) {
          toast.error(t.common.error);
          return;
        }
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = ["fumes", vehicle?.slug, design.layout, design.format, design.locale].filter(Boolean).join("-") + (type === "image/png" ? ".png" : ".jpg");
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
        toast.success(s.exported);
      },
      type,
      0.92,
    );
  };

  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(s.copied);
    } catch {
      toast.error(t.common.error);
    }
  };

  const save = () =>
    start(async () => {
      const res = await saveCampaign(campaignId, { name, vehicle_id: vehicleId, design });
      if (!res.ok) {
        toast.error(actionErrorMessage(t, res.error));
        return;
      }
      setCampaignId(res.data!.id);
      toast.success(s.saved);
      router.refresh();
    });
  const remove = () =>
    start(async () => {
      const res = await deleteCampaign(campaignId!);
      setRemoving(false);
      if (!res.ok) {
        toast.error(actionErrorMessage(t, res.error));
        return;
      }
      openCampaign("");
      toast.success(s.deleted);
      router.refresh();
    });

  const slider = (id: "focusX" | "focusY" | "zoom", label: string, min: number, max: number, step: number) => (
    <Field label={label} htmlFor={id}>
      <input id={id} type="range" dir="ltr" min={min} max={max} step={step} value={design[id]} onChange={(e) => patch({ [id]: Number(e.target.value) })} className="h-11 w-full accent-gold" />
    </Field>
  );
  const contentDir = design.locale === "ar" ? "rtl" : "ltr";

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
      <div className="order-2 space-y-6 xl:order-1">
        <Card title={s.start}>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label={s.vehicle} htmlFor="studio-vehicle">
              <Select id="studio-vehicle" value={vehicleId ?? ""} onChange={(e) => pickVehicle(e.target.value)}>
                {vehicles.map((v) => <option key={v.id} value={v.id}>{v.text[design.locale].name}</option>)}
                <option value="">{s.noVehicle}</option>
              </Select>
            </Field>
            <Field label={s.language} htmlFor="studio-locale">
              <Select id="studio-locale" value={design.locale} onChange={(e) => change({ locale: e.target.value as Locale })}>
                {locales.map((l) => <option key={l} value={l}>{t.locales[l]}</option>)}
              </Select>
            </Field>
            <Field label={s.format} htmlFor="studio-format">
              <Select id="studio-format" value={design.format} onChange={(e) => patch({ format: e.target.value as FormatKey })}>
                {FORMAT_KEYS.map((f) => <option key={f} value={f}>{`${s.formats[f]} (${FORMATS[f].width} × ${FORMATS[f].height})`}</option>)}
              </Select>
            </Field>
            {CAMPAIGN_PRESETS.length > 0 && (
              <Field label={s.preset} htmlFor="studio-preset" hint={s.presetHint}>
                <Select id="studio-preset" value="" onChange={(e) => { const p = CAMPAIGN_PRESETS.find((x) => x.id === e.target.value); if (p) applyPreset(p); }}>
                  <option value="">{s.choose}</option>
                  {CAMPAIGN_PRESETS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </Select>
              </Field>
            )}
          </div>
          <fieldset className="mt-6">
            <legend className="mb-2 text-sm font-medium">{s.layout}</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {LAYOUT_KEYS.map((l) => (
                <button key={l} type="button" data-layout={l} aria-pressed={design.layout === l} onClick={() => change({ layout: l })}
                  className={cn("min-h-11 rounded-xs border px-3 py-2 text-sm font-semibold transition-colors", design.layout === l ? "border-ivory bg-ivory text-ink" : "border-ivory/20 hover:border-ivory/60")}>
                  {s.layouts[l]}
                </button>
              ))}
            </div>
            {design.layout === "offer" && <p className="mt-3 text-sm text-steel">{s.offerHint}</p>}
          </fieldset>
        </Card>

        <Card title={s.texts} description={s.textsHint}>
          <div className="space-y-5">
            <Field label={s.headline} htmlFor="studio-headline" error={missingText ? s.headlineRequired : undefined}>
              <Input id="studio-headline" dir={contentDir} maxLength={90} value={design.headline} onChange={(e) => patch({ headline: e.target.value })} />
            </Field>
            <Field label={s.text} htmlFor="studio-text" optional={t.common.optional}>
              <Textarea id="studio-text" dir={contentDir} rows={3} maxLength={220} value={design.text} onChange={(e) => patch({ text: e.target.value })} />
            </Field>
            <Field label={s.cta} htmlFor="studio-cta">
              <Input id="studio-cta" dir={contentDir} maxLength={60} value={design.cta} onChange={(e) => patch({ cta: e.target.value })} />
            </Field>
            {design.layout !== "specs" && (
              <Toggle id="studio-specs" checked={design.showSpecs} onChange={(v) => patch({ showSpecs: v })} label={s.showSpecs} hint={s.showSpecsHint} />
            )}
          </div>
        </Card>

        {usesPhoto && (
          <Card title={s.photo}>
            {vehicle?.images.length ? (
              <>
                <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                  {vehicle.images.map((i, n) => (
                    <li key={i.id}>
                      <button type="button" aria-label={`${s.photo} ${n + 1}`} aria-pressed={design.imageId === i.id} onClick={() => patch({ imageId: i.id })}
                        className={cn("block w-full border-2", design.imageId === i.id ? "border-gold" : "border-transparent opacity-60 hover:opacity-100")}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`/_next/image?url=${encodeURIComponent(i.url)}&w=384&q=70`} alt="" className="aspect-video w-full object-cover" />
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="mt-5 grid gap-5 sm:grid-cols-3">
                  {slider("focusX", s.focusX, 0, 100, 1)}
                  {slider("focusY", s.focusY, 0, 100, 1)}
                  {slider("zoom", s.zoom, 1, 2.5, 0.05)}
                </div>
              </>
            ) : (
              <p className="text-sm text-steel">{s.noPhotos}</p>
            )}
            <p className="mt-5 border-t border-ivory/10 pt-4 text-xs leading-relaxed text-steel">
              {imageProvider ? fmt(s.aiConnected, { name: imageProvider }) : s.aiNotConnected}
            </p>
          </Card>
        )}

        <Card title={s.caption}>
          <div className="space-y-5">
            <Field label={s.captionLabel} htmlFor="studio-caption">
              <Textarea id="studio-caption" dir={contentDir} rows={7} maxLength={2200} value={design.caption} onChange={(e) => patch({ caption: e.target.value })} />
            </Field>
            <Button type="button" variant="outline" size="sm" onClick={() => copy(design.caption)}><Copy className="size-4" /> {s.copyCaption}</Button>
            <Field label={s.link} htmlFor="studio-link">
              <Input id="studio-link" dir="ltr" readOnly value={link} />
            </Field>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => copy(link)}><Copy className="size-4" /> {s.copyLink}</Button>
              <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-2 px-3 text-sm font-semibold text-steel hover:text-ivory"><ExternalLink className="size-4" /> {s.testLink}</a>
            </div>
          </div>
        </Card>
      </div>

      <div className="order-1 space-y-4 xl:sticky xl:top-8 xl:order-2">
        <div className="relative flex justify-center border border-ivory/10 bg-graphite p-4">
          <canvas ref={canvas} role="img" aria-label={`${s.preview}: ${design.headline}`} data-status={status} className="h-auto max-h-[70vh] w-auto max-w-full" style={{ aspectRatio: `${size.width} / ${size.height}` }} />
          {status === "loading" && <LoaderCircle className="absolute top-1/2 left-1/2 size-6 animate-spin" />}
        </div>
        {status === "error" && <p role="alert" className="text-sm text-danger">{s.previewError}</p>}
        <div className="grid grid-cols-2 gap-2">
          <Button type="button" disabled={status !== "ready" || missingText} onClick={() => download("image/png")}><Download className="size-4" /> PNG</Button>
          <Button type="button" variant="outline" disabled={status !== "ready" || missingText} onClick={() => download("image/jpeg")}><Download className="size-4" /> JPG</Button>
        </div>
        {canSave && (
          <Card title={s.savedDesigns}>
            <div className="space-y-4">
              {campaigns.length > 0 && (
                <Field label={s.open} htmlFor="studio-open">
                  <Select id="studio-open" value={campaignId ?? ""} onChange={(e) => openCampaign(e.target.value)}>
                    <option value="">{s.newDesign}</option>
                    {campaigns.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </Select>
                </Field>
              )}
              <Field label={s.name} htmlFor="studio-name">
                <Input id="studio-name" maxLength={120} value={name} onChange={(e) => setName(e.target.value)} />
              </Field>
              <div className="flex gap-2">
                <Button type="button" variant="dark" className="flex-1" disabled={pending || !name.trim()} onClick={save}><Save className="size-4" /> {pending ? t.common.saving : t.common.save}</Button>
                {campaignId && (
                  <Button type="button" variant="outline" aria-label={t.common.delete} disabled={pending} onClick={() => setRemoving(true)} className="px-3"><Trash2 className="size-4" /></Button>
                )}
              </div>
            </div>
          </Card>
        )}
      </div>

      <ConfirmDialog open={removing} title={s.deleteTitle} text={fmt(s.deleteText, { name })} confirmLabel={t.common.delete} cancelLabel={t.common.cancel}
        busy={pending} busyLabel={t.common.deleting} onConfirm={remove} onCancel={() => setRemoving(false)} />
    </div>
  );
}
