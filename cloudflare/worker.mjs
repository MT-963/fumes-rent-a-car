/** Entry point on Cloudflare: the OpenNext worker, plus the photo cache. */
import openNext from "../.open-next/worker.js";
import { cachedImage, isImageRequest } from "./image-cache.mjs";

const worker = {
  fetch(request, env, ctx) {
    const render = () => openNext.fetch(request, env, ctx);
    return isImageRequest(request) ? cachedImage(request, ctx, caches.default, render) : render();
  },
};
export default worker;

export { DOQueueHandler } from "../.open-next/worker.js";
