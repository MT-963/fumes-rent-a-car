"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { locales, localeMeta } from "@/lib/i18n/config";
import { setAdminLocale } from "@/app/admin/_actions/auth";
import { cn } from "@/lib/utils";
import { useAdmin } from "./admin-context";

export function AdminLocaleSwitcher() {
  const { locale, t } = useAdmin();
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div role="group" aria-label={t.nav.language} className={cn("flex gap-1", pending && "opacity-60")}>
      {locales.map((l) => (
        <button
          key={l}
          type="button"
          aria-pressed={l === locale}
          onClick={() => start(async () => { await setAdminLocale(l); router.refresh(); })}
          className={cn(
            "min-h-9 rounded-xs px-2.5 text-xs font-semibold transition-colors",
            l === locale ? "bg-mist text-coal" : "text-muted hover:text-coal",
          )}
        >
          {localeMeta[l].short}
        </button>
      ))}
    </div>
  );
}
