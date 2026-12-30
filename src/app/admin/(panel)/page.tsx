import Image from "next/image";
import Link from "next/link";
import { Car, CarFront, CheckCircle2, Eye, EyeOff, Plus, Star, TriangleAlert } from "lucide-react";
import { getAdminDictionary } from "@/lib/i18n/admin";
import { getDashboardData } from "@/lib/admin/queries";
import { formatDate } from "@/lib/i18n/format";
import { Badge, Card, PageHeader } from "@/components/admin/ui";
import { buttonClasses } from "@/components/ui/button";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const { t, locale } = await getAdminDictionary();
  const d = await getDashboardData();
  const stats = [
    { label: t.dashboard.total, value: d.total, Icon: Car, href: "/admin/vehicles" },
    { label: t.dashboard.active, value: d.active, Icon: Eye, href: "/admin/vehicles?status=active" },
    { label: t.dashboard.hidden, value: d.hidden, Icon: EyeOff, href: "/admin/vehicles?status=hidden" },
    { label: t.dashboard.featured, value: d.featured, Icon: Star, href: "/admin/vehicles?featured=1" },
  ];
  const checks = [
    d.withoutPhotos > 0 && { text: t.dashboard.checkPhotos, n: d.withoutPhotos, href: "/admin/vehicles" },
    d.missingSpecs > 0 && { text: t.dashboard.checkSpecs, n: d.missingSpecs, href: "/admin/vehicles" },
    d.legalDraft && { text: t.dashboard.checkLegal, n: null, href: "/admin/content?page=privacy" },
  ].filter(Boolean) as { text: string; n: number | null; href: string }[];

  return (
    <>
      <PageHeader
        title={t.dashboard.title}
        subtitle={t.dashboard.subtitle}
        actions={
          <Link href="/admin/vehicles/new" className={buttonClasses("night", "md")}>
            <Plus className="size-4" /> {t.dashboard.addVehicle}
          </Link>
        }
      />
      <ul className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        {stats.map(({ label, value, Icon, href }) => (
          <li key={label}>
            <Link href={href} className="block rounded-sm border border-coal/10 bg-white p-5 shadow-[0_1px_2px_rgba(21,23,26,0.04)] transition-colors hover:border-coal/30">
              <div className="flex items-center justify-between gap-2 text-muted">
                <span className="text-xs font-medium md:text-sm">{label}</span>
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xs bg-gold/15 text-coal"><Icon className="size-[18px]" /></span>
              </div>
              <p className="mt-3 text-3xl font-semibold" dir="ltr">{value}</p>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card title={t.dashboard.recent} className="lg:col-span-2">
          {d.recent.length ? (
            <ul className="-my-2 divide-y divide-coal/8">
              {d.recent.map((v) => (
                <li key={v.id}>
                  <Link href={`/admin/vehicles/${v.id}`} className="flex items-center gap-4 py-3 hover:opacity-80">
                    <span className="relative flex h-12 w-18 shrink-0 items-center justify-center overflow-hidden rounded-xs bg-mist text-coal/30">
                      {v.thumb ? <Image src={v.thumb} alt="" fill sizes="72px" className="object-cover" /> : <CarFront className="size-5" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium sm:truncate">{v.brand} {v.model}</span>
                      <span className="block text-xs text-muted">{formatDate(v.created_at, locale)}</span>
                    </span>
                    <span className="flex shrink-0 gap-1.5 max-sm:flex-col max-sm:items-end">
                      {v.is_featured && <Badge tone="gold">{t.common.featured}</Badge>}
                      <Badge tone={v.is_active ? "success" : "muted"}>{v.is_active ? t.common.active : t.common.hidden}</Badge>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">{t.dashboard.emptyRecent}</p>
          )}
        </Card>
        <Card title={t.dashboard.checklist}>
          {checks.length ? (
            <ul className="space-y-3">
              {checks.map((c) => (
                <li key={c.text}>
                  <Link href={c.href} className="flex items-start gap-3 text-sm hover:underline">
                    <TriangleAlert className="mt-0.5 size-4 shrink-0 text-gold" />
                    <span>{c.text}{c.n != null && <strong className="ms-1" dir="ltr">({c.n})</strong>}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="flex items-center gap-2 text-sm text-success"><CheckCircle2 className="size-4" /> {t.dashboard.allGood}</p>
          )}
        </Card>
      </div>
    </>
  );
}
