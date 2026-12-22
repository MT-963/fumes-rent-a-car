import { requireAdmin } from "@/lib/admin/auth";
import { getAdminDictionary } from "@/lib/i18n/admin";
import { MediaLibrary } from "@/components/admin/cms/media-library";
import { PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Media" };

export default async function MediaPage() {
  await requireAdmin();
  const { t } = await getAdminDictionary();
  return (
    <>
      <PageHeader title={t.cms.media.title} subtitle={t.cms.media.subtitle} />
      <MediaLibrary />
    </>
  );
}
