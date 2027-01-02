import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const LOCALES = ["tr", "ar", "en"];

const DEFAULT_CONFIG = JSON.parse(readFileSync(path.join(ROOT, "config.json"), "utf8"));

/** Reads config.json. `--site https://…` on the command line overrides siteUrl. */
export function loadConfig(argv = process.argv.slice(2)) {
  const config = structuredClone(DEFAULT_CONFIG);
  const i = argv.indexOf("--site");
  if (i >= 0) {
    config.siteUrl = argv[i + 1];
    config.siteDisplay = null;
  }
  if (config.siteUrl) {
    const url = new URL(config.siteUrl);
    if (url.protocol !== "https:") throw new Error(`siteUrl must start with https:// (got ${config.siteUrl})`);
    config.siteUrl = url.origin;
    config.siteDisplay ??= url.host;
  }
  return config;
}

const MESSAGES = {
  tr: {
    general: "Merhaba, araç kiralama hakkında bilgi almak istiyorum.",
    vehicle: (v) => `Merhaba, ${v} aracı hakkında bilgi almak istiyorum.`,
    support: "Merhaba, kiraladığım araçla ilgili bir sorum var.",
  },
  ar: {
    general: "مرحباً، أريد الاستفسار عن استئجار سيارة.",
    vehicle: (v) => `مرحباً، أريد الاستفسار عن سيارة ${v}.`,
    support: "مرحباً، لدي سؤال عن السيارة التي استأجرتها.",
  },
  en: {
    general: "Hello, I would like information about renting a car.",
    vehicle: (v) => `Hello, I would like to inquire about the ${v}.`,
    support: "Hello, I have a question about the car I rented.",
  },
};

/** Every QR code: { id, url }. Website codes exist only once siteUrl is set. */
export function allCodes(config) {
  const wa = `https://wa.me/${config.whatsappNumber}`;
  const withText = (text) => `${wa}?text=${encodeURIComponent(text)}`;
  const codes = [
    { id: "whatsapp", url: wa },
    { id: "whatsapp-anahtar-bulundu", url: withText("Merhaba, bir FUMES anahtarı buldum.") },
  ];
  for (const l of LOCALES) {
    codes.push({ id: `whatsapp-genel-${l}`, url: withText(MESSAGES[l].general) });
    codes.push({ id: `whatsapp-destek-${l}`, url: withText(MESSAGES[l].support) });
    for (const v of config.vehicles) {
      codes.push({ id: `whatsapp-${v.slug}-${l}`, url: withText(MESSAGES[l].vehicle(v.name)) });
    }
  }
  if (config.siteUrl) {
    codes.push({ id: "site", url: config.siteUrl });
    for (const l of LOCALES) {
      codes.push({ id: `site-${l}`, url: `${config.siteUrl}/${l}` });
      for (const v of config.vehicles) {
        codes.push({ id: `site-${v.slug}-${l}`, url: `${config.siteUrl}/${l}/vehicles/${v.slug}` });
      }
    }
  }
  return codes;
}
