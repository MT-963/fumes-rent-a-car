/**
 * Writes every QR code as SVG and PNG to out/qr, then reads each PNG back and
 * stops with an error if any code does not decode to its exact address.
 *
 *   npm run qr                                  WhatsApp codes only
 *   npm run qr -- --site https://your-domain    adds website and vehicle page codes
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import jsQR from "jsqr";
import { PNG } from "pngjs";
import QRCode from "qrcode";
import { ROOT, allCodes, loadConfig } from "./codes.mjs";

const config = loadConfig();
const out = path.join(ROOT, "out", "qr");
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const options = {
  errorCorrectionLevel: "M",
  margin: 4,
  color: { dark: "#0b0b0dff", light: "#f4f1eaff" },
};

const rows = [];
for (const { id, url } of allCodes(config)) {
  const file = path.join(out, `${id}.png`);
  await QRCode.toFile(file, url, { ...options, width: 1600 });
  writeFileSync(path.join(out, `${id}.svg`), await QRCode.toString(url, { ...options, type: "svg" }));

  const png = PNG.sync.read(readFileSync(file));
  const read = jsQR(new Uint8ClampedArray(png.data), png.width, png.height)?.data;
  if (read !== url) throw new Error(`${id}: expected ${url}, the code reads ${read}`);
  rows.push(`| ${id} | ${decodeURIComponent(url)} |`);
}
writeFileSync(
  path.join(out, "QR-LISTESI.md"),
  `# FUMES QR codes\n\n| File | Opens |\n| --- | --- |\n${rows.join("\n")}\n`,
);
console.log(`${rows.length} QR codes written to out/qr, each read back correctly.`);
if (!config.siteUrl) console.log("Website codes skipped: set siteUrl in config.json once the domain is final.");
