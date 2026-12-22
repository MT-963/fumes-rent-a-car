"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/** The page marks what it shows with data-track="vehicle:slug" (or post, destination). */
function pageContent(): { type: string; slug: string } | null {
  const [type, slug] = document.querySelector<HTMLElement>("main [data-track]")?.dataset.track?.split(":") ?? [];
  return type && slug ? { type, slug } : null;
}

function send(event: "page_view" | "whatsapp_click", locale: string, content: { type: string; slug: string } | null, referrer = "") {
  const body = JSON.stringify({ event, path: window.location.pathname, locale, type: content?.type ?? null, slug: content?.slug ?? null, referrer });
  if (!navigator.sendBeacon?.("/api/track", body)) fetch("/api/track", { method: "POST", body, keepalive: true }).catch(() => {});
}

const optedOut = () => navigator.doNotTrack === "1" || (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;

/** First-party, cookie-free counting of page views and WhatsApp clicks. Message texts are never read. */
export function Tracker({ locale }: { locale: string }) {
  const pathname = usePathname();
  const first = useRef(true);
  const skip = pathname.split("/")[2] === "preview";

  useEffect(() => {
    if (skip || optedOut()) return;
    // A short wait lets redirects finish and ignores pages that are left at once.
    const timer = setTimeout(() => {
      let referrer = "";
      if (first.current && document.referrer) {
        const host = new URL(document.referrer).hostname;
        if (host !== window.location.hostname) referrer = host;
      }
      first.current = false;
      send("page_view", locale, pageContent(), referrer);
    }, 500);
    return () => clearTimeout(timer);
  }, [pathname, locale, skip]);

  useEffect(() => {
    if (skip || optedOut()) return;
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.("a[href^='https://wa.me/']");
      // Links without a number belong to the share buttons.
      if (!link || !/^https:\/\/wa\.me\/\d/.test(link.getAttribute("href") ?? "")) return;
      const vehicle = link.closest<HTMLElement>("[data-vehicle]")?.dataset.vehicle;
      send("whatsapp_click", locale, vehicle ? { type: "vehicle", slug: vehicle } : pageContent());
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [locale, skip]);
  return null;
}
