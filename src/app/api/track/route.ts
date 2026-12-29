import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { locales } from "@/lib/i18n/config";
import { createPublicClient } from "@/lib/supabase/public";

const schema = z.object({
  event: z.enum(["page_view", "whatsapp_click"]),
  path: z.string().max(300).regex(/^\/(tr|ar|en)(\/[\w%.-]*)*$/),
  locale: z.enum(locales),
  type: z.enum(["vehicle", "post", "destination"]).nullable(),
  slug: z.string().max(160).regex(/^[a-z0-9-]+$/).nullable(),
  referrer: z.string().max(120).regex(/^[a-z0-9.-]*$/i),
});
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|headless|lighthouse|monitor/i;
const done = () => new NextResponse(null, { status: 204 });

/**
 * Receives anonymous events from our own pages. The address and browser name
 * are passed on once, to be hashed with a salt that lives for one day, and
 * are not stored. The country is the one the hosting platform reports.
 */
export async function POST(request: NextRequest) {
  const site = request.headers.get("sec-fetch-site");
  const agent = request.headers.get("user-agent") ?? "";
  if ((site && site !== "same-origin") || !agent || BOT.test(agent)) return done();
  // Administrators do not count as visitors.
  if (request.cookies.getAll().some((c) => /^sb-.*-auth-token/.test(c.name))) return done();

  const text = await request.text();
  if (text.length > 1000) return done();
  let input: unknown;
  try {
    input = JSON.parse(text);
  } catch {
    return done();
  }
  const parsed = schema.safeParse(input);
  if (!parsed.success) return done();
  const e = parsed.data;
  const ip = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "";
  const country = request.headers.get("cf-ipcountry") ?? "";
  const device = /ipad|tablet|(android(?!.*mobile))/i.test(agent) ? "tablet" : /mobi|iphone|android/i.test(agent) ? "mobile" : "desktop";
  const optional = (value: string | null) => (value || null) as string;

  await createPublicClient().rpc("track_event", {
    p_event: e.event, p_path: e.path, p_locale: e.locale, p_content_type: optional(e.slug && e.type), p_content_slug: optional(e.type && e.slug),
    p_referrer: optional(e.referrer.toLowerCase().replace(/^www\./, "")), p_country: optional(/^[A-Z]{2}$/.test(country) ? country : null), p_device: device, p_fingerprint: `${ip}|${agent}`,
  });
  return done();
}
