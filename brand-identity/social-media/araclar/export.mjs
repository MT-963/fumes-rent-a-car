/**
 * Exports every design as a JPG at its exact size.
 *   node araclar/export.mjs            all designs
 *   node araclar/export.mjs duster     only files whose path contains "duster"
 * Needs Playwright with Chromium (the site's own playwright-core works once a browser is installed). Vehicle facts come from kaynak/araclar.json.
 */
import { createRequire } from "node:module";
import { mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { renderDesign } from "../kaynak/sablonlar.mjs";
import * as T from "../kaynak/tasarimlar.mjs";

const require = createRequire(import.meta.url);
const { chromium } = (() => {
  try { return require("playwright"); } catch { return require("playwright-core"); }
})();
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const src = pathToFileURL(resolve(root, "kaynak") + "/").href;
const vehicles = JSON.parse(await readFile(resolve(root, "kaynak/araclar.json"), "utf8"));
const only = process.argv[2];

const jobs = [
  ...T.postlar.map((d) => [`instagram-posts/${d.file}.jpg`, d]),
  ...T.postlar.map((d) => [`instagram-posts/kare/${d.file}-kare.jpg`, { ...d, ...d.kare, format: "kare" }]),
  ...T.storyler.map((d) => [`instagram-stories/${d.file}.jpg`, d]),
  ...T.durumlar.map((d) => [`whatsapp-status/${d.file}.jpg`, d]),
  ...T.kampanyalar.map((d) => [`vehicle-campaigns/${d.folder}/${d.file}.jpg`, d]),
  ...T.kapaklar.map((d) => [`highlights/${d.file}.jpg`, d]),
  ...T.profil.map((d) => [`profile/${d.file}.jpg`, d]),
  ...T.bosSablonlar.map((d) => [`bos-sablonlar/${d.file}.jpg`, d]),
].filter(([p]) => !only || p.includes(only));

const fonts = `@font-face{font-family:Archivo;src:url(${src}Archivo-Variable.ttf);font-weight:100 900;font-stretch:62% 125%}
@font-face{font-family:Manrope;src:url(${src}Manrope-Variable.ttf);font-weight:200 800}body{margin:0;background:#0B0B0D}`;

const browser = await chromium.launch();
const problems = [];
const work = jobs.slice();
await Promise.all([0, 1, 2].map(async (n) => {
  const page = await browser.newPage();
  const tmp = resolve(root, `.export-${n}.html`);
  for (let job; (job = work.shift()); ) {
    const [path, design] = job;
    const r = renderDesign(design, { vehicles, asset: (p) => src + p });
    await writeFile(tmp, `<!doctype html><html lang="tr"><meta charset="utf-8"><style>${fonts}${r.css}</style>${r.html}</html>`);
    await page.setViewportSize({ width: r.width, height: r.height });
    await page.goto(pathToFileURL(tmp).href);
    await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]));
    // Text must stay inside the safe area and must not touch other text or the logo.
    const found = await page.evaluate(({ story }) => {
      const out = [], boxes = [];
      const add = (name, b) => boxes.push([name, b]);
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const groups = new Map();
      while (w.nextNode()) {
        if (!w.currentNode.data.trim() || w.currentNode.parentElement.closest("style")) continue;
        const range = document.createRange(); range.selectNodeContents(w.currentNode);
        const b = range.getBoundingClientRect(); if (!b.width) continue;
        const owner = w.currentNode.parentElement; const g = groups.get(owner);
        groups.set(owner, g ? { left: Math.min(g.left, b.left), top: Math.min(g.top, b.top), right: Math.max(g.right, b.right), bottom: Math.max(g.bottom, b.bottom) } : b);
      }
      for (const [el, b] of groups) add(el.textContent.trim().slice(0, 28), b);
      for (const l of document.querySelectorAll(".logo")) { const b = l.getBoundingClientRect(); if (b.width) add("logo", b); }
      const H = innerHeight, t = story ? 250 : 40, bt = story ? H - 340 : H - 40;
      for (const [n, b] of boxes) if (b.left < 56 || b.right > 1080 - 40 || b.top < t - 8 || b.bottom > bt + 8) out.push(`${n}: outside safe area ${[b.left, b.top, b.right, b.bottom].map(Math.round)}`);
      for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
        const [a, p] = boxes[i], [c, q] = boxes[j];
        if (Math.min(p.right, q.right) - Math.max(p.left, q.left) > 2 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 10) out.push(`${a} / ${c}: overlap`);
      }
      return out;
    }, { story: r.height === 1920 });
    problems.push(...found.map((x) => `${path}: ${x}`));
    const file = resolve(root, "exports", path);
    await mkdir(dirname(file), { recursive: true });
    await page.screenshot({ path: file, type: "jpeg", quality: 93 });
  }
  await rm(tmp, { force: true });
}));
await browser.close();
console.log(`${jobs.length} designs exported`);
if (problems.length) { console.log(problems.join("\n")); process.exitCode = 1; }
