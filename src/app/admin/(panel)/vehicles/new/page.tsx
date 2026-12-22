import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { categoryOptions } from "@/lib/admin/categories";
import { getAdminDictionary } from "@/lib/i18n/admin";
import { getDictionary } from "@/lib/i18n";
import { PageHeader } from "@/components/admin/ui";
import { VehicleForm } from "@/components/admin/vehicle-form";
import { emptyVehicleForm } from "@/lib/admin/vehicle-form-state";

export const metadata = { title: "New vehicle" };

export default async function NewVehiclePage() {
  const { supabase } = await requireAdmin();
  const { t, locale } = await getAdminDictionary();
  const site = getDictionary(locale);
  const [categories, availability] = await Promise.all([
    categoryOptions(supabase, locale),
    supabase.from("vehicles").select("availability").limit(1),
  ]);
  const { data: last } = await supabase.from("vehicles").select("display_order").order("display_order", { ascending: false }).limit(1).maybeSingle();
  return (
    <>
      <Link href="/admin/vehicles" className="mb-4 inline-flex items-center gap-2 text-sm text-steel hover:text-ivory">
        <ArrowLeft className="flip-rtl size-4" /> {t.vehicles.title}
      </Link>
      <PageHeader title={t.form.newTitle} />
      <VehicleForm id={null} initial={emptyVehicleForm((last?.display_order ?? 0) + 1)} site={site} categories={categories} hasAvailability={!availability.error} />
    </>
  );
}
