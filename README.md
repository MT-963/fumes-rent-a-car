# FUMES RENT A CAR

Multilingual car rental website (Turkish, Arabic with full RTL, English) with an
admin panel. Every inquiry goes to WhatsApp. There is no booking engine,
calendar or payment.

- **Public site:** `/tr` (default), `/ar`, `/en`. Home, fleet with filters,
  vehicle details with gallery, about, contact, privacy, terms.
- **Admin panel:** `/admin`. Vehicles (create, edit, hide, feature, order,
  photos), page content in 3 languages, and site settings (company name,
  WhatsApp number, contact details, social links, logo, hero image, SEO),
  vehicle categories and availability.
- **Marketing Studio:** `/admin/marketing`. Exports Instagram, Story and
  WhatsApp Status images from the real vehicle records. See
  [`docs/MARKETING-STUDIO.md`](docs/MARKETING-STUDIO.md).
- **Data:** everything comes from Supabase (Postgres, Auth, Storage, RLS).
  Admin changes appear on the public site straight away.

Stack: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4,
Motion, Lucide, Supabase.

---

## 1. Requirements

- Node.js 20.9 or newer, npm
- A Supabase project
- For local development with a local database (optional): Docker

## 2. Install

```bash
npm install
cp .env.example .env.local
```

Fill in `.env.local`:

| Variable | Where to find it |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase → Project Settings → API Keys → publishable key |
| `NEXT_PUBLIC_SITE_URL` | Your public domain, e.g. `https://www.fumesrentacar.com` |

The app uses **only** the publishable key. All data is protected by Row Level
Security, so this key is safe in the browser. The secret (service role) key is
not needed anywhere. Never put it in a `NEXT_PUBLIC_` variable or commit it.

## 3. Set up the database (once)

Choose one of the two ways.

**A. SQL Editor (simplest).** Open Supabase → SQL Editor → New query, paste the
whole of [`supabase/setup.sql`](supabase/setup.sql) and press Run. It runs in a
single transaction, so if anything fails nothing is changed. Run it once, on an
empty project.

A database that already runs the site is brought up to date with the newest
`supabase/update-*.sql` file instead. Update files only add; they never delete.

**B. Supabase CLI.**

```bash
npx supabase login
npx supabase link --project-ref <your-project-ref>
npx supabase db push
```

Both create:

