import type { Locale } from "@/lib/i18n/config";
import type { LayoutKey } from "./types";

type Copy = { headline: string; text: string; cta: string };

/**
 * Starting copy for each layout. {vehicle} is replaced with the vehicle name.
 * "offer" is empty on purpose: only the company can state an offer.
 */
export const LAYOUT_COPY: Record<LayoutKey, Record<Locale, Copy>> = {
  showcase: {
    tr: { headline: "Yola {vehicle} ile çıkın.", text: "Detaylı bilgi için bizimle iletişime geçin.", cta: "WhatsApp üzerinden bilgi alın" },
    ar: { headline: "انطلق مع {vehicle}.", text: "تواصل معنا لمعرفة التفاصيل.", cta: "استفسر عبر واتساب" },
    en: { headline: "Take the road in the {vehicle}.", text: "Get in touch for the details.", cta: "Ask us on WhatsApp" },
  },
  editorial: {
    tr: { headline: "Yolculuğunuza yakışan bir araç.", text: "Size uygun aracı birlikte seçelim.", cta: "WhatsApp üzerinden bilgi alın" },
    ar: { headline: "سيارة تليق برحلتك.", text: "لنختر معًا السيارة المناسبة لك.", cta: "استفسر عبر واتساب" },
    en: { headline: "A car that suits your journey.", text: "Let us choose the right one together.", cta: "Ask us on WhatsApp" },
  },
  specs: {
    tr: { headline: "{vehicle}", text: "", cta: "WhatsApp üzerinden bilgi alın" },
    ar: { headline: "{vehicle}", text: "", cta: "استفسر عبر واتساب" },
    en: { headline: "{vehicle}", text: "", cta: "Ask us on WhatsApp" },
  },
  inquiry: {
    tr: { headline: "Aracınızı bir mesajla bulun.", text: "Nereye gideceğinizi yazın, size uygun aracı önerelim.", cta: "Bize WhatsApp'tan yazın" },
    ar: { headline: "رسالة واحدة تكفي لتجد سيارتك.", text: "أخبرنا بوجهتك، ونقترح عليك السيارة المناسبة.", cta: "راسلنا عبر واتساب" },
    en: { headline: "Find your car with one message.", text: "Tell us where you are going and we will suggest the right car.", cta: "Message us on WhatsApp" },
  },
  offer: {
    tr: { headline: "", text: "", cta: "WhatsApp üzerinden bilgi alın" },
    ar: { headline: "", text: "", cta: "استفسر عبر واتساب" },
    en: { headline: "", text: "", cta: "Ask us on WhatsApp" },
  },
};

export type CampaignPreset = Copy & {
  id: string;
  name: string;
  /** null = suits any vehicle */
  vehicleSlug: string | null;
  layout: LayoutKey;
  caption: string;
};
