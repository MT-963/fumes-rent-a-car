"use client";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { Locale } from "@/lib/i18n/config";
import type { InquiryDictionary } from "@/lib/i18n/dictionaries/inquiry-tr";
import type { ServiceDefinition } from "@/lib/inquiry/services";
import { patchInquiry, useInquiry } from "@/lib/inquiry/store";
import { InquiryPanel } from "./inquiry-panel";

/** What the request needs to know about a car. Every published car is in this list. */
export type InquiryVehicle = {
  slug: string;
  name: string;
  imageUrl: string | null;
  /** Recorded specifications, already translated. */
  specs: string[];
  seats: number | null;
  bags: { large: number; small: number } | null;
};

type Config = { locale: Locale; t: InquiryDictionary; vehicles: InquiryVehicle[]; services: ServiceDefinition[]; whatsappNumber: string };
type Value = Config & { openPanel: (slug?: string) => void };
const Ctx = createContext<Value | null>(null);

export function InquiryProvider({ children, locale, t, vehicles, services, whatsappNumber }: Config & { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const openPanel = useCallback((slug?: string) => {
    if (slug) patchInquiry({ vehicle: slug });
    setOpen(true);
  }, []);
  const value = useMemo(() => ({ locale, t, vehicles, services, whatsappNumber, openPanel }), [locale, t, vehicles, services, whatsappNumber, openPanel]);
  return (
    <Ctx.Provider value={value}>
      {children}
      <InquiryPanel open={open} onClose={() => setOpen(false)} />
    </Ctx.Provider>
  );
}

export function useInquiryConfig(): Value {
  const value = useContext(Ctx);
  if (!value) throw new Error("useInquiryConfig must be used inside InquiryProvider");
  return value;
}

/** The chosen car, or `gone` when it was unpublished after it had been chosen. */
export function useChosenVehicle(): { vehicle: InquiryVehicle | null; gone: boolean } {
  const { vehicles } = useInquiryConfig();
  const slug = useInquiry().vehicle;
  const vehicle = vehicles.find((v) => v.slug === slug) ?? null;
  return { vehicle, gone: slug !== null && !vehicle };
}
