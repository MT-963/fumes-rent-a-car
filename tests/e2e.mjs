/**
 * End-to-end test of the admin → database → public website loop.
 *
 *   BASE_URL=http://localhost:3000 ADMIN_EMAIL=... ADMIN_PASSWORD=... \
 *   NONADMIN_EMAIL=... NONADMIN_PASSWORD=... node tests/e2e.mjs
 *
 * Uses playwright-core with an installed Chrome (CHROME_PATH).
 * It creates, edits and deletes a test vehicle ("E2E Testcar") and
 * restores any content/settings it changes.
 */
import { chromium } from "playwright-core";
import { strict as assert } from "node:assert";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const IMG_DIR = process.env.TEST_IMAGE_DIR ?? "/tmp/testimg";
const CHROME = process.env.CHROME_PATH ?? "/usr/bin/google-chrome";
if (!ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required");

const images = readdirSync(IMG_DIR).filter((f) => f.endsWith(".jpg")).map((f) => path.join(IMG_DIR, f));
const SLUG = "e2e-testcar";
let step = 0;
const log = (msg) => console.log(`✓ ${String(++step).padStart(2, "0")} ${msg}`);

const browser = await chromium.launch({ executablePath: CHROME, args: ["--no-sandbox"] });
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
const page = await ctx.newPage();
const pageErrors = [];
page.on("pageerror", (e) => pageErrors.push(String(e)));

async function publicHtml(url) {
  // Fresh request (no client cache) to prove the public site really changed.
  const res = await fetch(`${BASE}${url}`, { redirect: "manual" });
  return { status: res.status, html: await res.text() };
}
async function eventually(check, timeout = 15000) {
  const end = Date.now() + timeout;
  for (;;) {
    if (await check()) return;
    if (Date.now() > end) throw new Error("condition not met in time");
    await new Promise((r) => setTimeout(r, 500));
  }
}
async function toast(text) {
  await page.locator("[data-sonner-toast]", { hasText: text }).first().waitFor({ timeout: 20000 });
}

try {
  // ---------------------------------------------------------------- auth
  await page.goto(`${BASE}/admin`);
  await page.waitForURL(/\/admin\/login$/);
  log("Unauthenticated /admin redirects to /admin/login");

  await page.fill("#email", ADMIN_EMAIL);
  await page.fill("#password", "wrong-password");
  await page.click("button[type=submit]");
  await page.locator("form [role=alert]").waitFor();
  assert.match(await page.locator("form [role=alert]").innerText(), /hatalı|Incorrect|غير صحيحة/);
  log("Wrong password is rejected");

  if (process.env.NONADMIN_EMAIL) {
    await page.fill("#email", process.env.NONADMIN_EMAIL);
    await page.fill("#password", process.env.NONADMIN_PASSWORD);
    await page.click("button[type=submit]");
    await page.locator("form [role=alert]").filter({ hasText: /yetkisi|administrator|صلاحيات/ }).waitFor();
    log("Signed-in user who is not in admin_users is refused");
  }

  await page.fill("#email", ADMIN_EMAIL);
  await page.fill("#password", ADMIN_PASSWORD);
  await page.click("button[type=submit]");
  await page.waitForURL(`${BASE}/admin`);
  log("Admin can sign in and sees the dashboard");

  // --------------------------------------------------------- create vehicle
  await page.goto(`${BASE}/admin/vehicles/new`);
  await page.fill("#brand", "E2E");
  await page.fill("#model", "Testcar");
  assert.equal(await page.inputValue("#slug"), SLUG);
  await page.fill("#year", "2024");
  await page.selectOption("#category", "sedan");
  await page.selectOption("#transmission", "automatic");
  await page.selectOption("#fuel", "hybrid");
  await page.selectOption("#ac", "yes");
  await page.fill("#pax", "5");
  await page.fill("#doors", "4");
  await page.fill("#luggage", "470");
  await page.fill("#price", "1500");
  await page.click("#show_price");
  await page.click("#is_featured");
  await page.fill("#desc_tr", "Türkçe açıklama E2E.");
  await page.fill("#feat_tr", "Geri görüş kamerası\nApple CarPlay");
  await page.getByRole("tab", { name: /Arapça|Arabic|العربية/ }).click();
  await page.fill("#desc_ar", "وصف عربي للاختبار.");
  await page.getByRole("tab", { name: /İngilizce|English|الإنجليزية/ }).click();
  await page.fill("#desc_en", "English E2E description.");
  await page.setInputFiles('input[type=file]', [...images.slice(0, 2), path.join(IMG_DIR, "fake.txt")]);
  await toast("fake.txt");
  log("Invalid file type is rejected on upload");
  await page.click("form:has(#brand) button[type=submit]");
  await page.waitForURL(/\/admin\/vehicles\/[0-9a-f-]{36}$/, { timeout: 60000 });
  const vehicleId = page.url().split("/").pop();
  await page.locator("#images li").nth(1).waitFor({ timeout: 30000 });
  assert.equal(await page.locator("#images li").count(), 2);
  log("Vehicle created with 2 optimised photos uploaded to Storage");

  // --------------------------------------------------------- public check
  let r = await publicHtml(`/tr/vehicles/${SLUG}`);
  assert.equal(r.status, 200);
  assert.ok(r.html.includes("E2E Testcar"));
  assert.ok(r.html.includes("2024"));
  assert.ok(r.html.includes("Türkçe açıklama E2E."));
  assert.ok(r.html.includes("Apple CarPlay"));
  assert.ok(r.html.includes("Otomatik") && r.html.includes("Hibrit") && r.html.includes("470 L"));
  assert.match(r.html, /1\.500/);
  const trMsg = encodeURIComponent("Merhaba, E2E Testcar aracı hakkında bilgi almak istiyorum.");
  assert.ok(r.html.includes(`https://wa.me/905616119228?text=${trMsg}`), "TR WhatsApp message");
  r = await publicHtml(`/ar/vehicles/${SLUG}`);
  assert.ok(r.html.includes('dir="rtl"') && r.html.includes("وصف عربي للاختبار."));
  assert.ok(r.html.includes(encodeURIComponent("مرحباً، أريد الاستفسار عن سيارة E2E Testcar.")), "AR WhatsApp message");
  r = await publicHtml(`/en/vehicles/${SLUG}`);
  assert.ok(r.html.includes("English E2E description."));
  assert.ok(r.html.includes(encodeURIComponent("Hello, I would like to inquire about the E2E Testcar.")));
  r = await publicHtml(`/en`);
  assert.ok(r.html.includes("E2E Testcar"), "featured vehicle on homepage");
  log("Public TR/AR/EN pages show the new vehicle, price, specs and localized WhatsApp links");

  // --------------------------------------------------------- edit
  await page.fill("#year", "2025");
  await page.selectOption("#availability", "rented");
  await page.click("form:has(#brand) button[type=submit]");
  await toast(/güncellendi|updated|تحديث/);
  r = await publicHtml(`/tr/vehicles/${SLUG}`);
  assert.ok(r.html.includes("2025") && !r.html.includes(">2024<"));
  assert.ok(r.html.includes("Kirada"), "availability label");
  assert.ok((await publicHtml(`/en/vehicles/${SLUG}`)).html.includes("Rented"));
  log("Editing the model year and availability is reflected on the public page");

  await page.locator("#images li").nth(1).getByRole("button", { name: /Ana görsel yap|Set as main|تعيين/ }).click();
  await toast(/Ana görsel|Main image|الرئيسية/);
  await page.locator("#images li").first().getByRole("button", { name: /Fotoğrafı sil|Delete photo|حذف الصورة/ }).click();
  await page.locator("dialog[open]").getByRole("button", { name: /^(Sil|Delete|حذف)$/ }).click();
  await toast(/silindi|deleted|حذف/);
  await page.waitForFunction(() => document.querySelectorAll("#images li").length === 1);
  log("Main photo changed and a photo deleted (with confirmation)");

  // --------------------------------------------------------- categories
  await page.goto(`${BASE}/admin/categories`);
  await page.getByRole("button", { name: /^(Yeni kategori|New category|فئة جديدة)$/ }).click();
  await page.fill("#cat-tr", "E2E Kategori");
  await page.fill("#cat-ar", "فئة اختبار");
  await page.fill("#cat-en", "E2E Category");
  await page.getByRole("button", { name: /^(Kaydet|Save|حفظ)$/ }).click();
  const category = page.locator("[data-category]", { hasText: "E2E Kategori" });
  await category.waitFor();
  const categorySlug = await category.getAttribute("data-category");
  await page.goto(`${BASE}/admin/vehicles/${vehicleId}`);
  await page.selectOption("#category", categorySlug);
  await page.click("form:has(#brand) button[type=submit]");
  await toast(/güncellendi|updated|تحديث/);
  assert.ok((await publicHtml(`/tr/vehicles/${SLUG}`)).html.includes("E2E Kategori"));
  assert.ok((await publicHtml(`/ar/vehicles/${SLUG}`)).html.includes("فئة اختبار"));
  await page.goto(`${BASE}/admin/categories`);
  await category.getByRole("button", { name: /^(Sil|Delete|حذف):/ }).click();
  await page.locator("[data-sonner-toast][data-type=error]").waitFor();
  log("New category appears on the site in each language; a category in use cannot be deleted");

  // --------------------------------------------------------- marketing studio
  await page.goto(`${BASE}/admin/marketing`);
  const canvasReady = () => page.locator("canvas[data-status=ready]").waitFor({ timeout: 20000 });
  await canvasReady();
  await page.selectOption("#studio-vehicle", vehicleId);
  assert.ok((await page.inputValue("#studio-headline")).includes("E2E Testcar"), "vehicle name is filled in");
  assert.ok((await page.inputValue("#studio-link")).includes(encodeURIComponent("E2E Testcar aracı")));
  for (const [format, w, h] of [["portrait", 1080, 1350], ["square", 1080, 1080], ["story", 1080, 1920], ["status", 1080, 1920]]) {
    await page.selectOption("#studio-format", format);
    await page.waitForFunction(([cw, ch]) => {
      const c = document.querySelector("canvas[data-status=ready]");
      return c?.width === cw && c.height === ch;
    }, [w, h]);
    const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "PNG", exact: true }).click()]);
    const png = readFileSync(await download.path());
    assert.equal(png.toString("latin1", 1, 4), "PNG");
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [w, h], `${format} export size`);
  }
  await page.fill("#studio-headline", "E2E kampanya");
  await page.fill("#studio-name", "E2E tasarım");
  await page.getByRole("button", { name: /^(Kaydet|Save|حفظ)$/ }).click();
  await page.locator("#studio-open option", { hasText: "E2E tasarım" }).waitFor({ state: "attached" });
  await page.reload();
  await canvasReady();
  await page.selectOption("#studio-open", { label: "E2E tasarım" });
  assert.equal(await page.inputValue("#studio-headline"), "E2E kampanya");
  await page.getByRole("button", { name: /^(Sil|Delete|حذف)$/ }).click();
  if (await page.locator("dialog[open]").count()) await page.locator("dialog[open]").getByRole("button", { name: /^(Sil|Delete|حذف)$/ }).click();
  await page.waitForFunction(() => ![...document.querySelectorAll("#studio-open option")].some((o) => o.textContent.includes("E2E tasarım")));
  log("Marketing Studio exports every format at its exact size; a design is saved, reopened and deleted");

  // --------------------------------------------------------- contact form
  await page.goto(`${BASE}/en/contact`);
  const submit = page.locator("form:has(#cf-message) button[type=submit]");
  await submit.click();
  await page.locator("#cf-message-error").waitFor();
  await page.evaluate(() => { window.open = (u) => { window.__opened = String(u); return null; }; });
  await page.fill("#cf-name", "E2E Visitor");
  await page.selectOption("#cf-vehicle", { label: "E2E Testcar" });
  await page.fill("#cf-message", "Is it free?");
  await submit.click();
  const opened = decodeURIComponent(await page.evaluate(() => window.__opened ?? ""));
  assert.ok(opened.startsWith("https://wa.me/905616119228?text="), opened);
  assert.ok(["E2E Visitor", "E2E Testcar", "Is it free?"].every((x) => opened.includes(x)), opened);
  log("Contact form validates and opens WhatsApp with the visitor's message");

  // --------------------------------------------------------- hide / show
  await page.goto(`${BASE}/admin/vehicles?q=e2e`);
  await page.getByRole("button", { name: /Yayın durumunu|Toggle published|تبديل حالة/ }).click();
  await toast(/gizlendi|hidden|إخفاء/);
  r = await publicHtml(`/tr/vehicles/${SLUG}`);
  assert.equal(r.status, 404);
  log("Hiding a vehicle removes it from the public site (404)");
  await page.getByRole("button", { name: /Yayın durumunu|Toggle published|تبديل حالة/ }).click();
  await toast(/yayına|published|نشر/);
  r = await publicHtml(`/tr/vehicles/${SLUG}`);
  assert.equal(r.status, 200);
  log("Re-publishing restores it");

  // --------------------------------------------------------- content
  await page.goto(`${BASE}/admin/content`);
  const heroTitle = page.locator("#hero-title");
  const original = await heroTitle.inputValue();
  await heroTitle.fill("E2E Başlık Testi");
  await page.getByRole("button", { name: /^(Kaydet|Save|حفظ)$/ }).click();
  await toast(/İçerik kaydedildi|Content saved|تم حفظ المحتوى/);
  r = await publicHtml(`/tr`);
  assert.ok(r.html.includes("E2E Başlık Testi"));
  await heroTitle.fill(original);
  await page.getByRole("button", { name: /^(Kaydet|Save|حفظ)$/ }).click();
  await eventually(async () => !(await publicHtml(`/tr`)).html.includes("E2E Başlık Testi"));
  log("Homepage hero text edited from the CMS appears on the site (then restored)");

  // --------------------------------------------------------- settings
  await page.goto(`${BASE}/admin/settings`);
  await page.fill("#wa", "905551112233");
  await page.locator("section", { has: page.locator("#wa") }).getByRole("button", { name: /^(Kaydet|Save|حفظ)$/ }).click();
  await toast(/Ayarlar kaydedildi|Settings saved|تم حفظ الإعدادات/);
  r = await publicHtml(`/en/contact`);
  assert.ok(r.html.includes("https://wa.me/905551112233"));
  await page.fill("#wa", "905616119228");
  await page.locator("section", { has: page.locator("#wa") }).getByRole("button", { name: /^(Kaydet|Save|حفظ)$/ }).click();
  await toast(/Ayarlar kaydedildi|Settings saved|تم حفظ الإعدادات/);
  await eventually(async () => {
    const x = await publicHtml(`/en/contact`);
    return x.html.includes("https://wa.me/905616119228") && !x.html.includes("905551112233");
  });
  log("WhatsApp number changed in settings updates every link (then restored)");

  // --------------------------------------------------------- delete
  await page.goto(`${BASE}/admin/vehicles?q=e2e`);
  await page.getByRole("button", { name: /^(Sil|Delete|حذف)$/ }).first().click();
  await page.locator("dialog[open]").getByRole("button", { name: /^(Sil|Delete|حذف)$/ }).click();
  await toast(/Araç silindi|Vehicle deleted|تم حذف السيارة/);
  r = await publicHtml(`/tr/vehicles/${SLUG}`);
  assert.equal(r.status, 404);
  log(`Vehicle ${vehicleId} deleted (with confirmation) and gone from the public site`);

  await page.goto(`${BASE}/admin/categories`);
  await category.getByRole("button", { name: /^(Sil|Delete|حذف):/ }).click();
  await page.locator("dialog[open]").getByRole("button", { name: /^(Sil|Delete|حذف)$/ }).click();
  await category.waitFor({ state: "detached" });
  log("Unused category deleted");

  // --------------------------------------------------------- logout
  await page.goto(`${BASE}/admin`);
  await page.getByRole("button", { name: /Çıkış|Sign out|تسجيل الخروج/ }).first().click();
  await page.waitForURL(/\/admin\/login$/);
  await page.goto(`${BASE}/admin/vehicles`);
  await page.waitForURL(/\/admin\/login$/);
  log("Logout ends the session; admin pages are protected again");

  assert.deepEqual(pageErrors, [], `Browser errors: ${pageErrors.join("\n")}`);
  console.log(`\nAll ${step} checks passed.`);
} catch (e) {
  await page.screenshot({ path: "/tmp/e2e-failure.png", fullPage: true }).catch(() => {});
  console.error("✗ FAILED at step", step + 1, "\n", e);
  process.exitCode = 1;
} finally {
  await browser.close();
}
