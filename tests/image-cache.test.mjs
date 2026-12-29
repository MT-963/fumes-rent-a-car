/** Tests of the photo cache used on Cloudflare: npm run test:images */
import { strict as assert } from "node:assert";
import { test } from "node:test";
import { cachedImage, imageCacheKey, isImageRequest } from "../cloudflare/image-cache.mjs";

const image = (query, accept = "image/avif,image/webp,*/*", method = "GET") => new Request(`https://example.com/_next/image?${query}`, { method, headers: { accept } });
function setup(answer) {
  const store = new Map(), pending = [];
  let renders = 0;
  const cache = { match: async (key) => store.get(key)?.clone(), put: async (key, res) => void store.set(key, res) };
  const ask = async (request) => {
    const res = await cachedImage(request, { waitUntil: (p) => pending.push(p) }, cache, async () => (renders++, answer()));
    await Promise.all(pending);
    return res;
  };
  return { ask, store, renders: () => renders };
}
const photo = () => new Response("photo", { headers: { "content-type": "image/avif", "set-cookie": "a=1" } });

test("a photo is resized once, then answered from the cache with the same content", async () => {
  const { ask, renders } = setup(photo);
  const first = await ask(image("url=%2Fa.jpg&w=640&q=80"));
  const second = await ask(image("url=%2Fa.jpg&w=640&q=80"));
  assert.equal(renders(), 1);
  assert.equal(await first.text(), "photo");
  assert.equal(await second.text(), "photo");
  assert.match(second.headers.get("cache-control"), /max-age=86400/);
  assert.equal(second.headers.get("set-cookie"), null);
});
test("size, quality, photo and format each have their own entry; other parameters do not", () => {
  const base = imageCacheKey(image("url=%2Fa.jpg&w=640&q=80"));
  assert.equal(imageCacheKey(image("q=80&w=640&url=%2Fa.jpg&junk=1")), base);
  for (const other of [image("url=%2Fb.jpg&w=640&q=80"), image("url=%2Fa.jpg&w=828&q=80"), image("url=%2Fa.jpg&w=640&q=70"), image("url=%2Fa.jpg&w=640&q=80", "image/webp"), image("url=%2Fa.jpg&w=640&q=80", "*/*")])
    assert.notEqual(imageCacheKey(other), base);
});
test("errors are passed on and never kept", async () => {
  for (const answer of [() => new Response("limit", { status: 500 }), () => new Response("<html>", { headers: { "content-type": "text/html" } })]) {
    const { ask, store, renders } = setup(answer);
    await ask(image("url=%2Fa.jpg&w=640&q=80"));
    await ask(image("url=%2Fa.jpg&w=640&q=80"));
    assert.equal(renders(), 2);
    assert.equal(store.size, 0);
  }
});
test("only photo requests use the cache", () => {
  assert.ok(isImageRequest(image("url=%2Fa.jpg&w=640&q=80")));
  assert.ok(!isImageRequest(image("url=%2Fa.jpg&w=640&q=80", "*/*", "POST")));
  for (const path of ["/tr", "/admin", "/api/track", "/_next/imagex"]) assert.ok(!isImageRequest(new Request(`https://example.com${path}`)));
});
