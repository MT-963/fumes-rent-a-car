"use client";
import Image from "next/image";
import { useRef, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ImagePlus, LoaderCircle, Trash2 } from "lucide-react";
import { deleteSiteAsset, saveSetting } from "@/app/admin/_actions/content";
import type { SettingKey, SiteSettings } from "@/content/types";
import { uploadToStorage, validateImageFile } from "@/lib/admin/image-upload";
import { STORAGE_BUCKETS, storagePublicUrl } from "@/lib/supabase/env";
import { locales } from "@/lib/i18n/config";
import { Button } from "@/components/ui/button";
import { Card, Field, Input, Select, Textarea, Toggle } from "./ui";
import { activeServices } from "@/lib/inquiry/services";
import { actionErrorMessage, fmt, useAdmin } from "./admin-context";

/** Today in Türkiye, as YYYY-MM-DD. */
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(new Date());

export function SettingsForm({ settings, googleConnected, serviceNames, cars }: { settings: SiteSettings; googleConnected: boolean; serviceNames: Record<string, string>; cars: { slug: string; name: string }[] }) {
  const { t } = useAdmin();
  const router = useRouter();
  const [s, setS] = useState<SiteSettings>(settings);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<SettingKey | null>(null);
  const [, start] = useTransition();

  const patch = <K extends SettingKey>(key: K, value: Partial<SiteSettings[K]>) =>
    setS((prev) => ({ ...prev, [key]: { ...prev[key], ...value } }));

  /** Both fields empty removes the car, so the website says nothing about its luggage space. */
  const setBags = (slug: string, size: "large" | "small", value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 2);
    const { [slug]: old, ...others } = s.inquiry.luggage;
    const next = { large: old?.large ?? 0, small: old?.small ?? 0, [size]: Math.min(20, Number(digits)) };
    patch("inquiry", { luggage: next.large || next.small ? { ...others, [slug]: next } : others });
  };

  const save = (key: SettingKey, value = s[key]) => {
    setSaving(key);
    start(async () => {
      const res = await saveSetting(key, value);
      setSaving(null);
      if (res.ok) {
        setErrors({});
        toast.success(t.settings.saved);
        router.refresh();
      } else {
        const e: Record<string, string> = {};
        for (const [k, msgs] of Object.entries(res.fieldErrors ?? {})) e[`${key}.${k}`] = msgs[0];
        setErrors(e);
        toast.error(actionErrorMessage(t, res.error));
      }
    });
  };

  const saveBar = (k: SettingKey) => (
    <div className="mt-6 flex justify-end border-t border-ivory/8 pt-5">
      <Button type="button" variant="dark" onClick={() => save(k)} disabled={saving !== null}>
        {saving === k ? t.common.saving : t.common.save}
      </Button>
    </div>
  );

  const err = (k: string) => errors[k];

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <Card id="general" title={t.settings.general}>
        <div className="space-y-5">
          <Field label={t.settings.companyName} htmlFor="companyName" error={err("general.companyName")}>
            <Input id="companyName" value={s.general.companyName} onChange={(e) => patch("general", { companyName: e.target.value })} maxLength={80} />
          </Field>
          <Field label={t.settings.defaultLocale} htmlFor="defaultLocale">
            <Select id="defaultLocale" value={s.general.defaultLocale} onChange={(e) => patch("general", { defaultLocale: e.target.value as "tr" })}>
              {locales.map((l) => <option key={l} value={l}>{t.locales[l]}</option>)}
            </Select>
          </Field>
          <AssetField label={t.settings.logo} hint={t.settings.logoHint} prefix="logo" maxSize={800} contain
            path={s.general.logoPath}
            onChange={(path, old) => { const next = { ...s.general, logoPath: path }; patch("general", { logoPath: path }); saveAndCleanup("general", next, old); }} />
          <AssetField label={t.settings.heroImage} hint={t.settings.heroHint} prefix="hero" maxSize={2800}
            path={s.general.heroImagePath}
            onChange={(path, old) => { const next = { ...s.general, heroImagePath: path }; patch("general", { heroImagePath: path }); saveAndCleanup("general", next, old); }} />
        </div>
        {saveBar("general")}
      </Card>

      <Card id="contact" title={t.settings.contact}>
        <div className="space-y-5">
          <Field label={t.settings.whatsapp} htmlFor="wa" hint={t.settings.whatsappHint} error={err("contact.whatsappNumber")}>
            <Input id="wa" dir="ltr" inputMode="numeric" value={s.contact.whatsappNumber} onChange={(e) => patch("contact", { whatsappNumber: e.target.value.replace(/[^\d]/g, "") })} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label={t.settings.phone} htmlFor="phone" optional={t.common.optional}>
              <Input id="phone" dir="ltr" value={s.contact.phone} onChange={(e) => patch("contact", { phone: e.target.value })} maxLength={40} />
            </Field>
            <Field label={t.settings.email} htmlFor="email" optional={t.common.optional} error={err("contact.email")}>
              <Input id="email" type="email" dir="ltr" value={s.contact.email} onChange={(e) => patch("contact", { email: e.target.value })} />
            </Field>
          </div>
          <Field label={t.settings.address} htmlFor="address" optional={t.common.optional}>
            <Textarea id="address" rows={2} value={s.contact.address} onChange={(e) => patch("contact", { address: e.target.value })} maxLength={300} />
          </Field>
          <Field label={t.settings.mapUrl} htmlFor="map" optional={t.common.optional} error={err("contact.mapUrl")}>
            <Input id="map" type="url" dir="ltr" value={s.contact.mapUrl} onChange={(e) => patch("contact", { mapUrl: e.target.value })} placeholder="https://" />
          </Field>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">{t.settings.workingHours} <span className="text-xs text-steel">({t.common.optional})</span></legend>
            <div className="grid gap-3">
              {locales.map((l) => (
                <Input key={l} aria-label={`${t.settings.workingHours} ${l.toUpperCase()}`} placeholder={t.locales[l]} dir={l === "ar" ? "rtl" : "ltr"}
                  value={s.contact.workingHours[l]} maxLength={160}
                  onChange={(e) => patch("contact", { workingHours: { ...s.contact.workingHours, [l]: e.target.value } })} />
              ))}
            </div>
          </fieldset>
        </div>
        {saveBar("contact")}
      </Card>

      <Card id="social" title={t.settings.social} description={t.settings.socialHint}>
        <div className="grid gap-5 sm:grid-cols-2">
          {(Object.keys(s.social) as (keyof SiteSettings["social"])[]).map((k) => (
            <Field key={k} label={k === "x" ? "X (Twitter)" : k[0].toUpperCase() + k.slice(1)} htmlFor={`social-${k}`} error={err(`social.${k}`)}>
              <Input id={`social-${k}`} type="url" dir="ltr" placeholder="https://" value={s.social[k]} onChange={(e) => patch("social", { [k]: e.target.value })} />
            </Field>
          ))}
        </div>
        {saveBar("social")}
      </Card>

      <Card id="google-rating" title={t.settings.googleRating} description={googleConnected ? t.cms.google.auto : t.settings.googleRatingHint}>
        <div className="space-y-5">
          <Toggle id="google-rating-enabled" label={t.settings.googleRatingShow} checked={s.reviews.enabled} onChange={(enabled) => patch("reviews", { enabled })} />
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label={t.settings.googleRatingValue} htmlFor="google-rating-value" error={err("reviews.rating")}>
              <Input id="google-rating-value" disabled={googleConnected} type="number" dir="ltr" min={1} max={5} step={0.1} value={s.reviews.rating || ""} onChange={(e) => patch("reviews", { rating: Number(e.target.value), asOf: today() })} />
            </Field>
            <Field label={t.settings.googleRatingCount} htmlFor="google-rating-count" error={err("reviews.count")}>
              <Input id="google-rating-count" disabled={googleConnected} type="number" dir="ltr" min={1} step={1} value={s.reviews.count || ""} onChange={(e) => patch("reviews", { count: Number(e.target.value), asOf: today() })} />
            </Field>
          </div>
          <Field label={t.settings.googleRatingUrl} htmlFor="google-rating-url" error={err("reviews.url")}>
            <Input id="google-rating-url" type="url" dir="ltr" placeholder="https://" value={s.reviews.url} onChange={(e) => patch("reviews", { url: e.target.value })} />
          </Field>
        </div>
        {saveBar("reviews")}
      </Card>

      <Card id="inquiry" title={t.settings.inquiry} description={t.settings.inquiryHint}>
        <div className="space-y-5">
          {activeServices().filter((x) => !x.follows).map((x) => (
            <Toggle key={x.id} id={`service-${x.id}`} label={serviceNames[x.id]} checked={!s.inquiry.disabledServices.includes(x.id)}
              onChange={(on) => patch("inquiry", { disabledServices: on ? s.inquiry.disabledServices.filter((y) => y !== x.id) : [...s.inquiry.disabledServices, x.id] })} />
          ))}
          {cars.length > 0 && (
            <fieldset className="border-t border-ivory/8 pt-5">
              <legend className="sr-only">{t.settings.bags}</legend>
              <p className="text-sm font-medium" aria-hidden>{t.settings.bags}</p>
              <p className="mt-1 text-xs text-steel">{t.settings.bagsHint}</p>
              <ul className="mt-4 space-y-3">
                {cars.map((c) => (
                  <li key={c.slug} className="flex flex-wrap items-end justify-between gap-3">
                    <span className="min-w-40 flex-1 pb-2.5 text-sm"><bdi>{c.name}</bdi></span>
                    {(["large", "small"] as const).map((size) => (
                      <label key={size} className="w-20 text-xs text-steel">{size === "large" ? t.settings.bagsLarge : t.settings.bagsSmall}
                        <Input id={`bags-${c.slug}-${size}`} inputMode="numeric" className="mt-1" aria-label={`${c.name}: ${size === "large" ? t.settings.bagsLarge : t.settings.bagsSmall}`}
                          value={s.inquiry.luggage[c.slug] ? String(s.inquiry.luggage[c.slug][size]) : ""} onChange={(e) => setBags(c.slug, size, e.target.value)} />
                      </label>
                    ))}
                  </li>
                ))}
              </ul>
            </fieldset>
          )}
        </div>
        {saveBar("inquiry")}
      </Card>

      <Card id="seo" title={t.settings.seo}>
        <div className="space-y-5">
          <Field label={t.settings.siteUrl} htmlFor="siteUrl" hint={t.settings.siteUrlHint} error={err("seo.siteUrl")}>
            <Input id="siteUrl" type="url" dir="ltr" placeholder="https://" value={s.seo.siteUrl} onChange={(e) => patch("seo", { siteUrl: e.target.value })} />
          </Field>
          {locales.map((l) => (
            <div key={l} className="space-y-3 rounded-xs border border-ivory/10 p-4" dir={l === "ar" ? "rtl" : "ltr"}>
              <p className="text-xs font-semibold text-steel">{t.locales[l]}</p>
              <Field label={`${t.settings.seoTitle} (${s.seo.title[l].length}/70)`} htmlFor={`seo-title-${l}`}>
                <Input id={`seo-title-${l}`} maxLength={70} value={s.seo.title[l]} onChange={(e) => patch("seo", { title: { ...s.seo.title, [l]: e.target.value } })} />
              </Field>
              <Field label={`${t.settings.seoDescription} (${s.seo.description[l].length}/170)`} htmlFor={`seo-desc-${l}`}>
                <Textarea id={`seo-desc-${l}`} rows={2} maxLength={170} value={s.seo.description[l]} onChange={(e) => patch("seo", { description: { ...s.seo.description, [l]: e.target.value } })} />
              </Field>
            </div>
          ))}
          <AssetField label={t.settings.ogImage} hint={t.settings.ogHint} prefix="og" maxSize={1600}
            path={s.seo.ogImagePath}
            onChange={(path, old) => { const next = { ...s.seo, ogImagePath: path }; patch("seo", { ogImagePath: path }); saveAndCleanup("seo", next, old); }} />
        </div>
        {saveBar("seo")}
      </Card>
    </div>
  );

  /** Persist an asset change right away and remove the replaced file. */
  function saveAndCleanup(key: SettingKey, value: SiteSettings[SettingKey], oldPath: string | null) {
    setSaving(key);
    start(async () => {
      const res = await saveSetting(key, value);
      setSaving(null);
      if (res.ok) {
        if (oldPath) await deleteSiteAsset(oldPath);
        toast.success(t.settings.saved);
        router.refresh();
      } else toast.error(actionErrorMessage(t, res.error));
    });
  }
}

