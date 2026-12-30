import Link from "next/link";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { isMissingTable } from "@/lib/supabase/errors";
import { getAdminDictionary } from "@/lib/i18n/admin";
import { formatDate } from "@/lib/i18n/format";
import { AnalyticsSwitch } from "@/components/admin/analytics/analytics-switch";
import { DailyChart } from "@/components/admin/analytics/daily-chart";
import { Card, EXPANSION_SQL, Field, Input, MigrationNotice, PageHeader } from "@/components/admin/ui";
import { buttonClasses } from "@/components/ui/button";
import { analyticsSettingsSchema } from "@/content/types";
import { cn } from "@/lib/utils";

export const metadata = { title: "Analytics" };

type Bar = { key: string; n: number };
type Report = Record<"views" | "visitors" | "whatsapp" | "vehicleViews", number> & Record<"vehicles" | "vehicleWhatsapp" | "posts" | "destinations" | "locales" | "devices" | "countries" | "referrers", Bar[]> & {
  days: { day: string; views: number; visitors: number; whatsapp: number }[];
};
const RANGES = { today: 1, d7: 7, d30: 30, d90: 90 } as const;
const DAY = 24 * 60 * 60 * 1000;

export default async function AnalyticsPage({ searchParams }: PageProps<"/admin/analytics">) {
  const { supabase } = await requireAdmin();
  const { t, locale } = await getAdminDictionary();
  const a = t.cms.analytics;
  const sp = await searchParams;
  // "Today" follows the calendar in Türkiye.
  const today = new Date(new Date().getTime() + 3 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const before = (days: number) => new Date(Date.parse(today) - (days - 1) * DAY).toISOString().slice(0, 10);
  const custom = z.object({ from: z.iso.date(), to: z.iso.date() }).safeParse(sp);
  const valid = custom.success && custom.data.from <= custom.data.to && Date.parse(custom.data.to) - Date.parse(custom.data.from) <= 366 * DAY;
  const range = valid ? "custom" : typeof sp.range === "string" && sp.range in RANGES ? (sp.range as keyof typeof RANGES) : "d7";
  const [from, to] = valid ? [custom.data!.from, custom.data!.to] : [before(RANGES[range as keyof typeof RANGES]), today];

  const [report, setting, vehicles, posts, places] = await Promise.all([
    supabase.rpc("analytics_report", { p_from: from, p_to: to }),
    supabase.from("site_settings").select("setting_value").eq("setting_key", "analytics").maybeSingle(),
    supabase.from("vehicles").select("slug, brand, model"),
    supabase.from("blog_posts").select("slug, blog_post_translations(locale, title)"),
    supabase.from("destinations").select("slug, destination_translations(locale, name)"),
  ]);
  if (report.error) {
    if (report.error.code !== "PGRST202" && !isMissingTable(report.error.code)) throw new Error(report.error.message);
    return <><PageHeader title={a.title} subtitle={a.subtitle} /><MigrationNotice text={t.common.migrationNeeded} file={EXPANSION_SQL} /></>;
  }
  const r = report.data as unknown as Report;
  const enabled = analyticsSettingsSchema.safeParse(setting.data?.setting_value).data?.enabled ?? false;
  const best = <T extends { locale: string }>(list: T[]) => list.find((x) => x.locale === locale) ?? list.find((x) => x.locale === "tr");
  const names = {
    vehicle: new Map((vehicles.data ?? []).map((v) => [v.slug, `${v.brand} ${v.model}`])),
    post: new Map((posts.data ?? []).map((p) => [p.slug, best(p.blog_post_translations)?.title])),
    place: new Map((places.data ?? []).map((p) => [p.slug, best(p.destination_translations)?.name])),
  };
  const regions = new Intl.DisplayNames([locale], { type: "region" });
  const number = new Intl.NumberFormat(locale, { numberingSystem: "latn" });

  const lists: { title: string; rows: Bar[]; label: (key: string) => string }[] = [
    { title: a.vehicles, rows: r.vehicles, label: (k) => names.vehicle.get(k) ?? k },
    { title: a.vehicleWhatsapp, rows: r.vehicleWhatsapp, label: (k) => names.vehicle.get(k) ?? k },
    { title: a.posts, rows: r.posts, label: (k) => names.post.get(k) ?? k },
    { title: a.destinations, rows: r.destinations, label: (k) => names.place.get(k) ?? k },
    { title: a.referrers, rows: r.referrers, label: (k) => k || a.direct },
    { title: a.countries, rows: r.countries, label: (k) => (k ? (regions.of(k) ?? k) : a.unknown) },
    { title: a.locales, rows: r.locales, label: (k) => t.locales[k as "tr"] ?? k },
    { title: a.devices, rows: r.devices, label: (k) => a.device[k as "mobile"] ?? k },
  ];
  return (
    <>
      <PageHeader title={a.title} subtitle={a.subtitle} />
      <div className="space-y-6">
        <Card>
          <AnalyticsSwitch enabled={enabled} />
          {!enabled && <p className="mt-4 text-sm font-medium text-coal">{a.off}</p>}
        </Card>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <nav aria-label={a.title} className="flex flex-wrap gap-1">
            {(Object.keys(RANGES) as (keyof typeof RANGES)[]).map((k) => (
              <Link key={k} href={`/admin/analytics?range=${k}`} aria-current={range === k ? "true" : undefined} className={cn("flex h-11 items-center rounded-xs px-4 text-sm font-semibold", range === k ? "bg-coal text-white" : "bg-white text-muted hover:text-coal")}>{a.ranges[k]}</Link>
            ))}
          </nav>
          <form className="flex flex-wrap items-end gap-3">
            <Field label={a.from} htmlFor="from"><Input id="from" name="from" type="date" dir="ltr" defaultValue={from} max={today} required /></Field>
            <Field label={a.to} htmlFor="to"><Input id="to" name="to" type="date" dir="ltr" defaultValue={to} max={today} required /></Field>
            <button type="submit" className={buttonClasses("line")}>{a.apply}</button>
          </form>
        </div>
        <dl className="grid grid-cols-2 gap-px border border-coal/10 bg-coal/10 xl:grid-cols-4">
          {([[a.views, r.views, ""], [a.visitors, r.visitors, a.visitorsHint], [a.vehicleViews, r.vehicleViews, ""], [a.whatsapp, r.whatsapp, a.whatsappHint]] as const).map(([label, value, hint]) => (
            <div key={label} className="bg-white p-5">
              <dt className="text-sm text-muted">{label}</dt>
              <dd><span className="mt-1 block text-3xl font-semibold">{number.format(value)}</span>{hint && <span className="mt-2 block text-xs leading-relaxed text-muted">{hint}</span>}</dd>
            </div>
          ))}
        </dl>
        <Card title={a.daily}><DailyChart days={r.days.map((d) => ({ ...d, label: formatDate(d.day, locale) }))} /></Card>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {lists.map((l) => {
            const max = Math.max(1, ...l.rows.map((x) => x.n));
            return (
              <Card key={l.title} title={l.title}>
                {l.rows.length ? (
                  <ul className="space-y-4">
                    {l.rows.map((x) => (
                      <li key={x.key}>
                        <div className="flex justify-between gap-4 text-sm"><bdi className="truncate">{l.label(x.key)}</bdi><span className="font-semibold">{number.format(x.n)}</span></div>
                        <div aria-hidden className="mt-1.5 h-1.5 bg-coal/5"><div className="h-full rounded-e-sm bg-gold" style={{ width: `${(x.n / max) * 100}%` }} /></div>
                      </li>
                    ))}
                  </ul>
                ) : <p className="text-sm text-muted">{a.empty}</p>}
              </Card>
            );
          })}
        </div>
      </div>
    </>
  );
}