| Migration | Contents |
| --- | --- |
| `20261221000100_schema.sql` | Tables `vehicles`, `vehicle_translations`, `vehicle_images`, `site_settings`, `page_translations`, `admin_users`, with foreign keys, checks, indexes and `updated_at` triggers |
| `20261221000200_security.sql` | `is_admin()` and RLS on every table. Visitors can only read active vehicles, their translations and photos, public settings and page content. Only admins can write. Transactional RPCs for saving a vehicle, choosing the main photo and reordering |
| `20261221000300_storage.sql` | Public-read buckets `vehicle-images` and `site-assets` (JPEG/PNG/WebP/AVIF, max 5 MB). Only admins can upload, replace or delete |
| `20261221000400_seed.sql` | The 4 initial vehicles (Renault Duster, Dacia Sandero, Hyundai Bayon, Citroën C5 Aircross) with names only, default page texts in 3 languages and default settings. Years, specs, prices and photos are left empty to be filled in from `/admin` |
| `20261221000500_grants.sql` | Explicit table privileges for the API roles (newer Supabase projects don't grant them by default). RLS still decides which rows each role can read or change |
| `20261222000600_categories_availability_campaigns.sql` | `vehicle_categories` (names in 3 languages; public read, admin write), `vehicles.availability`, and `marketing_campaigns` (admins only) |
| `20261222000700_sandero_stepway_name.sql` | Names the Dacia "Sandero Stepway" in 3 languages |

**Updating a database set up before 22 December 2026:** do not run `setup.sql`
again. Run [`supabase/update-2026-12-22.sql`](supabase/update-2026-12-22.sql) in
the SQL Editor. It holds the last two migrations, keeps all existing data and is
safe to run twice. Until then the site works as before, but categories,
availability and saved designs are not available in the admin.

## 4. Secure authentication and create the first admin

1. **Turn off public sign-ups:** Supabase → Authentication → Sign In / Providers
   → Email → turn off **Allow new users to sign up**. Nobody can register;
   admins are created by you only.
2. **Create the admin user:** Authentication → Users → Add user → Create new
   user. Enter the email and a strong password and tick **Auto Confirm User**.
3. **Grant admin rights** in the SQL Editor:

   ```sql
   insert into public.admin_users (user_id)
   select id from auth.users where email = 'admin@your-domain.com';
   ```

4. Sign in at `/admin/login`.

A signed-in user who is not in `admin_users` is refused and signed out, and RLS
blocks them from writing even if they call the API directly. To remove an
admin: `delete from public.admin_users where user_id = '...';`

## 5. Run locally

```bash
npm run dev        # http://localhost:3000
npm run build && npm start
```

### Optional: local Supabase (Docker)

```bash
npm run db:start   # starts Postgres, Auth, Storage, REST and applies migrations
```

Copy the printed API URL and publishable key into `.env.local`. Local
sign-ups are disabled in `supabase/config.jsonc`; create users with the local
Studio or the Auth admin API, then insert them into `admin_users`.

### Useful scripts

| Script | What it does |
| --- | --- |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript |
| `npm run db:reset` | Recreate the local database from the migrations |
| `npm run db:types` | Regenerate `src/lib/supabase/database.types.ts` from the local DB |
| `npm run db:seed:generate` | Regenerate the seed migration from `src/content/defaults.ts` |
| `npm run db:bundle` | Rebuild `supabase/setup.sql` from the migrations |
| `npm run test:e2e` | End-to-end test (see below) |

## 6. Deploy

The live site runs on Cloudflare (branch `cloudflare`, see
`docs/CLOUDFLARE.md` there). Pushes no longer deploy to Vercel: `vercel.json`
turns automatic deployments off. To host a copy on Vercel again, remove that
setting and follow these steps:

1. Import the GitHub repository in Vercel (framework: Next.js).
2. Add the three environment variables from section 2 for Production (and
   Preview if you use it).
3. Deploy, then connect your domain.
4. In `/admin` → Settings → SEO, set the site URL to your final domain. It is
   used for canonical links, `sitemap.xml`, hreflang and Open Graph.
5. Supabase → Authentication → URL Configuration: set **Site URL** to your
   domain. (The admin signs in with email and password, so no other redirect
   URLs are needed.)

Any Node.js host that runs `next build && next start` works the same way.

## 7. How it works

- **Languages.** `/tr`, `/ar`, `/en`. Visitors without a prefix go to their last
  chosen language, otherwise to the language of their device (English when the
  site does not have it), otherwise to the default set in admin. The switcher
  keeps the current page. Arabic uses `dir="rtl"` and an Arabic font. All
  admin-managed text (vehicles, pages, settings) has TR, AR and EN fields; if
  AR or EN is empty, the Turkish text is shown.
- **WhatsApp.** Every button builds
  `https://wa.me/<number>?text=<message>` with a message in the visitor's
  language. Vehicle buttons include the vehicle name. The number comes from
  admin → Settings → Contact. General buttons change their message with the page.
- **Contact form.** Checks the fields and opens WhatsApp with the message ready
  to send. Nothing is stored and no email service is used.
- **Availability.** Optional per vehicle and shown only when set.
- **Freshness.** Public pages are served from Next.js' cache. Every admin save
  calls `revalidatePath`, so changes are live on the next request.
- **Photos.** In the admin they are checked for type and size, resized to at
  most 2400 px, converted to WebP in the browser, then uploaded straight to
  Supabase Storage (allowed by RLS for admins only). The server checks the file
  exists before saving it to the database.
- **Prices.** Optional per vehicle and shown only when "show price" is on.
- **Content (FAQ, services, blog, destinations, offers, reviews, gallery).**
  Managed in admin and described in [docs/CONTENT.md](docs/CONTENT.md): drafts,
  scheduling, sources, prepared articles, statistics and Google reviews.
- **SEO.** Per-page titles and descriptions, canonical and hreflang links, Open
  Graph and Twitter cards, `sitemap.xml`, `robots.txt` (admin excluded),
  JSON-LD for the business, vehicles and breadcrumbs.

## 8. End-to-end tests

`tests/e2e.mjs` drives a real Chrome through the whole loop: login (wrong
password, non-admin refused), creating a vehicle with photos, checking it on the
public site in all 3 languages with the right WhatsApp links, editing, changing
and deleting photos, categories and availability, Marketing Studio exports and
saved designs, the contact form, hiding and republishing, editing page content and the
WhatsApp number, deleting the vehicle, and logging out. It restores everything
it changes. Run it against a local or staging database, not production.

```bash
BASE_URL=http://localhost:3000 \
ADMIN_EMAIL=... ADMIN_PASSWORD=... \
NONADMIN_EMAIL=... NONADMIN_PASSWORD=... \
TEST_IMAGE_DIR=/path/to/jpgs CHROME_PATH=/path/to/chrome \
npm run test:e2e
```

`npm run test:content` does the same for the content features and the database
rules. It also needs `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`, and refuses
to run against a remote database. `npm run test:match` checks Find my car.
`npm run test:inquiry` and `npm run test:inquiry:e2e` check the rental request
(see [docs/RENTAL-REQUEST.md](docs/RENTAL-REQUEST.md)).

## 9. Before going live

- [ ] Sign-ups turned off in Supabase Auth
- [ ] Admin user created and added to `admin_users`
- [ ] Vehicle years, specs, prices (optional) and photos filled in
- [ ] Contact details: email, address, working hours, map link (admin → Settings)
- [ ] Social media links, hero image
- [ ] Dacia Sandero Stepway interior photo replaced (the current one shows a manual gear lever; the car is automatic)
- [ ] **Privacy policy and terms reviewed by a lawyer.** The texts provided are
      drafts and are marked as needing review
- [ ] About page text checked (no company history was invented; add yours)
- [ ] Site URL set in admin → Settings → SEO
- [ ] If the Supabase secret key was ever shared, rotate it (Project Settings → API Keys)
