import type { Dictionary } from "@/lib/i18n/dictionaries/tr";
import { fmt } from "@/lib/i18n/format";

/** Official fallback number (international format, digits only). */
export const DEFAULT_WHATSAPP_NUMBER = "905616119228";

export function normalizeWhatsAppNumber(input: string | null | undefined): string {
  const digits = (input ?? "").replace(/\D/g, "");
  return /^[1-9]\d{7,14}$/.test(digits) ? digits : DEFAULT_WHATSAPP_NUMBER;
}

/** https://wa.me/<number>?text=<encoded message> */
export function buildWhatsAppUrl(number: string, message?: string): string {
  const base = `https://wa.me/${normalizeWhatsAppNumber(number)}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export type WhatsAppPage = "home" | "fleet" | "about" | "contact" | "general";

/** Message for the page the customer is writing from. */
export function pageWhatsAppMessage(dict: Dictionary, page: WhatsAppPage): string {
  return dict.whatsapp[page];
}

export function vehicleWhatsAppMessage(dict: Dictionary, vehicleName: string): string {
  return fmt(dict.whatsapp.vehicle, { vehicle: vehicleName });
}
