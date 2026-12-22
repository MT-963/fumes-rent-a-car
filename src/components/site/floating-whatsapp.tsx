"use client";
import { WhatsAppIcon } from "@/components/icons/brand";
import { PageWhatsAppLink } from "./page-whatsapp";

/** Fixed WhatsApp button: bottom-right in LTR, bottom-left in RTL (logical `end`). */
export function FloatingWhatsApp({ label }: { label: string }) {
  return (
    <PageWhatsAppLink
      aria-label={label}
      title={label}
      className="fixed end-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex size-14 items-center justify-center rounded-xs bg-ivory text-ink transition-colors duration-300 hover:bg-gold max-lg:[body:has([data-inquiry-bar])_&]:hidden md:end-8 md:bottom-8"
    >
      <WhatsAppIcon className="size-7" />
    </PageWhatsAppLink>
  );
}
