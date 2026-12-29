import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { defaultLocale, isLocale, type Locale } from "@/lib/i18n/config";
import { localeFromHeader } from "@/lib/i18n/negotiate";

/* -------------------------------------------------------------------------
 * 1. Locale routing: "/vehicles" -> "/ar/vehicles". The language the visitor
 *    picked on the site comes first, then the language of the device, then the
 *    site default. An address that already names a language is left alone.
 * 2. Admin: refresh the Supabase session cookie and send signed-out
 *    visitors to /admin/login. (Real authorization happens server-side in
 *    the admin layout, every server action, and Postgres RLS.)
 * ----------------------------------------------------------------------- */

let cachedDefault: { value: Locale; at: number } | null = null;

async function siteDefaultLocale(): Promise<Locale> {
  if (cachedDefault && Date.now() - cachedDefault.at < 5 * 60_000) return cachedDefault.value;
  let value: Locale = defaultLocale;
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (url && key) {
      const res = await fetch(`${url}/rest/v1/site_settings?select=setting_value&setting_key=eq.general`, {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
        signal: AbortSignal.timeout(1500),
      });
      if (res.ok) {
        const rows = (await res.json()) as { setting_value?: { defaultLocale?: string } }[];
        const candidate = rows[0]?.setting_value?.defaultLocale;
        if (isLocale(candidate)) value = candidate;
      }
    }
  } catch {
    // fall back to the built-in default
  }
  cachedDefault = { value, at: Date.now() };
  return value;
}

async function handleAdmin(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
      },
    },
  });

  // getClaims() verifies the JWT; it also refreshes an expired session.
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims?.sub);
  const isLogin = request.nextUrl.pathname === "/admin/login";

  if (!signedIn && !isLogin) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/admin/login";
    loginUrl.search = "";
    const redirect = NextResponse.redirect(loginUrl);
    for (const c of response.cookies.getAll()) redirect.cookies.set(c);
    return redirect;
  }
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return handleAdmin(request);
  }

  const first = pathname.split("/")[1];
  if (isLocale(first)) return NextResponse.next();

  const cookieLocale = request.cookies.get("NEXT_LOCALE")?.value;
  const locale = isLocale(cookieLocale) ? cookieLocale : (localeFromHeader(request.headers.get("accept-language")) ?? (await siteDefaultLocale()));
  const target = request.nextUrl.clone();
  target.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  const response = NextResponse.redirect(target);
  // The answer differs per visitor, so no browser or CDN may reuse it.
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Vary", "Accept-Language, Cookie");
  return response;
}

export const config = {
  matcher: [
    // Everything except Next internals, API routes, metadata files and static assets.
    "/((?!_next/|api/|favicon.ico|icon|apple-icon|opengraph-image|sitemap.xml|robots.txt|manifest.webmanifest|.*\\.[a-zA-Z0-9]+$).*)",
  ],
};
