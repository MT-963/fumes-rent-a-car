/**
 * End-to-end test of the content features: articles, questions, campaigns,
 * comparison, Find my car, statistics and the database rules.
 *
 *   BASE_URL=http://localhost:3000 ADMIN_EMAIL=... ADMIN_PASSWORD=... \
 *   NONADMIN_EMAIL=... NONADMIN_PASSWORD=... SUPABASE_URL=... SUPABASE_PUBLISHABLE_KEY=... node tests/cms.mjs
 *
 * Only for a TEST database: it writes and deletes rows whose key starts with
 * "e2e-", and clears the statistics it creates by switching them off again.
 */
import { strict as assert } from "node:assert";
import { readdirSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";
import { createClient } from "@supabase/supabase-js";

const env = process.env;
const BASE = env.BASE_URL ?? "http://localhost:3000";
const URL_ = env.SUPABASE_URL ?? "http://127.0.0.1:54321";
const KEY = env.SUPABASE_PUBLISHABLE_KEY;
const IMG_DIR = env.TEST_IMAGE_DIR ?? "/tmp/testimg";
if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD || !env.NONADMIN_EMAIL || !KEY) throw new Error("ADMIN_*, NONADMIN_* and SUPABASE_PUBLISHABLE_KEY are required");
if (!/127\.0\.0\.1|localhost/.test(URL_) && !env.ALLOW_REMOTE) throw new Error("Refusing to run against a remote database");

const client = () => createClient(URL_, KEY, { auth: { persistSession: false } });
const anon = client(), other = client(), db = client();
await other.auth.signInWithPassword({ email: env.NONADMIN_EMAIL, password: env.NONADMIN_PASSWORD });
assert.ifError((await db.auth.signInWithPassword({ email: env.ADMIN_EMAIL, password: env.ADMIN_PASSWORD })).error);

let step = 0;
const log = (msg) => console.log(`✓ ${String(++step).padStart(2, "0")} ${msg}`);
const get = async (url) => {
  const res = await fetch(`${BASE}${url}`, { redirect: "manual" });
  return { status: res.status, html: await res.text(), location: res.headers.get("location") };
};
async function eventually(check, message, timeout = 20000) {
  for (const end = Date.now() + timeout; ;) {
    if (await check()) return;
    if (Date.now() > end) throw new Error(`Not met in time: ${message}`);
    await new Promise((r) => setTimeout(r, 400));
  }
}
async function clean() {
  for (const [table, column] of [["blog_posts", "slug"], ["special_offers", "slug"], ["destinations", "slug"], ["services", "slug"], ["faqs", "content_key"]]) assert.ifError((await db.from(table).delete().like(column, "e2e-%")).error);
  const { data } = await db.from("faq_translations").select("item_id").like("question", "E2E%");
  await db.from("reviews").delete().like("author_name", "E2E%");
  if (data?.length) await db.from("faqs").delete().in("id", data.map((x) => x.item_id));
}

