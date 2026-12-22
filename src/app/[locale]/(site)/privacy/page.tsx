import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import { getPageContent } from "@/lib/data/public";
import { buildMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/site/legal-page";

export async function generateMetadata({ params }: PageProps<"/[locale]/privacy">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const content = await getPageContent("privacy", locale);
  return buildMetadata({ locale, path: "/privacy", title: content.title });
}

export default async function Page({ params }: PageProps<"/[locale]/privacy">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const content = await getPageContent("privacy", locale);
  return <LegalPage content={content} draftNotice={getDictionary(locale).legal.draftNotice} />;
}
