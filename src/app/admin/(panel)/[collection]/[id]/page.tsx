import { notFound } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { emptyContent, getContent, getEditorOptions } from "@/lib/admin/content-queries";
import { getCollection, type CollectionKey } from "@/lib/content/collections";
import { getAdminDictionary } from "@/lib/i18n/admin";
import { ContentForm } from "@/components/admin/cms/content-form";
import { PageHeader } from "@/components/admin/ui";

export default async function ContentEditorPage({ params }: PageProps<"/admin/[collection]/[id]">) {
  const { collection, id } = await params;
  const def = getCollection(collection);
  const isNew = id === "new";
  if (!def || (!isNew && !z.uuid().safeParse(id).success)) notFound();
  const key = collection as CollectionKey;
  const { supabase } = await requireAdmin();
  const { t, locale } = await getAdminDictionary();
  const [content, options] = await Promise.all([isNew ? emptyContent(key) : getContent(supabase, key, id), getEditorOptions(supabase, key, locale)]);
  if (!content) notFound();
  const title = String(content.translations[locale]?.[def.title] || content.translations.tr?.[def.title] || content.item[def.title] || "");
  return (
    <>
      <PageHeader title={isNew ? t.cms.collections[key].add : title || t.cms.collections[key].title} subtitle={t.cms.collections[key].title} />
      <ContentForm key={id} collection={key} id={isNew ? null : id} initial={content} options={options} />
    </>
  );
}
