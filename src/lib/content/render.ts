import "server-only";
import type { DestinationCard, PostCard } from "@/lib/data/content";
import type { VehicleView } from "@/lib/data/types";
import type { Locale } from "@/lib/i18n/config";
import { plainText, sanitizeBody } from "./html";

export type TocEntry = { id: string; text: string; level: 2 | 3 };

type Context = {
  locale: Locale; posts: PostCard[]; destinations: DestinationCard[]; vehicles: VehicleView[]; whatsappUrl: string;
  /** Label before an image credit, e.g. "Photo". */
  creditLabel: string;
};

const PAGES: Record<string, string> = { home: "", vehicles: "/vehicles", fleet: "/vehicles", services: "/services", destinations: "/destinations", blog: "/blog", faq: "/faq", contact: "/contact", about: "/about", compare: "/compare", "find-my-car": "/find-my-car", find: "/find-my-car", gallery: "/gallery", offers: "/offers" };

/** Address of a link written in a text, or null when its target is not published. */
function resolveLink(href: string, c: Context): string | null {
  const [, scheme, key] = href.match(/^(article|destination|vehicle|page|whatsapp):(.*)$/) ?? [];
  if (!scheme) return href;
  if (scheme === "whatsapp") return c.whatsappUrl;
  let path: string | undefined;
  if (scheme === "page") path = PAGES[key];
  if (scheme === "article") path = c.posts.find((p) => p.key === key)?.paths[c.locale];
  if (scheme === "destination") path = c.destinations.find((d) => d.key === key)?.paths[c.locale];
  if (scheme === "vehicle") path = c.vehicles.some((v) => v.slug === key) ? `/vehicles/${key}` : undefined;
  return path === undefined ? null : `/${c.locale}${path}`;
}

const WIDTHS = [640, 1080, 1600];
/** Same optimiser as next/image. SVG and foreign hosts are left as they are. */
function responsiveImage(src: string) {
  const ours = src.startsWith("/") || src.includes("/storage/v1/object/public/");
  if (!ours) return `src="${src}"`;
  const url = (w: number) => `/_next/image?url=${encodeURIComponent(src)}&amp;w=${w}&amp;q=80`;
  return `src="${url(1080)}" srcset="${WIDTHS.map((w) => `${url(w)} ${w}w`).join(", ")}" sizes="(min-width: 1024px) 46rem, 100vw"`;
}

/** Cleans an article text and prepares it for the page: heading anchors, links, images with their credit, scrolling tables. */
export function renderBody(html: string, c: Context): { html: string; toc: TocEntry[] } {
  const toc: TocEntry[] = [];
  const out = sanitizeBody(html)
    .replace(/<(h2|h3)>([\s\S]*?)<\/\1>/g, (whole, tag: "h2" | "h3", inner: string) => {
      const text = plainText(inner).replace(/&amp;/g, "&");
      if (!text) return "";
      const id = `s-${toc.length + 1}`;
      toc.push({ id, text, level: tag === "h2" ? 2 : 3 });
      return `<${tag} id="${id}">${inner}</${tag}>`;
    })
    .replace(/<a(?: href="([^"]*)")?>([\s\S]*?)<\/a>/g, (_, href: string | undefined, inner: string) => {
      const target = href ? resolveLink(href, c) : null;
      if (!target) return inner;
      const external = /^https?:/.test(target);
      return `<a href="${target}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""}>${inner}</a>`;
    })
    .replace(/<p>(<img [^>]*>)<\/p>/g, "$1")
    .replace(/<img [^>]*>/g, (img) => {
      const attr = (name: string) => img.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1] ?? "";
      const size = attr("width") && attr("height") ? ` width="${attr("width")}" height="${attr("height")}"` : "";
      const credit = attr("title");
      return `<figure><img ${responsiveImage(attr("src"))} alt="${attr("alt")}"${size} loading="lazy" decoding="async">${credit ? `<figcaption>${c.creditLabel}: ${credit}</figcaption>` : ""}</figure>`;
    })
    .replace(/<table>[\s\S]*?<\/table>/g, (table) => `<div class="table-scroll" tabindex="0" role="region">${table}</div>`);
  return { html: out, toc };
}
