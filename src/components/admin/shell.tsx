"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Car, ExternalLink, FileText, LayoutDashboard, LogOut, Megaphone, Menu, Settings, Tags, X } from "lucide-react";
import { logout } from "@/app/admin/_actions/auth";
import { Logo } from "@/components/site/logo";
import { cn } from "@/lib/utils";
import { useAdmin } from "./admin-context";
import { AdminLocaleSwitcher } from "./locale-switcher";

export function AdminShell({ email, children }: { email: string; children: ReactNode }) {
  const { t } = useAdmin();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  const items = [
    { href: "/admin", label: t.nav.dashboard, Icon: LayoutDashboard, exact: true },
    { href: "/admin/vehicles", label: t.nav.vehicles, Icon: Car },
    { href: "/admin/categories", label: t.nav.categories, Icon: Tags },
    { href: "/admin/marketing", label: t.nav.marketing, Icon: Megaphone },
    { href: "/admin/content", label: t.nav.content, Icon: FileText },
    { href: "/admin/settings", label: t.nav.settings, Icon: Settings },
  ];
  const active = (href: string, exact?: boolean) => (exact ? pathname === href : pathname.startsWith(href));

  const sidebar = (
    <div className="flex h-full flex-col border-e border-ivory/10 bg-ink text-ivory">
      <div className="flex items-start justify-between px-6 pt-6 pb-2">
        <Link href="/admin"><Logo companyName="FUMES RENT A CAR" /></Link>
        <button type="button" className="flex size-10 items-center justify-center lg:hidden" onClick={() => setOpen(false)} aria-label={t.common.close}>
          <X className="size-5" />
        </button>
      </div>
      <p className="px-6 pt-4 pb-3 text-[0.68rem] font-semibold text-ivory/35">{t.brand}</p>
      <nav className="flex-1 px-3">
        <ul className="space-y-1">
          {items.map(({ href, label, Icon, exact }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={active(href, exact) ? "page" : undefined}
                className={cn(
                  "flex h-11 items-center gap-3 rounded-xs px-3 text-sm font-medium transition-colors",
                  active(href, exact) ? "bg-ivory/10 text-ivory" : "text-ivory/60 hover:bg-ivory/5 hover:text-ivory",
                )}
              >
                <Icon className={cn("size-[18px]", active(href, exact) && "text-gold")} />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="space-y-3 border-t border-ivory/10 p-4">
        <AdminLocaleSwitcher tone="light" />
        <a href="/" target="_blank" rel="noopener" className="flex h-10 items-center gap-3 rounded-xs px-3 text-sm text-ivory/60 hover:bg-ivory/5 hover:text-ivory">
          <ExternalLink className="size-4" /> {t.nav.viewSite}
        </a>
        <form action={logout}>
          <button type="submit" className="flex h-10 w-full items-center gap-3 rounded-xs px-3 text-sm text-ivory/60 hover:bg-ivory/5 hover:text-ivory">
            <LogOut className="flip-rtl size-4" /> {t.nav.logout}
          </button>
        </form>
        <p className="truncate px-3 text-xs text-ivory/35" dir="ltr" title={email}>{email}</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh lg:ps-64">
      <aside className="fixed inset-y-0 start-0 z-40 hidden w-64 lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 start-0 w-72 max-w-[85vw]">{sidebar}</aside>
        </div>
      )}
      <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-ivory/10 bg-graphite/90 px-4 backdrop-blur lg:hidden">
        <button type="button" onClick={() => setOpen(true)} aria-label={t.nav.menu} className="flex size-10 items-center justify-center">
          <Menu className="size-5" />
        </button>
        <span className="font-semibold">{t.brand}</span>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-10">{children}</main>
    </div>
  );
}
