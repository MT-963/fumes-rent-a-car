import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { categoryOptions } from "@/lib/admin/categories";
import { getAdminDictionary } from "@/lib/i18n/admin";
import { getDictionary } from "@/lib/i18n";
import { locales, type Locale } from "@/lib/i18n/config";
import { STORAGE_BUCKETS, storagePublicUrl } from "@/lib/supabase/env";
import { Badge, Card, PageHeader } from "@/components/admin/ui";
import { VehicleForm } from "@/components/admin/vehicle-form";
import type { VehicleFormInitial } from "@/lib/admin/vehicle-form-state";
import { ImageManager } from "@/components/admin/image-manager";
import { buttonClasses } from "@/components/ui/button";

export const metadata = { title: "Edit vehicle" };

export default async function EditVehiclePage({ params }: PageProps<"/admin/vehicles/[id]">) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const { supabase } = await requireAdmin();
  const { t, locale } = await getAdminDictionary();
  const site = getDictionary(locale);
  const categories = await categoryOptions(supabase, locale);

  const { data: v } = await supabase
    .from("vehicles")
    .select("*, vehicle_translations(locale, name, description, features), vehicle_images(id, storage_path, is_primary, display_order)")
    .eq("id", id)
    .maybeSingle();
  if (!v) notFound();

  const s = (n: number | null) => (n == null ? "" : String(n));
  const translations = Object.fromEntries(
    locales.map((l) => {
      const tr = v.vehicle_translations.find((x) => x.locale === l);
      return [l, { name: tr?.name ?? "", description: tr?.description ?? "", features: (tr?.features ?? []).join("\n") }];
    }),
  ) as VehicleFormInitial["translations"];

  const initial: VehicleFormInitial = {
    brand: v.brand,
    model: v.model,
    slug: v.slug,
    model_year: s(v.model_year),
    category: v.category ?? "",
    availability: v.availability ?? "",
    transmission: v.transmission ?? "",
    fuel_type: v.fuel_type ?? "",
    passenger_capacity: s(v.passenger_capacity),
    doors: s(v.doors),
    luggage_capacity: s(v.luggage_capacity),
    air_conditioning: v.air_conditioning == null ? "" : v.air_conditioning ? "yes" : "no",
    daily_price: v.daily_price == null ? "" : String(v.daily_price),
    currency: v.currency,
    show_price: v.show_price,
    is_active: v.is_active,
    is_featured: v.is_featured,
    display_order: String(v.display_order),
    translations,
  };
  const images = [...v.vehicle_images]
    .sort((a, b) => a.display_order - b.display_order)
    .map((i) => ({ id: i.id, url: storagePublicUrl(STORAGE_BUCKETS.vehicles, i.storage_path)!, isPrimary: i.is_primary }));

  return (
    <>
      <Link href="/admin/vehicles" className="mb-4 inline-flex items-center gap-2 text-sm text-steel hover:text-ivory">
        <ArrowLeft className="flip-rtl size-4" /> {t.vehicles.title}
      </Link>
      <PageHeader
        title={`${v.brand} ${v.model}`}
        subtitle={t.form.editTitle}
        actions={
          <>
            <Badge tone={v.is_active ? "success" : "muted"}>{v.is_active ? t.common.active : t.common.hidden}</Badge>
            {v.is_active && (
              <a href={`/${locale as Locale}/vehicles/${v.slug}`} target="_blank" rel="noopener" className={buttonClasses("outline", "sm")}>
                <ExternalLink className="size-4" /> {t.nav.viewSite}
              </a>
            )}
          </>
        }
      />
      <Card title={t.images.title} description={t.images.hint} className="mb-6" id="images">
        <ImageManager vehicleId={v.id} images={images} />
      </Card>
      <VehicleForm key={v.updated_at} id={v.id} initial={initial} site={site} categories={categories} hasAvailability={"availability" in v} />
    </>
  );
}
