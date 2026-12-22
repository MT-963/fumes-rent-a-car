"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { usePageWhatsAppUrl } from "./page-whatsapp";
import { LanguageSwitcher } from "./language-switcher";
import { WhatsAppIcon } from "@/components/icons/brand";

type NavLabels = {
  home: string;
  fleet: string;
  about: string;
  contact: string;
  whatsapp: string;
  menu: string;
  close: string;
  language: string;
};

type Props = {
  locale: Locale;
  labels: NavLabels;
  logoUrl: string | null;
  companyName: string;
};

export function Header({ locale, labels, logoUrl, companyName }: Props) {
  const pathname = usePathname();
  const whatsappUrl = usePageWhatsAppUrl();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu on navigation.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    if (open) setOpen(false);
  }

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const links = [
    { href: `/${locale}`, label: labels.home, exact: true },
    { href: `/${locale}/vehicles`, label: labels.fleet },
    { href: `/${locale}/about`, label: labels.about },
    { href: `/${locale}/contact`, label: labels.contact },
  ];
  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  // Only the homepage starts with a photograph; every other page is light from the top.
  const solid = scrolled || open || pathname !== `/${locale}`;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,box-shadow] duration-300 ease-out",
        solid
          ? "border-coal/8 bg-white shadow-[0_1px_16px_rgba(21,23,26,0.05)]"
          : "on-dark border-transparent bg-transparent",
      )}
    >
      <div className="container-x flex h-16 items-center justify-between gap-6 lg:h-20">
        <Link href={`/${locale}`} className="relative shrink-0" aria-label={companyName}>
          {/* Both files stay mounted at the same size, so the change is a pure crossfade. */}
          <Logo variant="black" logoUrl={logoUrl} priority className={cn("transition-opacity duration-300 ease-out", solid ? "opacity-100" : "opacity-0")} />
          <Logo variant="white" logoUrl={logoUrl} alt="" priority className={cn("absolute inset-0 transition-opacity duration-300 ease-out", solid ? "opacity-0" : "opacity-100")} />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-10">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={isActive(l.href, l.exact) ? "page" : undefined}
                  className={cn(
                    "relative py-2 text-[0.9rem] font-medium transition-colors",
                    "after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:bg-gold after:transition-transform after:duration-500 rtl:after:origin-right",
                    "duration-300 hover:after:scale-x-100",
                    isActive(l.href, l.exact) && "after:scale-x-100",
                    solid ? (isActive(l.href, l.exact) ? "text-coal" : "text-muted hover:text-coal") : "text-white",
                  )}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-6 lg:flex">
          <Suspense fallback={null}>
            <LanguageSwitcher current={locale} label={labels.language} tone={solid ? "dark" : "light"} />
          </Suspense>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "inline-flex h-11 items-center gap-2.5 rounded-xs border px-5 text-sm font-semibold transition-colors duration-300",
              solid ? "border-coal/20 text-coal hover:border-coal hover:bg-coal hover:text-white" : "border-white/70 text-white hover:bg-white hover:text-coal",
            )}
          >
            <WhatsAppIcon className="size-4" />
            {labels.whatsapp}
          </a>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={labels.whatsapp}
            className={cn("inline-flex size-11 items-center justify-center rounded-xs transition-colors duration-300", solid ? "text-coal" : "text-white")}
          >
            <WhatsAppIcon className="size-5" />
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? labels.close : labels.menu}
            className={cn("inline-flex size-11 items-center justify-center rounded-xs transition-colors duration-300", solid ? "text-coal" : "text-white")}
          >
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto bg-white lg:hidden"
          >
            <div className="container-x flex min-h-full flex-col pt-8 pb-10">
              <nav aria-label="Mobile">
                <ul className="flex flex-col">
                  {links.map((l, i) => (
                    <motion.li
                      key={l.href}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.06 * i + 0.05, duration: 0.5 }}
                      className="border-b border-coal/10"
                    >
                      <Link
                        href={l.href}
                        onClick={() => setOpen(false)}
                        aria-current={isActive(l.href, l.exact) ? "page" : undefined}
                        className={cn(
                          "flex items-center justify-between py-5 text-[1.65rem] font-medium",
                          isActive(l.href, l.exact) ? "text-coal underline decoration-gold decoration-2 underline-offset-8" : "text-coal",
                        )}
                      >
                        {l.label}
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </nav>
              <div className="mt-auto flex flex-col gap-6 pt-10">
                <Suspense fallback={null}>
                  <LanguageSwitcher
                    current={locale}
                    label={labels.language}
                    tone="dark"
                    onNavigate={() => setOpen(false)}
                    className="[&_a]:min-h-11 [&_a]:px-3 [&_a]:text-base"
                  />
                </Suspense>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-14 items-center justify-center gap-3 rounded-xs bg-gold text-base font-semibold text-ink"
                >
                  <WhatsAppIcon className="size-5" />
                  {labels.whatsapp}
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
