"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  BadgePercent, Building2, Car, ChartNoAxesColumn, CircleQuestionMark, ExternalLink, FileText, FolderTree, Globe, Images, LayoutDashboard,
  LibraryBig, LogOut, MapPinned, Megaphone, Menu, MessageCircle, MessageSquareQuote, Newspaper, Share2, Sparkles, SquareLibrary, Tags, X, type LucideIcon,
} from "lucide-react";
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

  type Item = { href: string; label: string; Icon: LucideIcon; exact?: boolean };
  const c = t.cms;
  const groups: { label?: string; items: Item[] }[] = [
    { items: [
      { href: "/admin", label: t.nav.dashboard, Icon: LayoutDashboard, exact: true },
      { href: "/admin/analytics", label: c.nav.analytics, Icon: ChartNoAxesColumn },
    ] },
    { label: c.groups.fleet, items: [
      { href: "/admin/vehicles", label: t.nav.vehicles, Icon: Car },
      { href: "/admin/categories", label: t.nav.categories, Icon: Tags },
    ] },
    { label: c.groups.content, items: [
      { href: "/admin/content", label: c.nav.pages, Icon: FileText },
      { href: "/admin/services", label: c.collections.services.title, Icon: Sparkles },
      { href: "/admin/faq", label: c.collections.faq.title, Icon: CircleQuestionMark },
      { href: "/admin/blog", label: c.collections.blog.title, Icon: Newspaper },
      { href: "/admin/destinations", label: c.collections.destinations.title, Icon: MapPinned },
      { href: "/admin/offers", label: c.collections.offers.title, Icon: BadgePercent },
      { href: "/admin/reviews", label: c.collections.reviews.title, Icon: MessageSquareQuote },
      { href: "/admin/gallery", label: c.collections.gallery.title, Icon: Images },
      { href: "/admin/content-categories", label: c.collections["content-categories"].title, Icon: FolderTree },
      { href: "/admin/media", label: c.nav.media, Icon: LibraryBig },
      { href: "/admin/library", label: c.nav.library, Icon: SquareLibrary },
    ] },
    { label: c.groups.marketing, items: [{ href: "/admin/marketing", label: t.nav.marketing, Icon: Megaphone }] },
    { label: c.groups.settings, items: [
      { href: "/admin/settings#general", label: c.nav.company, Icon: Building2 },
      { href: "/admin/settings#contact", label: c.nav.contact, Icon: MessageCircle },
      { href: "/admin/settings#social", label: c.nav.social, Icon: Share2 },
      { href: "/admin/settings#seo", label: c.nav.seo, Icon: Globe },
    ] },
  ];
  const active = (href: string, exact?: boolean) => 
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const sidebar = (
    <div className="flex h-full flex-col border-e border-ivory/10 bg-ink text-ivory">
      <div className="flex items-start justify-between px-6 pt-5 pb-1">
        <Link href="/admin"><Logo variant="shield" priority /></Link>
        <button type="button" className="flex size-10 items-center justify-center lg:hidden" onClick={() => setOpen(false)} aria-label={t.common.close}>
          <X className="size-5" />
        </button>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 pb-4">
        {groups.map((g, i) => (
          <div key={i} className={cn(i > 0 && "mt-5")}>
            {g.label && <p className="px-3 pb-1.5 text-[0.7rem] font-semibold text-ivory/45">{g.label}</p>}
            <ul>
              {g.items.map(({ href, label, Icon, exact }) => (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={() => setOpen(false)}
                    aria-current={active(href, exact) ? "page" : undefined}
                    className={cn(
                      "flex min-h-10 items-center gap-3 rounded-xs px-3 py-1.5 text-sm font-medium transition-colors",
                      active(href, exact) ? "bg-ivory/10 text-ivory" : "text-ivory/60 hover:bg-ivory/5 hover:text-ivory",
                    )}
                  >
                    <Icon className={cn("size-[18px] shrink-0", active(href, exact) && "text-gold")} />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="space-y-1 border-t border-ivory/10 p-3">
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
