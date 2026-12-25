/**
 * Builds every printed piece.
 *   out/rgb       PDF with 3 mm bleed and trim boxes, RGB
 *   out/cmyk      the same in CMYK for the print shop (only when Ghostscript and ICC_PROFILE are available)
 *   out/preview   PNG of each page at finished size
 *
 *   node src/build.mjs [--only <id prefix>] [--site https://…]
 */
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";
import { PDFDocument, PDFName, PDFRawStream, decodePDFRawStream } from "pdf-lib";
import { chromium } from "playwright";
import { ROOT, loadConfig } from "./codes.mjs";
import { BLEED, allPieces } from "./pieces.mjs";

const run = promisify(execFile);
const MM = 72 / 25.4;
/** What Ghostscript makes of #000 with ISO Coated v2 300% (FOGRA39). verify.py checks the result. */
const RICH_BLACK = "0.722 0.675 0.671 0.882";
const PX = 96 / 25.4;
const config = loadConfig();
const onlyAt = process.argv.indexOf("--only");
const only = onlyAt >= 0 ? process.argv[onlyAt + 1] : "";
const icc = process.env.ICC_PROFILE;
const cmyk = Boolean(icc && existsSync(icc));
const dir = (name) => {
  const d = path.join(ROOT, "out", name);
  mkdirSync(d, { recursive: true });
  return d;
};
const rgbDir = dir("rgb");
const previewDir = dir("preview");
const cmykDir = cmyk ? dir("cmyk") : null;

const html = (p) => `<!doctype html><html lang="tr"><meta charset="utf-8"><title>${p.id}</title>
<link rel="stylesheet" href="../../tokens/brand-tokens.css"><link rel="stylesheet" href="style.css">
<style>:root{--bleed:${BLEED}mm} @page{size:${p.w + 2 * BLEED}mm ${p.h + 2 * BLEED}mm;margin:0}
.page{width:${p.w + 2 * BLEED}mm;height:${p.h + 2 * BLEED}mm}</style>
<body>${p.pages.map((g) => `<section class="page ${g.cls}" ${g.attrs}><div class="trim">${g.inner}</div></section>`).join("")}</body></html>`;

async function setBoxes(file, p, plainBlack = false) {
  const pdf = await PDFDocument.load(readFileSync(file));
  if (pdf.getPageCount() !== p.pages.length) {
    throw new Error(`${p.id}: ${pdf.getPageCount()} pages instead of ${p.pages.length}`);
  }
  pdf.setTitle(p.id);
  for (const pg of pdf.getPages()) {
    const w = (p.w + 2 * BLEED) * MM;
    const h = (p.h + 2 * BLEED) * MM;
    pg.setMediaBox(0, 0, w, h);
    pg.setCropBox(0, 0, w, h);
    pg.setBleedBox(0, 0, w, h);
    pg.setTrimBox(BLEED * MM, BLEED * MM, p.w * MM, p.h * MM);
  }
  if (plainBlack) inkToPlainBlack(pdf);
  writeFileSync(file, await pdf.save());
}

/** Image bytes with the PNG row filters undone (pdf-lib only unzips). */
function imageBytes(obj) {
  const raw = decodePDFRawStream(obj).decode();
  const row = obj.dict.lookup(PDFName.of("Width")).asNumber() * 4;
  if (raw.length % (row + 1) !== 0) return raw;
  const out = new Uint8Array((raw.length / (row + 1)) * row);
  for (let y = 0; y * (row + 1) < raw.length; y++) {
    const filter = raw[y * (row + 1)];
    for (let x = 0; x < row; x++) {
      const i = y * row + x;
      const left = x >= 4 ? out[i - 4] : 0;
      const up = y ? out[i - row] : 0;
      const corner = x >= 4 && y ? out[i - row - 4] : 0;
      let add = 0;
      if (filter === 1) add = left;
      else if (filter === 2) add = up;
      else if (filter === 3) add = (left + up) >> 1;
      else if (filter === 4) {
        const [l, u, c] = [left, up, corner].map((v) => Math.abs(left + up - corner - v));
        add = l <= u && l <= c ? left : u <= c ? up : corner;
      }
      out[i] = raw[y * (row + 1) + 1 + x] + add;
    }
  }
  return out;
}

function isSolidBlackImage(obj) {
  if (!(obj instanceof PDFRawStream) || !obj.dict.has(PDFName.of("SMask"))) return false;
  if (obj.dict.get(PDFName.of("Filter")) !== PDFName.of("FlateDecode")) return false;
  const data = imageBytes(obj);
  const black = RICH_BLACK.split(" ").map((v) => Math.round(v * 255));
  return data.length % 4 === 0 && data.every((v, i) => Math.abs(v - black[i % 4]) <= 2);
}

/** Turns the four-colour mix that stands for #000 into 100% K, in every page and form stream. */
function inkToPlainBlack(pdf) {
  for (const [ref, obj] of pdf.context.enumerateIndirectObjects()) {
    if (isSolidBlackImage(obj)) {
      // The black logo: its shape is in the transparency mask, so one black pixel of K carries the colour.
      const mask = obj.dict.get(PDFName.of("SMask"));
      pdf.context.assign(
        ref,
        pdf.context.flateStream(new Uint8Array([0]), {
          Type: "XObject", Subtype: "Image", Width: 1, Height: 1, ColorSpace: "DeviceGray", BitsPerComponent: 8, SMask: mask,
        }),
      );
      continue;
    }
    if (!(obj instanceof PDFRawStream) || obj.dict.has(PDFName.of("Width")) || obj.dict.has(PDFName.of("Length1"))) continue;
    let text;
    try {
      text = Buffer.from(decodePDFRawStream(obj).decode()).toString("latin1");
    } catch {
      continue;
    }
    const next = text.replaceAll(`${RICH_BLACK} k`, "0 0 0 1 k").replaceAll(`${RICH_BLACK} K`, "0 0 0 1 K");
    if (next === text) continue;
    const dict = Object.fromEntries(obj.dict.entries().map(([k, v]) => [k.decodeText(), v]));
    delete dict.Filter;
    delete dict.Length;
    delete dict.DecodeParms;
    pdf.context.assign(ref, pdf.context.flateStream(Buffer.from(next, "latin1"), dict));
  }
}

