"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { locales, localeMeta, type Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

/** Swaps the locale prefix while keeping the current page, vehicle and query string. */
export function switchLocalePath(pathname: string, search: string, target: Locale) {
  const parts = pathname.split("/");
  parts[1] = target;
  const path = parts.join("/") || `/${target}`;
  return search ? `${path}?${search}` : path;
}

type Props = { current: Locale; label: string; tone?: "light" | "dark"; className?: string; onNavigate?: () => void };

export function LanguageSwitcher({ current, label, tone = "light", className, onNavigate }: Props) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();

  return (
    <nav aria-label={label} className={cn("flex items-center", className)}>
      <ul className="flex items-center gap-1">
        {locales.map((loc, i) => {
          const active = loc === current;
          return (
            <li key={loc} className="flex items-center">
              {i > 0 && (
                <span aria-hidden className={cn("mx-1 h-3 w-px", tone === "light" ? "bg-white/40" : "bg-coal/20")} />
              )}
              <Link
                href={switchLocalePath(pathname, search, loc)}
                hrefLang={loc}
                lang={loc}
                aria-current={active ? "true" : undefined}
                onClick={() => {
                  document.cookie = `NEXT_LOCALE=${loc}; path=/; max-age=31536000; samesite=lax`;
                  onNavigate?.();
                }}
                className={cn(
                  "inline-flex min-h-9 items-center px-1.5 text-[0.78rem] font-semibold transition-colors",
                  loc === "ar" && "font-[family-name:var(--font-plex-arabic)] text-[0.85rem] tracking-normal",
                  "duration-300",
                  active && "underline decoration-gold decoration-2 underline-offset-[6px]",
                  tone === "light" ? "text-white" : active ? "text-coal" : "text-muted hover:text-coal",
                )}
              >
                {localeMeta[loc].short}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
