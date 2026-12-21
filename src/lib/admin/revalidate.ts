import "server-only";
import { revalidatePath } from "next/cache";

/**
 * Called after every admin mutation: regenerates every public page in all
 * locales, plus the sitemap. Public data is not cached separately, so the
 * next visit always renders from the database.
 */
export function revalidatePublicSite() {
  revalidatePath("/[locale]", "layout");
  revalidatePath("/sitemap.xml");
  revalidatePath("/robots.txt");
}
