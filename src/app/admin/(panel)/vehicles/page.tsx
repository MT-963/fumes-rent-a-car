import Image from "next/image";
import Link from "next/link";
import { CarFront, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { getAdminDictionary } from "@/lib/i18n/admin";
import { categoryOptions } from "@/lib/admin/categories";
import { fmt, formatPrice } from "@/lib/i18n/format";
import { vehicleImageUrl } from "@/lib/supabase/env";
import { Badge, PageHeader } from "@/components/admin/ui";
import { VehicleRowActions } from "@/components/admin/vehicle-row-actions";
import { VehicleFilters } from "@/components/admin/vehicle-filters";
import { buttonClasses } from "@/components/ui/button";

export const metadata = { title: "Vehicles" };
const PAGE_SIZE = 10;

export default async function AdminVehiclesPage({ searchParams }: PageProps<"/admin/vehicles">) {
  const { supabase } = await requireAdmin();
  const { t, locale } = await getAdminDictionary();
  const categories = new Map((await categoryOptions(supabase, locale)).map((c) => [c.value, c.label]));
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 80) : "";
  const status = sp.status === "active" || sp.status === "hidden" ? sp.status : "";
  const featured = sp.featured === "1";
  const page = Math.max(1, Number(sp.page) || 1);

  let query = supabase
    .from("vehicles")
    .select(
      "id, brand, model, slug, model_year, category, daily_price, currency, show_price, is_active, is_featured, display_order, vehicle_images(storage_path, is_primary)",
      { count: "exact" },
    )
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  if (q) {
    const safe = q.replace(/[%,()*\\]/g, " ");
    query = query.or(`brand.ilike.%${safe}%,model.ilike.%${safe}%,slug.ilike.%${safe}%`);
  }
  if (status) query = query.eq("is_active", status === "active");
  if (featured) query = query.eq("is_featured", true);

  const { data, count, error } = await query;
  if (error) throw new Error(error.message);
  const rows = data ?? [];
  const totalPages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));
  const filtered = Boolean(q || status || featured);
  const pageHref = (p: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (status) params.set("status", status);
    if (featured) params.set("featured", "1");
    if (p > 1) params.set("page", String(p));
    const s = params.toString();
    return s ? `/admin/vehicles?${s}` : "/admin/vehicles";
  };

  return (
    <>
      <PageHeader
        title={t.vehicles.title}
        subtitle={t.vehicles.subtitle}
        actions={
          <Link href="/admin/vehicles/new" className={buttonClasses("night", "md")}>
            <Plus className="size-4" /> {t.vehicles.add}
          </Link>
        }
      />
      <VehicleFilters q={q} status={status} featured={featured} />

      <div className="mt-4 overflow-hidden rounded-sm border border-coal/10 bg-white">
        {rows.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <CarFront className="mx-auto size-10 stroke-1 text-muted" />
            <p className="mt-4 text-sm text-muted">{filtered ? t.vehicles.emptyFiltered : t.vehicles.empty}</p>
            {!filtered && (
              <Link href="/admin/vehicles/new" className={buttonClasses("night", "sm", "mt-6")}>
                <Plus className="size-4" /> {t.vehicles.add}
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm max-md:block md:min-w-[760px]">
              <thead className="max-md:hidden border-b border-coal/10 bg-soft text-start text-xs font-semibold text-muted">
                <tr>
                  <th className="px-4 py-3 text-start">{t.vehicles.colVehicle}</th>
                  <th className="px-4 py-3 text-start">{t.vehicles.colYear}</th>
                  <th className="px-4 py-3 text-start">{t.vehicles.colCategory}</th>
                  <th className="px-4 py-3 text-start">{t.vehicles.colPrice}</th>
                  <th className="px-4 py-3 text-start">{t.vehicles.colStatus}</th>
                  <th className="px-4 py-3 text-end">{t.common.actions}</th>
                </tr>
              </thead>
              <tbody className="max-md:block divide-y divide-coal/8">
                {rows.map((v, i) => {
                  const img = v.vehicle_images.find((x) => x.is_primary) ?? v.vehicle_images[0];
                  const thumb = img ? vehicleImageUrl(img.storage_path) : null;
                  const name = `${v.brand} ${v.model}`;
                  return (
                    <tr key={v.id} className="hover:bg-soft max-md:flex max-md:flex-wrap max-md:items-center max-md:justify-between max-md:py-2">
                      <td className="px-4 py-3 max-md:w-full max-md:pb-1">
                        <Link href={`/admin/vehicles/${v.id}`} className="flex items-center gap-3">
                          <span className="relative flex h-11 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xs bg-mist text-coal/30">
                            {thumb ? <Image src={thumb} alt="" fill sizes="64px" className="object-cover" /> : <CarFront className="size-4" />}
                          </span>
                          <span className="min-w-0">
                            <span className="block font-medium hover:underline">{name}</span>
                            <span className="block text-xs text-muted" dir="ltr">/{v.slug} · {fmt(t.vehicles.photos, { n: v.vehicle_images.length })}</span>
                          </span>
                        </Link>
                      </td>
                      <td className="px-4 py-3 max-md:hidden" dir="ltr">{v.model_year ?? "—"}</td>
                      <td className="px-4 py-3 max-md:hidden">{(v.category && categories.get(v.category)) || "—"}</td>
                      <td className="px-4 py-3 max-md:hidden" dir="ltr">
                        {v.daily_price != null ? (
                          <span className={v.show_price ? "" : "text-muted line-through decoration-muted/40"}>
                            {formatPrice(Number(v.daily_price), v.currency, locale)}
                          </span>
                        ) : "—"}
                      </td>
                      <td className="px-4 py-3 max-md:py-0">
                        <span className="flex flex-wrap gap-1.5">
                          <Badge tone={v.is_active ? "success" : "muted"}>{v.is_active ? t.common.active : t.common.hidden}</Badge>
                          {v.is_featured && <Badge tone="gold">{t.common.featured}</Badge>}
                        </span>
                      </td>
                      <td className="px-4 py-3 max-md:ms-auto max-md:px-2 max-md:py-0">
                        <VehicleRowActions
                          id={v.id}
                          name={name}
                          isActive={v.is_active}
                          isFeatured={v.is_featured}
                          canMoveUp={!filtered && !(page === 1 && i === 0)}
                          canMoveDown={!filtered && !(page === totalPages && i === rows.length - 1)}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <nav className="mt-4 flex items-center justify-between text-sm" aria-label="Pagination">
          <span className="text-muted">{fmt(t.common.page, { n: page, total: totalPages })}</span>
          <div className="flex gap-2">
            <Link aria-disabled={page <= 1} href={pageHref(page - 1)}
              className={buttonClasses("line", "sm", page <= 1 ? "pointer-events-none opacity-40" : "")}>
              <ChevronLeft className="flip-rtl size-4" /> {t.common.previous}
            </Link>
            <Link aria-disabled={page >= totalPages} href={pageHref(page + 1)}
              className={buttonClasses("line", "sm", page >= totalPages ? "pointer-events-none opacity-40" : "")}>
              {t.common.next} <ChevronRight className="flip-rtl size-4" />
            </Link>
          </div>
        </nav>
      )}
    </>
  );
}
