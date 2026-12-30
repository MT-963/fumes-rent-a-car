"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Moon, Sun } from "lucide-react";
import { setAdminTheme } from "@/app/admin/_actions/auth";
import { cn } from "@/lib/utils";
import { useAdmin } from "./admin-context";

export function AdminThemeSwitcher() {
  const { theme, t } = useAdmin();
  const router = useRouter();
  const [pending, start] = useTransition();
  const options = [
    { value: "light", label: t.nav.themeLight, Icon: Sun },
    { value: "dark", label: t.nav.themeDark, Icon: Moon },
  ] as const;
  return (
    <div role="group" aria-label={t.nav.theme} className={cn("flex gap-1", pending && "opacity-60")}>
      {options.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          aria-pressed={theme === value}
          aria-label={label}
          title={label}
          onClick={() => start(async () => { await setAdminTheme(value); router.refresh(); })}
          className={cn(
            "flex size-9 items-center justify-center rounded-xs transition-colors",
            theme === value ? "bg-mist text-coal" : "text-muted hover:text-coal",
          )}
        >
          <Icon className="size-4" />
        </button>
      ))}
    </div>
  );
}
