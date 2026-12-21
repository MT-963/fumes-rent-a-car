import "server-only";
import { cookies } from "next/headers";
import { isLocale, type Locale } from "../config";
import tr, { type AdminDictionary } from "./tr";
import ar from "./ar";
import en from "./en";

const dicts: Record<Locale, AdminDictionary> = { tr, ar, en };
export const ADMIN_LOCALE_COOKIE = "ADMIN_LOCALE";

export async function getAdminLocale(): Promise<Locale> {
  const value = (await cookies()).get(ADMIN_LOCALE_COOKIE)?.value;
  return isLocale(value) ? value : "tr";
}

export async function getAdminDictionary() {
  const locale = await getAdminLocale();
  return { locale, t: dicts[locale] };
}

export type { AdminDictionary };
