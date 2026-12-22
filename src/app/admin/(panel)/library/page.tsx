import { library, type LibraryKind } from "@/content/library";
import { requireAdmin } from "@/lib/admin/auth";
import { getAdminDictionary } from "@/lib/i18n/admin";
import { isMissingTable } from "@/lib/supabase/errors";
import { LibraryPanel, type LibraryRow } from "@/components/admin/cms/library-panel";
import { EXPANSION_SQL, MigrationNotice, PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Prepared content" };

export default async function LibraryPage() {
  const { supabase } = await requireAdmin();
  const { t, locale } = await getAdminDictionary();
  const [posts, places, faqs] = await Promise.all([
    supabase.from("blog_posts").select("id, is_published, key:slug"),
    supabase.from("destinations").select("id, is_published, key:slug"),
    supabase.from("faqs").select("id, is_published, key:content_key"),
  ]);
  const header = <PageHeader title={t.cms.library.title} subtitle={t.cms.library.subtitle} />;
  const failed = posts.error ?? places.error ?? faqs.error;
  if (failed) {
    if (!isMissingTable(failed.code)) throw new Error(failed.message);
    return <>{header}<MigrationNotice text={t.common.migrationNeeded} file={EXPANSION_SQL} /></>;
  }
  const row = (kind: LibraryKind, key: string, title: string, saved: { id: string; is_published: boolean; key: string | null }[]): LibraryRow => {
    const found = saved.find((s) => s.key === key);
    return { kind, key, title, id: found?.id ?? null, state: found ? (found.is_published ? "published" : "draft") : "missing" };
  };
  const rows = [
    ...library.destinations.map((d) => row("destinations", d.key, d.translations[locale].name, places.data ?? [])),
    ...library.articles.map((a) => row("articles", a.key, a.translations[locale].title, posts.data ?? [])),
    ...library.faq.map((f) => row("faq", f.key, f.translations[locale].question, faqs.data ?? [])),
  ];
  return <>{header}<LibraryPanel rows={rows} /></>;
}
