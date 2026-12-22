"use client";
import { createContext, useContext, useEffect, useMemo, useState, type ComponentProps, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { fmt } from "@/lib/i18n/format";
import type { Dictionary } from "@/lib/i18n/dictionaries/tr";

type Config = {
  number: string;
  messages: Dictionary["whatsapp"];
  /** slug → translated vehicle name */
  vehicles: Record<string, string>;
  /** First part of the address → message for that section. */
  sections: Record<string, string>;
};
type Override = { path: string; message: string } | null;

const Ctx = createContext<(Config & { override: Override; setOverride: (o: Override) => void }) | null>(null);

export function PageWhatsAppProvider({ children, number, messages, vehicles, sections }: Config & { children: ReactNode }) {
  const [override, setOverride] = useState<Override>(null);
  const value = useMemo(() => ({ number, messages, vehicles, sections, override, setOverride }), [number, messages, vehicles, sections, override]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Lets a page (an article, a destination) set the message of the shared WhatsApp buttons. */
export function PageWhatsAppMessage({ message }: { message: string }) {
  const setOverride = useContext(Ctx)?.setOverride;
  const path = usePathname();
  useEffect(() => {
    setOverride?.({ path, message });
    return () => setOverride?.(null);
  }, [setOverride, path, message]);
  return null;
}

/** WhatsApp link whose message matches the page the visitor is on, in their language. */
export function usePageWhatsAppUrl(): string {
  const config = useContext(Ctx);
  const pathname = usePathname();
  const [, , section, slug] = pathname.split("/");
  if (!config) throw new Error("usePageWhatsAppUrl must be used inside PageWhatsAppProvider");
  const { messages, vehicles, sections, number, override } = config;
  let message: string = messages.general;
  if (override?.path === pathname) message = override.message;
  else if (!section) message = messages.home;
  else if (section === "vehicles") message = slug && vehicles[slug] ? fmt(messages.vehicle, { vehicle: vehicles[slug] }) : messages.fleet;
  else if (section === "about") message = messages.about;
  else if (section === "contact") message = messages.contact;
  else if (Object.hasOwn(sections, section)) message = sections[section];
  return buildWhatsAppUrl(number, message);
}

export function PageWhatsAppLink(props: Omit<ComponentProps<"a">, "href">) {
  return <a href={usePageWhatsAppUrl()} target="_blank" rel="noopener noreferrer" {...props} />;
}
