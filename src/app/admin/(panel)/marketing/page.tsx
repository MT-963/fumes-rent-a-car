import { requireAdmin } from "@/lib/admin/auth";
import { isMissingTable } from "@/lib/admin/categories";
import { getAdminDictionary } from "@/lib/i18n/admin";
import { getDictionary } from "@/lib/i18n";
import { fmt } from "@/lib/i18n/format";
import { locales, type Locale } from "@/lib/i18n/config";
import { getCategoryNames, getSiteSettings } from "@/lib/data/public";
import { getImageProvider } from "@/lib/marketing/image-provider";
import { designSchema, type Campaign } from "@/lib/marketing/types";
import { STORAGE_BUCKETS, storagePublicUrl } from "@/lib/supabase/env";
import { MigrationNotice, PageHeader } from "@/components/admin/ui";
import { MarketingStudio, type StudioText, type StudioVehicle } from "@/components/admin/studio/marketing-studio";

export const metadata = { title: "Marketing Studio" };

export default async function MarketingPage() {
  const { supabase } = await requireAdmin();
  const { t } = await getAdminDictionary();
  const [vehiclesRes, campaignsRes, settings, ...categoryNames] = await Promise.all([
    supabase
      .from("vehicles")
      .select("*, vehicle_translations(locale, name), vehicle_images(id, storage_path, is_primary, display_order)")
      .order("display_order"),
    supabase.from("marketing_campaigns").select("id, name, vehicle_id, design, updated_at").order("updated_at", { ascending: false }).limit(100),
    getSiteSettings(),
    ...locales.map((l) => getCategoryNames(l)),
  ]);
  if (vehiclesRes.error) throw new Error(vehiclesRes.error.message);
  const storageReady = !isMissingTable(campaignsRes.error?.code);
  if (campaignsRes.error && storageReady) throw new Error(campaignsRes.error.message);

  // Names and specifications in all three languages; empty fields stay out of the design.
  const text = (v: (typeof vehiclesRes.data)[number], l: Locale): StudioText => {
    const dict = getDictionary(l);
    const categories = categoryNames[locales.indexOf(l)];
    const specs = [
      v.model_year != null && { label: dict.vehicle.year, value: String(v.model_year) },
      v.transmission && { label: dict.vehicle.transmission, value: dict.transmissions[v.transmission as keyof typeof dict.transmissions] },
      v.fuel_type && { label: dict.vehicle.fuel, value: dict.fuels[v.fuel_type as keyof typeof dict.fuels] },
      v.passenger_capacity != null && { label: dict.vehicle.passengers, value: fmt(dict.vehicle.passengersValue, { n: v.passenger_capacity }) },
      v.category && categories[v.category] && { label: dict.vehicle.category, value: categories[v.category] },
      v.luggage_capacity != null && { label: dict.vehicle.luggage, value: fmt(dict.vehicle.luggageValue, { n: v.luggage_capacity }) },
    ].filter(Boolean) as StudioText["specs"];
    return { name: v.vehicle_translations.find((x) => x.locale === l)?.name || `${v.brand} ${v.model}`, specs };
  };

  const vehicles: StudioVehicle[] = vehiclesRes.data.map((v) => ({
    id: v.id,
    slug: v.slug,
    text: Object.fromEntries(locales.map((l) => [l, text(v, l)])) as StudioVehicle["text"],
    images: [...v.vehicle_images]
      .sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.display_order - b.display_order)
      .map((i) => ({ id: i.id, url: storagePublicUrl(STORAGE_BUCKETS.vehicles, i.storage_path)! })),
  }));
  const campaigns = (campaignsRes.data ?? []).flatMap((c): Campaign[] => {
    const design = designSchema.safeParse(c.design);
    return design.success ? [{ ...c, design: design.data }] : [];
  });

  return (
    <>
      <PageHeader title={t.studio.title} subtitle={t.studio.subtitle} />
      {!storageReady && <div className="mb-6"><MigrationNotice text={t.studio.saveNeedsMigration} /></div>}
      <MarketingStudio
        vehicles={vehicles}
        campaigns={campaigns}
        canSave={storageReady}
        whatsappNumber={settings.contact.whatsappNumber}
        phone={settings.contact.phone || `+${settings.contact.whatsappNumber}`}
        messages={Object.fromEntries(locales.map((l) => [l, { general: getDictionary(l).whatsapp.general as string, vehicle: getDictionary(l).whatsapp.vehicle as string }])) as Record<Locale, { general: string; vehicle: string }>}
        imageProvider={getImageProvider()?.name ?? null}
      />
    </>
  );
}