function AssetField({ label, hint, path, prefix, maxSize, contain, onChange }: {
  label: string; hint: string; path: string | null; prefix: string; maxSize: number; contain?: boolean;
  onChange: (path: string | null, oldPath: string | null) => void;
}) {
  const { t } = useAdmin();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const url = storagePublicUrl(STORAGE_BUCKETS.assets, path);

  const onFile = async (file?: File) => {
    if (!file) return;
    const problem = validateImageFile(file);
    if (problem) return toast.error(fmt(t.images[problem.kind], { file: problem.file }));
    setBusy(true);
    try {
      const res = await uploadToStorage(STORAGE_BUCKETS.assets, "branding", file, { maxSize, prefix: `${prefix}-` });
      onChange(res.path, path);
    } catch (e) {
      console.error(e);
      toast.error(t.common.error);
    } finally {
      setBusy(false);
    }
  };

  let preview: ReactNode = <ImagePlus className="size-6 stroke-[1.4] text-ivory/40" />;
  if (url) preview = <Image src={url} alt="" fill sizes="200px" className={contain ? "object-contain p-3" : "object-cover"} />;

  return (
    <Field label={label} hint={hint}>
      <div className="flex items-center gap-4">
        <div className="relative flex h-20 w-32 shrink-0 items-center justify-center overflow-hidden rounded-xs bg-graphite">
          {busy ? <LoaderCircle className="size-5 animate-spin text-ivory/60" /> : preview}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => input.current?.click()}>
            {url ? t.settings.replace : t.settings.upload}
          </Button>
          {url && (
            <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => onChange(null, path)} className="text-danger">
              <Trash2 className="size-4" /> {t.settings.remove}
            </Button>
          )}
        </div>
        <input ref={input} type="file" hidden accept="image/jpeg,image/png,image/webp,image/avif"
          onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
    </Field>
  );
}
