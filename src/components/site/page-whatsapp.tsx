"use client";
import { createContext, useContext, type ComponentProps, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { fmt } from "@/lib/i18n/format";
import type { Dictionary } from "@/lib/i18n/dictionaries/tr";

type Config = {
  number: string;
  messages: Dictionary["whatsapp"];
  /** slug → translated vehicle name */
  vehicles: Record<string, string>;
};

const Ctx = createContext<Config | null>(null);

export function PageWhatsAppProvider({ children, ...config }: Config & { children: ReactNode }) {
  return <Ctx.Provider value={config}>{children}</Ctx.Provider>;
}

/** WhatsApp link whose message matches the page the visitor is on, in their language. */
export function usePageWhatsAppUrl(): string {
  const config = useContext(Ctx);
  const [, , section, slug] = usePathname().split("/");
  if (!config) throw new Error("usePageWhatsAppUrl must be used inside PageWhatsAppProvider");
  const { messages, vehicles, number } = config;
  let message: string = messages.general;
  if (!section) message = messages.home;
  else if (section === "vehicles") message = slug && vehicles[slug] ? fmt(messages.vehicle, { vehicle: vehicles[slug] }) : messages.fleet;
  else if (section === "about") message = messages.about;
  else if (section === "contact") message = messages.contact;
  return buildWhatsAppUrl(number, message);
}

export function PageWhatsAppLink(props: Omit<ComponentProps<"a">, "href">) {
  return <a href={usePageWhatsAppUrl()} target="_blank" rel="noopener noreferrer" {...props} />;
}