/** Text or a code outside the finished size would be cut off; clipped text would be lost. */
const findOverflow = () => {
  const bad = [];
  for (const trim of document.querySelectorAll(".trim")) {
    const t = trim.getBoundingClientRect();
    const walker = document.createTreeWalker(trim, NodeFilter.SHOW_TEXT);
    const boxes = [...trim.querySelectorAll(".qr, .logo")].map((e) => [e.className, e.getBoundingClientRect()]);
    while (walker.nextNode()) {
      if (!walker.currentNode.data.trim()) continue;
      const r = document.createRange();
      r.selectNodeContents(walker.currentNode);
      boxes.push([walker.currentNode.data.trim(), r.getBoundingClientRect()]);
    }
    // Logo clear space is the height of its lettering; the car and the codes stay out of it, and codes off the car.
    const cars = [...trim.querySelectorAll(".carbox")].map((e) => e.getBoundingClientRect());
    for (const e of trim.querySelectorAll(".logo, .qr")) {
      const b = e.getBoundingClientRect();
      const clear = e.classList.contains("logo") ? b.height : 0;
      for (const c of cars) {
        if (b.left - clear < c.right && c.left < b.right + clear && b.top - clear < c.bottom && c.top < b.bottom + clear) {
          bad.push(`${e.className} too close to the car`);
        }
      }
    }
    const m = 3 * (96 / 25.4) - 0.5;
    for (const [name, b] of boxes) {
      if (b.left < t.left + m || b.right > t.right - m || b.top < t.top + m || b.bottom > t.bottom - m) bad.push(name);
    }
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const [a, b] = [boxes[i][1], boxes[j][1]];
        const fixed = /qr|logo/.test(boxes[i][0]) || /qr|logo/.test(boxes[j][0]);
        if (fixed && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) {
          bad.push(`${boxes[i][0]} overlaps ${boxes[j][0]}`);
        }
      }
    }
  }
  return bad;
};

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const queue = allPieces(config).filter((p) => p.id.startsWith(only));

async function build(p) {
  const page = await browser.newPage();
  const source = path.join(ROOT, "src", `.page-${p.id}.html`);
  writeFileSync(source, html(p));
  await page.goto(pathToFileURL(source).href);
  await page.evaluate(() => document.fonts.ready);
  const problems = await page.evaluate(findOverflow);
  if (problems.length) throw new Error(`${p.id}: outside the safe area or overlapping: ${problems.join(" | ")}`);

  const pdf = path.join(rgbDir, `${p.id}.pdf`);
  await page.pdf({ path: pdf, preferCSSPageSize: true, printBackground: true });
  await setBoxes(pdf, p);
  const forCmyk = path.join(rgbDir, `.${p.id}.tmp.pdf`);
  if (cmyk) {
    // Pure black marks the ink-on-Ivory parts, so they can be told apart from Midnight areas below.
    await page.addStyleTag({ content: ":root{--ink:#000}" });
    await page.pdf({ path: forCmyk, preferCSSPageSize: true, printBackground: true });
  }
  await page.close();

  const scale = 1600 / (Math.max(p.w, p.h) * PX);
  const shot = await browser.newPage({ deviceScaleFactor: scale, viewport: { width: 1200, height: 1000 } });
  await shot.goto(pathToFileURL(source).href);
  await shot.evaluate(() => document.fonts.ready);
  const trims = await shot.locator(".trim").all();
  for (const [i, t] of trims.entries()) {
    const suffix = trims.length > 1 ? `-${i + 1}` : "";
    const box = await t.boundingBox();
    await shot.screenshot({ path: path.join(previewDir, `${p.id}${suffix}.png`), clip: box, fullPage: true });
  }
  await shot.close();
  rmSync(source);

  if (cmyk) {
    await run("gs", [
      "-q", "-dBATCH", "-dNOPAUSE", "-sDEVICE=pdfwrite", "-dCompatibilityLevel=1.6",
      "-sColorConversionStrategy=CMYK", "-dProcessColorModel=/DeviceCMYK",
      `-sOutputICCProfile=${icc}`, `--permit-file-read=${icc}`,
      "-dRenderIntent=1", "-dEmbedAllFonts=true",
      "-dDownsampleColorImages=false", "-dDownsampleGrayImages=false",
      "-dAutoFilterColorImages=false", "-dColorImageFilter=/FlateEncode",
      `-sOutputFile=${path.join(cmykDir, `${p.id}.pdf`)}`, forCmyk,
    ]);
    rmSync(forCmyk);
    await setBoxes(path.join(cmykDir, `${p.id}.pdf`), p, true);
  }
  console.log(`${p.id}  ${p.w} x ${p.h} mm, ${p.pages.length} page(s)`);
}

async function worker() {
  while (queue.length) await build(queue.shift());
}
try {
  await Promise.all([worker(), worker(), worker()]);
} finally {
  await browser.close();
}
if (!cmyk) console.log("CMYK skipped: set ICC_PROFILE to a coated-paper CMYK profile and install Ghostscript.");
