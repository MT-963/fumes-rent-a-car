import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { ArticleView } from "@/components/content/article-view";
import { DestinationView } from "@/components/content/destination-view";
import { requireAdmin } from "@/lib/admin/auth";
import { previewDestination, previewPost } from "@/lib/data/content";
import { getDictionary } from "@/lib/i18n";
import { isLocale } from "@/lib/i18n/config";

// Reads the administrator's session, so it can never be stored as a public page.
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Preview", robots: { index: false, follow: false } };

export default async function PreviewPage({ params }: PageProps<"/[locale]/preview/[collection]/[id]">) {
  const { locale, collection, id } = await params;
  const { supabase } = await requireAdmin();
  if (!isLocale(locale) || !z.uuid().safeParse(id).success) notFound();
  const banner = (
    <p role="status" className="fixed start-4 bottom-4 z-50 max-w-[calc(100vw-7rem)] bg-coal px-4 py-3 text-sm font-semibold text-white">{getDictionary(locale).content.common.preview}</p>
  );
  if (collection === "blog") {
    const post = await previewPost(supabase, id, locale);
    if (!post) notFound();
    return <><ArticleView post={post} locale={locale} />{banner}</>;
  }
  if (collection === "destinations") {
    const destination = await previewDestination(supabase, id, locale);
    if (!destination) notFound();
    return <><DestinationView destination={destination} locale={locale} />{banner}</>;
  }
  notFound();
}
