# FUMES social media kit

Finished Turkish designs for Instagram and WhatsApp Status, and the templates that make them.
Nothing here is loaded by the website.

| Folder | What is in it |
| --- | --- |
| `exports/instagram-posts/` | 12 feed posts, 1080 x 1350, with square versions in `kare/` |
| `exports/instagram-stories/` | 10 Stories, 1080 x 1920 |
| `exports/whatsapp-status/` | 3 general Status designs, 1080 x 1920 |
| `exports/vehicle-campaigns/` | Post, square, Story and Status for each of the four vehicles |
| `exports/highlights/`, `exports/profile/` | Highlights covers and the profile picture |
| `exports/bos-sablonlar/` | Empty offer template. Fill it with a real, approved offer first |
| `captions/captions.md` | Captions, profile text, WhatsApp links, Story notes |
| `studio-presets.json` | Campaign copy for the Marketing Studio |
| `kaynak/` | Templates (`sablonlar.mjs`), texts (`tasarimlar.mjs`), vehicle facts, photos, fonts, logo |
| `araclar/` | Scripts |

## Change a text or a vehicle fact

1. Edit `kaynak/tasarimlar.mjs` (texts) or `kaynak/araclar.json` (facts, copied from the vehicles table on 2026-12-22).
2. Run `node araclar/export.mjs`, or `node araclar/export.mjs duster` for matching files only.
   The script stops with an error if text leaves the safe area or overlaps other text or the logo.
3. For captions, edit `araclar/captions.mjs` and run it.

## Photos

`araclar/prepare_photos.py` splits a website photo into the car and its darkened surroundings.
Hue, shape, badges and plates of the car are untouched; its exposure is lowered evenly
(5%, and 20% for the white Bayon). The masks came from BiRefNet.

## Open points

- Dacia Sandero: automatic, confirmed by the company on 2026-12-22. Website gallery photo 2 shows a manual
  gear lever and needs replacing. It is not used here. The exterior carries a Stepway badge; to rename
  the car, change `name` in `kaynak/araclar.json`.
- Citroën C5 Aircross: gallery photos 3 and 4 look like the previous generation, so they are not used.
