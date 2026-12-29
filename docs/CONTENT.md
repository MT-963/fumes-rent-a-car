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

Not connected. Reviews are typed in by an administrator, with their source and
an optional link. Only real reviews may be entered.

The database is ready for an official connection: `reviews.source` has the value
`google` and `reviews.external_id` is unique, so an import can update a review
instead of adding it twice. It would need:

1. a verified Google Business Profile for FUMES, and approved access to the
   Google Business Profile API (or a Places API key),
2. the credentials as server-only environment variables, never `NEXT_PUBLIC_`,
3. a scheduled server job that saves reviews **unpublished**, following Google's
   rules on showing and storing them.

Reviews must not be collected by scraping.

The website shows only a link to the reviews on Google, never the score, the
stars, the number of reviews or copied texts:

- Türkiye's advertising regulation (Ticari Reklam ve Haksız Ticari Uygulamalar
  Yönetmeliği, art. 28/B, in force since 1 August 2026) does not allow
  publishing reviews from a channel that cannot verify the purchase, or using
  them in advertising. Its definition of a review includes scores and stars.
- Google asks for the reviewer's consent before a review is used in marketing.

A review entered in the admin must therefore come from a customer whose rental
FUMES can prove. Reviews must not be chosen by whether they are positive, and
stay up for at least a year.
