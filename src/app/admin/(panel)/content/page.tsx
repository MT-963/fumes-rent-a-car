import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin/auth";
import { getAdminDictionary } from "@/lib/i18n/admin";
import { defaultPages, withDefaults } from "@/content/defaults";
import { PAGE_KEYS, pageSchemas, type PageKey } from "@/content/types";
import { locales, type Locale } from "@/lib/i18n/config";
import { PageHeader } from "@/components/admin/ui";
import { ContentEditor } from "@/components/admin/content-editor";

export const metadata = { title: "Content" };

export default async function ContentPage() {
  const { supabase } = await requireAdmin();
  const { t } = await getAdminDictionary();
  const { data, error } = await supabase.from("page_translations").select("page_key, locale, content");
  if (error) throw new Error(error.message);

  type Json = Parameters<typeof ContentEditor>[0]["content"][PageKey][Locale];
  const content = {} as Record<PageKey, Record<Locale, Json>>;
  const defaults = {} as Record<PageKey, Record<Locale, Json>>;
  for (const key of PAGE_KEYS) {
    content[key] = {} as Record<Locale, Json>;
    defaults[key] = {} as Record<Locale, Json>;
    for (const l of locales) {
      const row = data?.find((r) => r.page_key === key && r.locale === l);
      const parsed = row ? pageSchemas[key].safeParse(withDefaults(defaultPages[l][key], row.content)) : null;
      // Merge over defaults so newly added fields always exist in the editor.
      content[key][l] = (parsed?.success ? parsed.data : defaultPages[l][key]) as unknown as Json;
      defaults[key][l] = defaultPages[l][key] as unknown as Json;
    }
  }

  return (
    <>
      <PageHeader title={t.content.title} subtitle={t.content.subtitle} />
      <Suspense>
        <ContentEditor content={content} defaults={defaults} />
      </Suspense>
    </>
  );
}
