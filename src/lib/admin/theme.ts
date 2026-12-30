import "server-only";
import { cookies } from "next/headers";

export type AdminTheme = "light" | "dark";
export const ADMIN_THEME_COOKIE = "ADMIN_THEME";

/** The panel is light until the person chooses the dark theme on this device. */
export async function getAdminTheme(): Promise<AdminTheme> {
  return (await cookies()).get(ADMIN_THEME_COOKIE)?.value === "dark" ? "dark" : "light";
}
