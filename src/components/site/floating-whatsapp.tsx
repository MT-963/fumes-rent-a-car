"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";
import { WhatsAppIcon } from "@/components/icons/brand";
import { PageWhatsAppLink } from "./page-whatsapp";

/** Fixed WhatsApp button: bottom-right in LTR, bottom-left in RTL (logical `end`). */
export function FloatingWhatsApp({ label }: { label: string }) {
  const pathname = usePathname();
  const [atTop, setAtTop] = useState(true);
  useEffect(() => {
    const onScroll = () => setAtTop(window.scrollY <= 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  // The first phone screen of the homepage already has a full-width WhatsApp button in this spot.
  const covered = atTop && isLocale(pathname.slice(1));

  return (
    <PageWhatsAppLink
      aria-label={label}
      title={label}
      className={cn("fixed end-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex size-14 items-center justify-center rounded-xs bg-gold text-ink shadow-[0_8px_24px_rgba(21,23,26,0.18)] transition-colors duration-300 hover:bg-gold-soft max-lg:[body:has([data-inquiry-bar])_&]:hidden md:end-8 md:bottom-8", covered && "max-md:hidden")}
    >
      <WhatsAppIcon className="size-7" />
    </PageWhatsAppLink>
  );
}
