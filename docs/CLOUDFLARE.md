# Hosting on Cloudflare Workers

This lives on the `cloudflare` branch. The live site stays on Vercel and deploys from `main`.

## Deploy

1. `npm ci`
2. Put the three public values from `.env.example` in `.env.local`. They are built into the site.
   `NEXT_PUBLIC_SITE_URL` is `https://www.fumescarrental.com`. The site address in Admin > Settings > SEO wins
   over it, so keep both the same.
3. `npx wrangler login`
4. Only for a new Cloudflare account (the ids of the current one are in `wrangler.jsonc`): `npx wrangler kv namespace create fumes-rent-a-car-cache` and
   `npx wrangler d1 create fumes-rent-a-car-tags`, then add the printed `id` and `database_id` to
   `wrangler.jsonc`.
5. `npm run cf:build && npm run cf:deploy`

`npm run cf:preview` runs the same worker locally.

## Limits to watch on the free plan

- 10 ms of CPU time per request. Measured locally: public pages 12 to 14 ms, admin pages 23 to 34 ms.
  On the trial deployment (69 requests, 2026-12-25) the median was 10.4 ms, one in ten took over 58 ms and the
  highest was 333 ms; none was refused. Above the limit Cloudflare may answer with error 1102; the paid plan removes the problem.
- 1,000 KV writes per day, reset at 00:00 UTC. A deployment writes about 195 and every refreshed page one.
  Refreshing every 5 minutes used 2,053 in a day, so on this branch pages refresh once a day (`revalidate`
  in `src/app/[locale]/layout.tsx`, `sitemap.ts`, `robots.ts`; `main` keeps 5 minutes). Saving in this
  site's admin panel still refreshes every page. Scheduled articles and ending offers can be a day late.
- KV is eventually consistent, so a change made in the admin panel can take a little longer to
  appear everywhere.

## Building on Windows

The build stops with `EPERM: operation not permitted, symlink` unless Windows allows symlinks
(Developer Mode). Build on Linux, or let Cloudflare build from GitHub.

## Photos

Cloudflare does not cache what the Images binding returns. `cloudflare/worker.mjs` (the `main` of
`wrangler.jsonc`) sits in front of the OpenNext worker and keeps every resized photo: 30 days at
Cloudflare, one day in the browser. Pages are not cached there. If a photo in `public/` is replaced,
give the new file a new name. Test: `npm run test:images`.

## Domain

`fumescarrental.com` is registered at GoDaddy and uses Cloudflare's name servers. `wrangler.jsonc` ties it
and `www` to the worker; `next.config.ts` sends the bare address to `www`. Don't add a
Cloudflare redirect rule in the other direction: the two would loop. A deployment fails while the
domain is not active in Cloudflare.
