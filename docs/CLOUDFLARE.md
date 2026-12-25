# Hosting on Cloudflare Workers (trial)

This lives on the `cloudflare` branch. The live site stays on Vercel and deploys from `main`.

## Deploy

1. `npm ci`
2. Put the three public values from `.env.example` in `.env.local`. They are built into the site.
   Until the final domain is chosen, `NEXT_PUBLIC_SITE_URL` stays the address of the live site, so
   that search engines do not see the trial as a second website.
3. `npx wrangler login`
4. First time only: `npx wrangler kv namespace create fumes-rent-a-car-cache` and
   `npx wrangler d1 create fumes-rent-a-car-tags`, then add the printed `id` and `database_id` to
   `wrangler.jsonc`.
5. `npm run cf:build && npm run cf:deploy`

`npm run cf:preview` runs the same worker locally.

## Limits to watch on the free plan

- 10 ms of CPU time per request. Measured locally: public pages 12 to 14 ms, admin pages 23 to 34 ms.
  Above the limit Cloudflare may answer with error 1102; the paid plan removes the problem.
- 1,000 KV writes per day. Every deployment and every refreshed page writes to KV.
- KV is eventually consistent, so a change made in the admin panel can take a little longer to
  appear everywhere.
