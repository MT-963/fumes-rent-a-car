# Marketing Studio

`/admin/marketing` makes ready-to-post images from the vehicles in the database.
It runs in the browser and needs no external service.

## Using it

1. Choose a vehicle (or "general"), or pick a ready campaign, which fills in the
   vehicle, layout and Turkish texts.
2. Choose the format:

   | Format | Size |
   | --- | --- |
   | Instagram post | 1080 × 1350 |
   | Instagram square | 1080 × 1080 |
   | Instagram Story | 1080 × 1920 |
   | WhatsApp Status | 1080 × 1920 |

3. Choose a layout, edit the headline and text, choose a photo and adjust its
   position or zoom.
4. Download PNG or JPG, then copy the caption and the WhatsApp link.
5. Give the design a name and save it to open it again later.

Turkish is the default because FUMES' marketing is in Turkish. Arabic and
English remain available.

## Rules built in

- Names, specifications and photos come from the vehicle record. Empty fields
  are left out, never guessed.
- The offer layout starts with no text. Write only offers that are real.
- The logo is the original file, scaled in proportion and never redrawn.
- Photos are cropped or zoomed only. The car itself is never altered.
- Stories keep text clear of the areas Instagram covers.

## Ready campaigns

They are in `src/lib/marketing/campaign-presets.ts`. Add an entry with the same
fields to add a campaign. `vehicleSlug` must match a vehicle's address, or be
`null` for a general campaign.

## Database

Saving designs needs the `marketing_campaigns` table from
`supabase/migrations/20261222000600_categories_availability_campaigns.sql`.
Only admins can read or write it. Without it the studio still makes and exports
images, but cannot save designs.

## Connecting AI image generation (not connected)

No AI service is connected, and the studio says so. The integration point is
`src/lib/marketing/image-provider.ts`. To connect a service:

1. Choose a provider and get an API key. This is a paid external service.
2. Add the key as a **server-only** variable, for example `IMAGE_API_KEY`, in
   `.env.local` and in Vercel. Never use the `NEXT_PUBLIC_` prefix.
3. Implement the `ImageProvider` interface in `src/lib/marketing/` and return it
   from `getImageProvider()` when the key is present.
4. Add a server action that first checks the admin session, as the actions in
   `src/app/admin/_actions/` do, then calls the provider and returns the image.
5. Add a background button to the studio that calls the action.

Generate empty backgrounds only. Never generate or alter a vehicle or the logo.
