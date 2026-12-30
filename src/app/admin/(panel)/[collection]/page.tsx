import Link from "next/link";
import { notFound } from "next/navigation";
import { Plus } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { getEditorOptions, listContent } from "@/lib/admin/content-queries";
import { getCollection, type CollectionKey } from "@/lib/content/collections";
import { getAdminDictionary } from "@/lib/i18n/admin";
import { ContentList } from "@/components/admin/cms/content-list";
import { EXPANSION_SQL, MigrationNotice, PageHeader } from "@/components/admin/ui";
import { buttonClasses } from "@/components/ui/button";

export async function generateMetadata({ params }: PageProps<"/admin/[collection]">) {
  const { collection } = await params;
  const { t } = await getAdminDictionary();
  return { title: getCollection(collection) ? t.cms.collections[collection as CollectionKey].title : undefined };
}

export default async function CollectionPage({ params }: PageProps<"/admin/[collection]">) {
  const { collection } = await params;
  if (!getCollection(collection)) notFound();
  const key = collection as CollectionKey;
  const { supabase } = await requireAdmin();
  const { t, locale } = await getAdminDictionary();
  const text = t.cms.collections[key];
  const [rows, options] = await Promise.all([listContent(supabase, key, locale), getEditorOptions(supabase, key, locale)]);
  return (
    <>
      <PageHeader title={text.title} subtitle={text.subtitle} actions={rows && <Link href={`/admin/${key}/new`} className={buttonClasses("night")}><Plus className="size-4" /> {text.add}</Link>} />
      {rows ? <ContentList collection={key} rows={rows} categories={options.categories} now={new Date().getTime()} /> : <MigrationNotice text={t.common.migrationNeeded} file={EXPANSION_SQL} />}
    </>
  );
}
