import { requireAdmin } from "@/lib/admin/auth";
import { listCategories } from "@/lib/admin/categories";
import { getAdminDictionary } from "@/lib/i18n/admin";
import { MigrationNotice, PageHeader } from "@/components/admin/ui";
import { CategoryManager } from "@/components/admin/category-manager";

export const metadata = { title: "Categories" };

export default async function CategoriesPage() {
  const { supabase } = await requireAdmin();
  const { t } = await getAdminDictionary();
  const [categories, vehicles] = await Promise.all([listCategories(supabase), supabase.from("vehicles").select("category")]);
  if (vehicles.error) throw new Error(vehicles.error.message);
  return (
    <>
      <PageHeader title={t.categories.title} subtitle={t.categories.subtitle} />
      {categories ? (
        <CategoryManager rows={categories.map((c) => ({ ...c, vehicles: vehicles.data.filter((v) => v.category === c.slug).length }))} />
      ) : (
        <MigrationNotice text={t.common.migrationNeeded} />
      )}
    </>
  );
}
