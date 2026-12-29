/**
 * Keeps resized photos in Cloudflare's cache.
 *
 * Cloudflare does not cache what the Images binding returns, so without this
 * every visit resized every photo again (0.5 to 1 second each) and browsers
 * were given no permission to keep the result.
 *
 * Only /_next/image is touched: pages must not be cached here, or a change
 * made in the admin would not show at once.
 */
const FORMATS = ["image/avif", "image/webp"];

/** One cache entry per photo, size, quality and format the browser accepts. */
export function imageCacheKey(request) {
  const url = new URL(request.url);
  const accept = request.headers.get("accept") ?? "";
  const key = new URL("/_next/image", url.origin);
  for (const name of ["url", "w", "q"]) key.searchParams.set(name, url.searchParams.get(name) ?? "");
  key.searchParams.set("format", FORMATS.find((type) => accept.includes(type)) ?? "original");
  return key.toString();
}

export const isImageRequest = (request) => request.method === "GET" && new URL(request.url).pathname === "/_next/image";

export async function cachedImage(request, ctx, cache, render) {
  const key = imageCacheKey(request);
  const hit = await cache.match(key);
  if (hit) return hit;

  const response = await render();
  // Errors are never kept, so a photo that failed once is tried again.
  if (response.status !== 200 || !response.headers.get("content-type")?.startsWith("image/")) return response;

  const headers = new Headers(response.headers);
  headers.delete("set-cookie");
  headers.set("vary", "Accept");
  // One day in the browser, thirty days at Cloudflare.
  headers.set("cache-control", "public, max-age=86400, s-maxage=2592000");
  const kept = new Response(response.body, { status: 200, headers });
  ctx.waitUntil(cache.put(key, kept.clone()));
  return kept;
}
