# FUMES print materials and QR codes

Everything FUMES prints, built from one set of sources. It is separate from the website and has its own dependencies.

## What is here

| Folder | Contents |
| --- | --- |
| `config.json` | Phone number, website address, staff names, car names. Change these, then rebuild |
| `src/` | Artwork (`pieces.mjs`, `style.css`) and the build and check scripts |
| `photos/` | The website's own vehicle photos with the surroundings darkened. The cars are untouched |
| `office/` | Letterhead for Word |
| `email-signature/` | Email signature and its logo |
| `whatsapp-business/` | Profile photo, cover and texts |
| `fonts/` | Fixed-weight cuts of the brand fonts. Install the Manrope files to use the Word letterhead |
| `out/` | Results of a build. Not stored in Git |

## Website address

The codes open `siteUrl` from `config.json`, `https://fumescarrental.com`. The printed text is `siteDisplay`, `www.fumescarrental.com`, which redirects to the same site. Printed codes stop working if the domain lapses, so keep it renewed. To change it:

1. Edit `siteUrl` and `siteDisplay` in `config.json`.
2. Run:

   ```bash
   npm install
   npm run build
   python3 src/office.py
   ```

This makes QR codes for the website and for each car page in Turkish, Arabic and English (`/tr/vehicles/renault-duster` and so on), three website QR cards, and the address on the business card, letterhead, flyer, poster and email signature. Every code is read back during the build, which stops if one is wrong. The website must already answer at that address, so open a few codes with a phone before printing.

Only the codes: `npm run qr`. Car page codes use the website's slugs, so keep `config.json` in step if a slug changes.

## Staff business cards

Add people to `config.json` and rebuild. Each gets a `kartvizit-<name>.pdf`.

```json
"people": [{ "name": "…", "title": "…" }]
```

## Build options

- `CHROME_PATH`: use an installed Chrome or Chromium. Otherwise run `npx playwright install chromium` once.
- `ICC_PROFILE`: path to `ISOcoated_v2_300_eci.icc` (free from eci.org). With Ghostscript installed, this also writes the CMYK files. Use this profile only: the build turns its version of black text into plain black ink.
- `node src/build.mjs --only el-ilani` builds one piece.

## Checks

`python3 src/verify.py` reads every QR code from the finished PDFs with two decoders and in a simulated phone photo, and checks bleed, fonts, ink and that the logo is unchanged.

The logo is `../logo/FUMES-white.png` on dark and photo backgrounds and `../logo/FUMES-black.png` on light ones, used exactly as supplied.

`python3 src/mockups.py` renders the mockups with Blender (`pip install bpy`).
