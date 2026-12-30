"use client";
import { createContext, useContext, type ReactNode } from "react";
import type { AdminDictionary } from "@/lib/i18n/admin/tr";
import type { Locale } from "@/lib/i18n/config";
import type { AdminTheme } from "@/lib/admin/theme";
import { fmt } from "@/lib/i18n/format";

type Ctx = { t: AdminDictionary; locale: Locale; theme: AdminTheme };
const AdminContext = createContext<Ctx | null>(null);

export function AdminProvider({ t, locale, theme, children }: Ctx & { children: ReactNode }) {
  return <AdminContext.Provider value={{ t, locale, theme }}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside AdminProvider");
  return ctx;
}

/** Maps a server action error code to a translated message. */
export function actionErrorMessage(t: AdminDictionary, code: string) {
  switch (code) {
    case "unauthorized":
      return t.common.unauthorized;
    case "validation":
      return t.common.validation;
    case "slugTaken":
      return t.form.slugTaken;
    case "categoryInUse":
      return t.categories.inUse;
    case "categoryExists":
      return t.categories.exists;
    case "taken":
      return t.cms.editor.taken;
    case "incomplete":
      return t.cms.editor.incomplete;
    case "mediaInUse":
      return t.cms.media.inUse;
    default:
      return t.common.error;
  }
}

export { fmt };
