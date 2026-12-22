import type { ReactNode } from "react";

/**
 * Every public page is stored as static HTML (refresh rules: see the layout
 * above). The preview page is outside this group, because "force-static"
 * would hide the administrator's session from it.
 */
export const dynamic = "force-static";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return children;
}
