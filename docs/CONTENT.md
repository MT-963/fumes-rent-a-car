# Content, statistics and reviews

## Publishing

Every content type has an editor in the admin with Turkish, Arabic and English
tabs. A language is shown to visitors only when its required texts are filled
in; the other languages are not affected.

- **Drafts** save themselves while you type. Published items change only when
  you press "Save and update website".
- **Scheduling (blog).** With a future date the article appears by itself, at
  most five minutes after that time. Offers follow their start and end dates in
  the same way.
- **Preview** opens the real page for a signed-in administrator only.
- **Review status** (researching, draft, fact-check, company confirmation,
  reviewed, ready to publish) is a note for the team. It never publishes
  anything. The list has a button that publishes everything marked "ready".
- Unpublished content is blocked by the database itself (Row Level Security),
  so it is absent from the API, the pages, the metadata and the sitemap.

Empty sections (for example reviews without any review) disappear from the
menus, the home page and the sitemap.

## Links inside texts

`article:<key>`, `destination:<key>`, `vehicle:<slug>`, `page:<path>` and
`whatsapp:` are turned into links in the visitor's language. A link to something
unpublished is shown as plain text.

## Prepared content

Researched texts are converted into files of the website:

```bash
npm run content:build -- /path/to/content-research
```

Then an administrator opens **Prepared content** and adds them to the database
as drafts. Existing items are left alone. "Also refresh unpublished drafts"
replaces drafts, never published items. Photos without a licence record are
skipped, and the command lists everything it left out.

## Statistics

Off until an administrator switches them on in **Analytics**.

Stored for each page view or WhatsApp click: time, page, language, the vehicle,
article or destination, referring website, country, device type and a visitor
code. The code is a hash of the address and browser made with a random value
that is deleted the next day, so visitors cannot be followed between days. No
cookie is set and no IP address, name, phone number or message is stored.
Browsers that send "Do Not Track" or Global Privacy Control, known bots and
signed-in administrators are not counted.

- Country comes from Cloudflare's `cf-ipcountry` header. On another host it is
  "unknown".
- WhatsApp clicks are clicks on a button. They are not messages or bookings.
- Before switching it on, add a sentence about it to the privacy policy and
  have it checked together with the rest of the legal texts.

## Google reviews

Every night at 03:10 Turkish time the database asks the Google Business Profile
Reviews API for the score and the reviews (`supabase/migrations/20261229000100_google_reviews.sql`):

- the score, the number of reviews and their date go to the setting `reviews`
  and show on the homepage without approval (the date only above the reviews,
  not under the main heading),
- every review with a text arrives **unpublished** in /admin/reviews and shows
  after the administrator approves it, one by one or all at once. Low scores
  arrive like the others. A review whose text or stars change on Google waits
  for approval again; one that Google no longer returns is deleted,
- the homepage shows the 12 newest approved reviews, the visitor's language first,
- the public pages pick up the night's changes at their daily refresh. "Update
  now" and approving refresh them at once,
- an error changes nothing on the site and is explained in the panel. Google
  content that could not be refreshed for 30 days is deleted (Google's policy).

The work is done inside Supabase (`http`, `pg_cron`, Vault), so the website has
no Google key and Cloudflare needs no secret or schedule. The keys are encrypted
and cannot be read back through the API or the panel.

To connect it, once:

1. Run `supabase/update-2026-12-29-google-reviews.sql` in the Supabase SQL Editor.
2. With the Google account that owns or manages the listing: create a Google
   Cloud project and apply for Business Profile API access with its project
   number ("Application for Basic API Access"; Google answers within 14 days).
   A quota of 0 means that it is not approved yet.
3. In that project enable `businessprofilereviews.googleapis.com` and
   `mybusinessbusinessinformation.googleapis.com`.
4. Set up the OAuth consent screen (external) and publish it **in production**.
   In "Testing" the permission ends after 7 days. Google shows an "unverified
   app" warning; that is expected, because only FUMES uses it.
5. Create an OAuth client (web application) with the redirect address shown in
   /admin/reviews, paste its ID and secret there, and press "Connect".

The Reviews API is `v1alpha`: Google may change it. `npm run test:google` runs
the whole path against a stand-in for Google. Reviews must not be collected by
scraping, and reviews from other places are still typed in by hand.