const browser = await chromium.launch({ executablePath: env.CHROME_PATH ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const errors = [];
const watch = (page) => (page.on("pageerror", (e) => errors.push(`${page.url()}: ${e}`)), page);
const admin = await browser.newContext({ viewport: { width: 1366, height: 900 } });
await admin.addCookies([{ name: "ADMIN_LOCALE", value: "en", url: BASE }]);
admin.setDefaultTimeout(15000);
const toast = (page, text) => page.locator("[data-sonner-toast]", { hasText: text }).first().waitFor({ timeout: 25000 });

async function articles() {
  const page = watch(await admin.newPage());
  await page.goto(`${BASE}/admin/blog/new`);
  await page.fill("#title-tr", "E2E Yazı Başlığı");
  await page.fill("#slug", "e2e-article");
  await page.fill("#slug-tr", "e2e-yazi");
  await page.locator("#body-tr").click();
  await page.keyboard.type("Birinci bölüm");
  await page.getByRole("button", { name: "Heading", exact: true }).first().click();
  // The editor takes the focus back in the next frame; an earlier Enter would press the button again.
  await page.waitForFunction(() => document.activeElement?.id === "body-tr");
  await page.keyboard.press("Enter");
  await page.keyboard.type("Merhaba okuyucu.");
  await page.waitForURL(/\/admin\/blog\/[0-9a-f-]{36}$/, { timeout: 30000 });
  const id = page.url().split("/").pop();
  log("A new article saves itself as a draft");
  assert.equal((await anon.from("blog_posts").select("id").eq("id", id)).data.length, 0);
  assert.equal((await anon.from("blog_post_translations").select("id").eq("item_id", id)).data.length, 0);
  assert.equal((await get("/tr/blog/e2e-yazi")).status, 404);
  assert.ok(!(await get("/sitemap.xml")).html.includes("e2e-yazi"));
  assert.equal((await get(`/tr/preview/blog/${id}`)).status, 307);
  log("The draft is hidden from the public API, the website, the sitemap and signed-out previews");

  const preview = watch(await admin.newPage());
  await preview.goto(`${BASE}/tr/preview/blog/${id}`);
  await preview.getByRole("heading", { name: "E2E Yazı Başlığı" }).waitFor();
  assert.equal(await preview.locator("meta[name=robots]").first().getAttribute("content").then((c) => /noindex/.test(c)), true);
  await preview.close();
  log("The administrator can preview it, marked noindex");

  await page.click("#cover_path");
  await page.locator("[data-media-input]").setInputFiles(readdirSync(IMG_DIR).filter((f) => f.endsWith(".jpg")).map((f) => path.join(IMG_DIR, f))[0]);
  await page.locator("#cover_path", { hasText: "Change" }).waitFor({ timeout: 40000 });
  await page.fill("#publish-at", "2099-01-01T10:00");
  await page.click("[data-publish]");
  await toast(page, "Saved");
  assert.equal((await anon.from("blog_posts").select("id").eq("id", id)).data.length, 0);
  assert.equal((await get("/tr/blog/e2e-yazi")).status, 404);
  log("An article scheduled for the future stays hidden");

  await page.fill("#publish-at", "2026-01-01T10:00");
  await page.click("[data-save]");
  await eventually(async () => (await get("/tr/blog/e2e-yazi")).status === 200, "article is public");
  const pub = await get("/tr/blog/e2e-yazi");
  assert.match(pub.html.match(/id="article-body"[\s\S]{0,400}/)?.[0] ?? "no article text", /<h2[^>]*>Birinci bölüm/);
  assert.match(pub.html, /"@type":"Article"/);
  assert.match((await get("/en/blog/e2e-yazi")).location ?? "", /\/en\/blog$/); // not translated: to the English list
  assert.ok(!/hreflang="en" href="[^"]*blog\/e2e/i.test(pub.html));
  assert.ok((await get("/sitemap.xml")).html.includes("/tr/blog/e2e-yazi"));
  log("After its date it is public in Turkish only, with structured data and a sitemap entry");

  // Markup sent past the editor is cleaned when it is saved and when it is shown.
  await db.from("blog_post_translations").update({ body: '<h2>Birinci bölüm</h2><p onclick="x()">ok</p><script>window.hacked=1</script><img src="x" onerror="window.hacked=1"><a href="javascript:alert(1)">kötü</a>' }).eq("item_id", id);
  await page.reload();
  await page.fill("#excerpt-tr", "Yeni özet");
  await page.click("[data-save]");
  await toast(page, "Saved");
  await eventually(async () => (await get("/tr/blog/e2e-yazi")).html.includes("Yeni özet"), "new summary");
  const cleaned = (await get("/tr/blog/e2e-yazi")).html;
  assert.ok(!/hacked|javascript:alert|onclick="x/.test(cleaned));
  log("Scripts, event handlers and javascript: links are removed from article texts");

  await page.getByRole("button", { name: /unpublish/i }).click();
  await eventually(async () => (await get("/tr/blog/e2e-yazi")).status === 404, "article is hidden again");
  await page.goto(`${BASE}/admin/blog`);
  await page.locator("[data-content=e2e-article]").getByRole("button", { name: /^Delete/ }).click();
  await page.locator("dialog[open]").getByRole("button", { name: "Delete", exact: true }).click();
  await eventually(async () => (await db.from("blog_posts").select("id").eq("id", id)).data.length === 0, "article deleted");
  log("Unpublishing hides it at once, and deleting removes it from the database");
  await page.close();
}

async function questions() {
  const page = watch(await admin.newPage());
  const ids = [];
  for (const n of [1, 2]) {
    await page.goto(`${BASE}/admin/faq/new`);
    for (const [l, tab] of [["tr", /Turkish/], ["ar", /Arabic/], ["en", /English/]]) {
      await page.getByRole("tab", { name: tab }).click();
      await page.fill(`#question-${l}`, `E2E ${l} ${n}?`);
      await page.fill(`#answer-${l}`, `Cevap ${l} ${n}`);
    }
    await page.click("[data-publish]");
    await page.waitForURL(/\/admin\/faq\/[0-9a-f-]{36}$/, { timeout: 30000 });
    ids.push(page.url().split("/").pop());
  }
  for (const l of ["tr", "ar", "en"]) await eventually(async () => (await get(`/${l}/faq`)).html.includes(`E2E ${l} 2?`), `question in ${l}`);
  log("Questions published in the admin appear in Turkish, Arabic and English");
  const order = async () => (await get("/tr/faq")).html.replace(/<script[\s\S]*?<\/script>/g, "");
  const before = await order();
  assert.ok(before.indexOf("E2E tr 1?") < before.indexOf("E2E tr 2?"));
  await page.goto(`${BASE}/admin/faq`);
  await page.getByRole("button", { name: "Move up: E2E en 2?" }).click();
  await eventually(async () => { const h = await order(); return h.indexOf("E2E tr 2?") < h.indexOf("E2E tr 1?"); }, "new order");
  log("Reordering in the admin changes the order on the website");

  const { data: res } = await db.from("special_offers").insert([
    { slug: "e2e-old", is_published: true, ends_at: "2026-01-01T00:00:00Z" }, { slug: "e2e-now", is_published: true, ends_at: "2099-01-01T00:00:00Z" },
  ]).select("id, slug").throwOnError();
  await db.from("special_offer_translations").insert(res.map((o) => ({ item_id: o.id, locale: "tr", title: `E2E ${o.slug}`, description: "x" }))).throwOnError();
  assert.deepEqual((await anon.from("special_offers").select("slug").like("slug", "e2e-%")).data.map((o) => o.slug), ["e2e-now"]);
  await page.close();
  log("A campaign disappears by itself when its end date has passed");
}

/** Services, destinations, offers, reviews and photos: add, publish, see, delete. */
async function editors() {
  const page = watch(await admin.newPage());
  const pickPhoto = async (field) => {
    await page.click(field);
    await page.locator("[data-media-input]").setInputFiles(path.join(IMG_DIR, readdirSync(IMG_DIR).find((f) => f.endsWith(".jpg"))));
    await page.locator(field, { hasText: "Change" }).waitFor({ timeout: 40000 });
  };
  const cases = [
    ["services", "services", "/tr/services", "E2E Hizmet", async () => { await page.fill("#title-tr", "E2E Hizmet"); await page.fill("#description-tr", "Metin"); await page.fill("#slug", "e2e-service"); }],
    ["destinations", "destinations", "/tr/destinations", "E2E Yer", async () => { await page.fill("#name-tr", "E2E Yer"); await page.fill("#summary-tr", "Metin"); await page.fill("#slug", "e2e-place"); await page.fill("#distance_km", "42.5"); }],
    ["offers", "special_offers", "/tr/offers", "E2E Kampanya", async () => { await page.fill("#title-tr", "E2E Kampanya"); await page.fill("#description-tr", "Metin"); await page.fill("#slug", "e2e-offer"); }],
    ["reviews", "reviews", "/tr", "E2E Misafir", async () => { await page.fill("#author_name", "E2E Misafir"); await page.fill("#rating", "5"); await page.fill("#body", "Metin"); await page.fill("#review_date", "2026-12-01"); await page.click("#is_featured"); }],
    ["gallery", "gallery_items", "/tr/gallery", "E2E Foto", async () => { await pickPhoto("#image_path"); await page.fill("#alt-tr", "E2E Foto"); await page.selectOption("#category_id", { index: 1 }); }],
  ];
  for (const [key, table, url, text, fill] of cases) {
    await page.goto(`${BASE}/admin/${key}/new`);
    await fill();
    await page.click("[data-publish]");
    await page.waitForURL(new RegExp(`/admin/${key}/[0-9a-f-]{36}$`), { timeout: 30000 });
    const id = page.url().split("/").pop();
    const visible = async () => (await get(url)).html.includes(text);
    await eventually(async () => (await anon.from(table).select("id").eq("id", id)).data.length === 1, `${key} published`);
    await eventually(visible, `${key} on ${url}`);
    await page.goto(`${BASE}/admin/${key}`);
    await page.getByRole("button", { name: `Delete: ${text}` }).click();
    await page.locator("dialog[open]").getByRole("button", { name: "Delete", exact: true }).click();
    await eventually(async () => (await db.from(table).select("id").eq("id", id)).data.length === 0, `${key} deleted`);
    await eventually(async () => !(await visible()), `${key} gone from ${url}`);
  }
  await page.close();
  log("Services, destinations, offers, reviews and photos can be added, published and deleted, and the website follows");
}

async function visitor() {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = watch(await ctx.newPage());
  await page.goto(`${BASE}/tr/vehicles`);
  const add = page.locator("main [data-compare]");
  for (let i = 0; i < 3; i++) await add.nth(i).click();
  await page.locator("a[href^='/tr/compare']").last().click();
  await page.waitForURL(/\/tr\/compare/);
  await eventually(async () => (await page.locator("main table [data-vehicle]").count()) >= 3, "three vehicles compared");
  assert.ok((await page.evaluate(() => document.documentElement.scrollWidth)) <= 391);
  log("Three vehicles can be chosen on a phone and compared side by side");

  await page.goto(`${BASE}/ar/find-my-car`);
  assert.equal(await page.locator("html").getAttribute("dir"), "rtl");
  for (let i = 0; i < 12 && !(await page.locator("[data-match]").count()); i++) {
    const choice = page.locator("main form button[type=button][aria-pressed], main form label, main [role=radio]").first();
    if (await choice.count()) await choice.click();
    const next = page.locator("main button[data-next], main button[type=submit]").first();
    if (await next.count()) await next.click();
    await page.waitForTimeout(250);
  }
  await page.locator("[data-match]").first().waitFor();
  const wa = await page.locator("[data-match] a[href^='https://wa.me/905616119228']").first().getAttribute("href");
  assert.match(decodeURIComponent(wa), /[\u0600-\u06ff]/);
  await ctx.close();
  log("Find my car gives a result in Arabic with an Arabic WhatsApp message");
}

async function rules() {
  for (const [name, c] of [["a visitor", anon], ["a signed-in user who is not an administrator", other]]) {
    for (const table of ["faqs", "blog_posts", "destinations", "services", "special_offers", "reviews", "gallery_items", "content_categories"]) {
      const { error } = await c.from(table).insert({});
      assert.equal(error?.code, "42501", `${name} insert ${table}: ${error?.message}`);
      const upd = await c.from(table).update({ display_order: 99 }).gte("display_order", 0).select("id");
      assert.ok(upd.error || upd.data.length === 0, `${name} update ${table}`);
      const del = await c.from(table).delete().not("id", "is", null).select("id");
      assert.ok(del.error || del.data.length === 0, `${name} delete ${table}`);
    }
    assert.ok((await c.rpc("save_content", { p_collection: "faqs", p_id: null, p_item: { is_published: true } })).error);
    assert.ok((await c.rpc("reorder_content", { p_collection: "faqs", p_ids: [] })).error);
    assert.ok((await c.rpc("analytics_report", { p_from: "2026-01-01", p_to: "2026-01-02" })).error);
    for (const table of ["analytics_events", "analytics_salts"]) {
      const { data, error } = await c.from(table).select("*").limit(1);
      assert.ok(error || data.length === 0, `${name} reads ${table}`);
    }
    log(`The database refuses every change by ${name}, and hides the statistics`);
  }
}

async function statistics() {
  const today = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);
  const report = async () => (await db.rpc("analytics_report", { p_from: today, p_to: today }).throwOnError()).data;
  const { data: was } = await db.from("site_settings").select("setting_value").eq("setting_key", "analytics").maybeSingle();
  const page = watch(await admin.newPage());
  await page.goto(`${BASE}/admin/analytics`);
  const toggle = page.locator("#analytics-enabled");
  if (!was?.setting_value?.enabled) {
    const before = await report();
    await fetch(`${BASE}/api/track`, { method: "POST", headers: { "user-agent": "Mozilla/5.0 Test" }, body: JSON.stringify({ event: "page_view", path: "/tr", locale: "tr", type: null, slug: null, referrer: "" }) });
    assert.equal((await report()).views, before.views);
    await toggle.click();
    await toast(page, /saved/i);
  }
  log("Nothing is counted while statistics are off");
  const ctx = await browser.newContext({ userAgent: `Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile/15E148 Test/${Date.now()}`, viewport: { width: 390, height: 844 } });
  const start = await report();
  const visit = watch(await ctx.newPage());
  await ctx.route("https://wa.me/**", (r) => r.fulfill({ body: "ok" }));
  await eventually(async () => {
    await visit.goto(`${BASE}/tr/vehicles/renault-duster`);
    await visit.waitForTimeout(1200);
    return (await report()).views > start.views;
  }, "page view counted", 60000);
  const mid = await report();
  assert.equal(mid.visitors, start.visitors + 1);
  assert.ok(mid.vehicleViews > start.vehicleViews);
  await visit.locator("main a[href^='https://wa.me/9']").first().click();
  await eventually(async () => (await report()).whatsapp === start.whatsapp + 1, "WhatsApp click counted");
  assert.ok((await report()).vehicleWhatsapp.some((v) => v.key === "renault-duster"));
  await ctx.close();
  await page.reload();
  await page.getByText("Renault Duster").first().waitFor();
  if (!was?.setting_value?.enabled) {
    await toggle.click();
    await toast(page, /saved/i);
  }
  await page.close();
  log("Views, visitors and WhatsApp clicks per vehicle are counted and shown in the admin");
}

try {
  await clean();
  const login = await admin.newPage();
  await login.goto(`${BASE}/admin/login`);
  await login.fill("#email", env.ADMIN_EMAIL);
  await login.fill("#password", env.ADMIN_PASSWORD);
  await login.click("button[type=submit]");
  await login.waitForURL(`${BASE}/admin`);
  await login.close();
  const only = env.ONLY?.split(",");
  const parts = Object.entries({ articles, questions, editors, visitor, rules, statistics }).filter(([name]) => !only || only.includes(name));
  const results = await Promise.allSettled(parts.map(([, run]) => run()));
  results.forEach((r, i) => r.status === "rejected" && console.error(`✗ ${parts[i][0]}: ${r.reason?.stack ?? r.reason}`));
  if (results.some((r) => r.status === "rejected")) for (const [i, p] of admin.pages().entries()) await p.screenshot({ path: `/tmp/cms-failure-${i}.png` });
  if (errors.length) console.error("Page errors:\n", errors.join("\n"));
  if (errors.length || results.some((r) => r.status === "rejected")) process.exitCode = 1;
  else console.log("\nAll content checks passed.");
} finally {
  await clean();
  await browser.close();
}
