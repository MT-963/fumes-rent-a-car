import "server-only";
import sanitizeHtml from "sanitize-html";

/** Links written inside texts that point to our own pages, e.g. "destination:uzungol". */
export const INTERNAL_SCHEMES = ["article", "destination", "vehicle", "page", "whatsapp"];

/** The only markup an article may contain. Applied when saving and again when showing. */
export function sanitizeBody(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: ["h2", "h3", "p", "strong", "em", "u", "s", "a", "ul", "ol", "li", "blockquote", "br", "hr", "img", "table", "thead", "tbody", "tr", "th", "td"],
    allowedAttributes: { a: ["href"], img: ["src", "alt", "title", "width", "height"], th: ["colspan", "rowspan"], td: ["colspan", "rowspan"], ol: ["start"] },
    allowedSchemes: ["https", "http", "mailto", "tel", ...INTERNAL_SCHEMES],
    allowedSchemesByTag: { img: ["https", "http"] },
    allowProtocolRelative: false,
    transformTags: { h1: "h2", h4: "h3", h5: "h3", h6: "h3", b: "strong", i: "em" },
  }).trim();
}

export const plainText = (html: string) =>
  sanitizeHtml(html.replace(/<\/(p|h2|h3|li|td|th|blockquote)>/g, "$& "), { allowedTags: [], allowedAttributes: {} }).replace(/\s+/g, " ").trim();

/** Minutes at about 200 words a minute; 0 when there is no text. */
export function readingMinutes(html: string): number {
  const words = plainText(html).split(" ").filter(Boolean).length;
  return words ? Math.max(1, Math.round(words / 200)) : 0;
}
