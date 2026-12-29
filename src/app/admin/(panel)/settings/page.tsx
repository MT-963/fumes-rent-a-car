import { requireAdmin } from "@/lib/admin/auth";
import { getDictionary } from "@/lib/i18n";
import { getAdminDictionary } from "@/lib/i18n/admin";
import { getGoogleReviews } from "@/lib/admin/google-reviews";
import { defaultSettings } from "@/content/defaults";
import { settingSchemas, type SiteSettings } from "@/content/types";
import { PageHeader } from "@/components/admin/ui";
import { SettingsForm } from "@/components/admin/settings-form";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const { supabase } = await requireAdmin();
  const { t, locale } = await getAdminDictionary();
  const { data, error } = await supabase.from("site_settings").select("setting_key, setting_value");
  if (error) throw new Error(error.message);
  const { data: cars } = await supabase.from("vehicles").select("slug, brand, model").order("display_order");
  const google = await getGoogleReviews(supabase);
  const settings: SiteSettings = structuredClone(defaultSettings);
  for (const row of data ?? []) {
    const key = row.setting_key as keyof SiteSettings;
    if (!(key in settingSchemas)) continue;
    const parsed = settingSchemas[key].safeParse(row.setting_value);
    if (parsed.success) (settings as Record<string, unknown>)[key] = parsed.data;
  }
  const serviceNames = Object.fromEntries(Object.entries(getDictionary(locale).inquiry.services).map(([id, x]) => [id, x.title]));
  return (
    <>
      <PageHeader title={t.settings.title} subtitle={t.settings.subtitle} />
      <SettingsForm settings={settings} googleConnected={!!google?.connected && !!google.lastOkAt} serviceNames={serviceNames} cars={(cars ?? []).map((c) => ({ slug: c.slug, name: `${c.brand} ${c.model}` }))} />
    </>
  );
}
