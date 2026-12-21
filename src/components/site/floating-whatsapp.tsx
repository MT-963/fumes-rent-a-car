import { WhatsAppIcon } from "@/components/icons/brand";

/** Fixed WhatsApp button: bottom-right in LTR, bottom-left in RTL (logical `end`). */
export function FloatingWhatsApp({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="group fixed end-4 max-lg:[body:has([data-inquiry-bar])_&]:hidden bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex items-center md:end-8 md:bottom-8"
    >
      <span className="pointer-events-none me-3 hidden translate-x-2 rounded-xs bg-ink px-3 py-2 text-xs font-semibold whitespace-nowrap text-white opacity-0 shadow-lg transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 md:block rtl:-translate-x-2">
        {label}
      </span>
      <span className="relative flex size-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-[0_10px_30px_-8px_rgba(37,211,102,0.65)] transition-transform duration-300 group-hover:scale-105 group-active:scale-95 md:size-[60px]">
        <span aria-hidden className="absolute inset-0 rounded-full bg-whatsapp motion-safe:animate-pulse-ring" />
        <WhatsAppIcon className="relative size-7" />
      </span>
    </a>
  );
}
