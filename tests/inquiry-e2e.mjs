/**
 * End-to-end test of the rental request: search, calendar, options, storage
 * and the WhatsApp message in three languages.
 *
 *   BASE_URL=http://localhost:3000 ADMIN_EMAIL=... ADMIN_PASSWORD=... node tests/inquiry-e2e.mjs
 *
 * Only for a TEST database: it creates and deletes the vehicle "E2E Request".
 * wa.me is blocked in the test browser, so nothing reaches the business number.
 */
import { strict as assert } from "node:assert";
import { chromium } from "playwright-core";
import tr from "../src/lib/i18n/dictionaries/inquiry-tr.ts";
import ar from "../src/lib/i18n/dictionaries/inquiry-ar.ts";
import en from "../src/lib/i18n/dictionaries/inquiry-en.ts";
import { addDays, addMonths, formatMessageDate, istanbulNow, monthOf } from "../src/lib/inquiry/dates.ts";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const SHOTS = process.env.SCREENSHOT_DIR;
const T = { tr, ar, en };
const today = istanbulNow().date;
const next = addMonths(monthOf(today), 1); // a month that is wholly in the future
const D = { from: `${next}-10`, to: `${next}-17` };

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] });
const problems = [];
let failed = 0, passed = 0;

async function visitor(locale, { width = 1366, height = 900, path = "" } = {}) {
  const phone = width < 768;
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone, reducedMotion: "reduce" });
  await ctx.addInitScript(() => Object.defineProperty(navigator, "webdriver", { get: () => false }));
  await ctx.route(/wa\.me|whatsapp\.com/, (r) => r.abort());
  const page = await ctx.newPage();
  page.setDefaultTimeout(12000);
  page.on("pageerror", (e) => problems.push(`${locale} ${width}: ${e}`));
  page.on("console", (m) => m.type() === "error" && !/wa\.me|ERR_FAILED/.test(m.text() + m.location().url) && problems.push(`${locale} ${width}: ${m.text()}`));
  const requests = [];
  page.on("request", (r) => requests.push(`${r.url()} ${r.postData() ?? ""}`));
  await page.goto(`${BASE}/${locale}${path}`);
  const t = T[locale];
  const v = {
    ctx, page, t, requests,
    dialog: page.locator("dialog[open]").last(),
    async place(which, option) { await page.locator(`[data-field=${which}]:visible`).last().click(); await page.locator(`dialog[open] [data-place=${option}]`).click(); },
    async month(date) {
      for (let i = 0; i < 30 && !(await page.locator(`dialog[open] [data-date="${date}"]`).count()); i++) await page.getByRole("button", { name: t.calendar.next }).click();
    },
    async dates(from, to, start = "14:30", end = null) {
      await page.locator("[data-field=pickupDate]:visible").last().click();
      await v.month(from);
      await page.locator(`[data-date="${from}"]`).click();
      await v.month(to);
      await page.locator(`[data-date="${to}"]`).click();
      const selects = page.locator("dialog[open]").last().locator("select");
      const calendar = selects.nth((await selects.count()) - 2);
      await calendar.selectOption(start);
      if (end) await selects.last().selectOption(end);
      await page.locator("dialog[open]").last().getByRole("button", { name: t.calendar.done, exact: true }).click();
    },
    search: () => page.locator("#rental-search button[type=submit]").click(),
    async toFleet() { await v.search(); await page.waitForURL(/\/vehicles/); await page.locator("[data-request-bar]").waitFor(); },
    select: (slug) => page.locator(`main [data-select-vehicle=${slug}]:visible`).first().click(),
    service: (id) => page.locator(`[data-service=${id}]`),
    async message() {
      const href = await page.locator("a[data-send]:visible").getAttribute("href");
      assert.ok(href.startsWith("https://wa.me/905616119228?text="), href);
      const text = decodeURIComponent(href.slice(href.indexOf("=") + 1));
      assert.equal(href, `https://wa.me/905616119228?text=${encodeURIComponent(text)}`, "encoding");
      assert.doesNotMatch(text, /undefined|null|\[object|\{\w+\}/);
      return text;
    },
    shot: async (name) => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` }); },
  };
  return v;
}

async function check(name, run) {
  try {
    await run();
    passed++;
    console.log(`✓ ${name}`);
  } catch (e) {
    failed++;
    console.log(`✗ ${name}\n  ${String(e.stack ?? e).split("\n").slice(0, 9).join("\n  ")}`);
  }
}
const has = (text, ...parts) => parts.forEach((p) => assert.ok(text.includes(p), `missing "${p}" in:\n${text}`));

const cases = [
  ["01 18 Arabic, same airport, right to left", async () => {
    const v = await visitor("ar");
    await v.place("pickup", "tzx");
    await v.dates(D.from, D.to);
    assert.equal(await v.page.evaluate(() => getComputedStyle(document.querySelector("#rental-search")).direction), "rtl");
    const [a, b] = await Promise.all(["pickup", "pickupDate"].map((f) => v.page.locator(`[data-field=${f}]`).boundingBox()));
    assert.ok(a.x > b.x, "the first field is on the right");
    await v.toFleet();
    await v.select("renault-duster");
    const text = await v.message();
    has(text, "مرحبًا FUMES Rent a Car،", "Renault Duster", "*الاستلام*\nمطار طرابزون (TZX)", "*الإعادة*\nمطار طرابزون (TZX)", `${formatMessageDate(D.from, "ar")} — 14:30`, "*مدة الإيجار:* 7 أيام");
    assert.ok(!text.includes("•"), "nothing was asked for");
  }],
  ["02 04 Turkish, other airport, additional driver", async () => {
    const v = await visitor("tr");
    await v.place("pickup", "tzx");
    await v.page.getByText(tr.search.different).click();
    await v.page.locator("[data-field=dropoff]").click();
    assert.equal(await v.page.locator("dialog[open] [data-place=tzx]").count(), 0, "the pickup airport is not offered again");
    await v.page.locator("dialog[open] [data-place=rzv]").click();
    await v.page.getByText(tr.search.airportCharge).waitFor();
    await v.dates(D.from, D.to, "09:00", "12:00");
    await v.toFleet();
    await v.select("dacia-sandero");
    await v.service("additional_driver").locator("label").click();
    has(await v.message(), "*İade*\nRize-Artvin Havalimanı (RZV)", "*Kiralama süresi:* 7 gün 3 saat", "• Ek sürücü\n• Farklı havalimanında iade");
    await v.service("additional_driver").locator("label").click();
    assert.ok(!(await v.message()).includes("Ek sürücü"));
  }],
  ["03 05 English, hotel delivery, several child seats", async () => {
    const v = await visitor("en");
    await v.place("pickup", "hotel");
    await v.dates(D.from, D.to);
    await v.search();
    await v.page.getByText(en.errors.hotel).waitFor();
    assert.ok(await v.page.locator("[data-details=pickup] input").first().evaluate((el) => el === document.activeElement), "focus on the first problem");
    const fields = v.page.locator("[data-details=pickup] input:not([type=checkbox])");
    await fields.nth(0).fill("Test & Hotel #1");
    await fields.nth(1).fill("Trabzon");
    await fields.nth(2).fill("https://maps.app.goo.gl/abc?x=1&y=2");
    await v.toFleet();
    await v.select("hyundai-bayon");
    assert.equal(await v.service("hotel_delivery").getAttribute("data-selected"), "true");
    assert.equal(await v.service("airport_meeting").count(), 0, "only with an airport");
    const plus = v.service("child_seat").getByRole("button", { name: "Increase: Child seat" });
    await plus.click(); await plus.click();
    const sizes = v.service("child_seat").locator("input");
    await sizes.nth(0).fill("3"); await sizes.nth(1).fill("95"); await sizes.nth(2).fill("14");
    const text = await v.message();
    has(text, "Hotel: Test & Hotel #1\nCity / district: Trabzon\nAddress: https://maps.app.goo.gl/abc?x=1&y=2", "• 2 child seats\n   Child 1: Age: 3, Height: 95 cm, Weight: 14 kg", "• Hotel delivery");
    assert.equal(text.split("• Hotel delivery").length, 2);
    // Taking the delivery off changes the place, not a second copy of it.
    await v.service("hotel_delivery").locator("label").click();
    await v.page.locator("button[data-send]:visible").click();
    await v.page.getByText(en.errors.place).first().waitFor();
  }],
  ["06 07 10 flight number and notes, kept after a refresh, never sent to us", async () => {
    const v = await visitor("en");
    await v.place("pickup", "rzv");
    await v.dates(D.from, D.to);
    await v.toFleet();
    await v.select("citroen-c5-aircross");
    await v.page.getByLabel(en.travel.flight).fill("tk9876");
    await v.page.getByLabel(en.travel.name).fill("Zebra Person");
    await v.page.getByLabel(en.travel.notes).fill("Late arrival, 100% sure & ready?\nSecond line");
    await v.service("airport_meeting").locator("label").click();
    has(await v.message(), "Your name: Zebra Person\nFlight number: TK9876", "Late arrival, 100% sure & ready?\nSecond line", "• Airport meeting");
    await v.page.reload();
    await v.page.locator("[data-request-bar]").getByRole("button", { name: /Continue with/ }).click();
    has(await v.message(), "Zebra Person", "TK9876", "Second line");
    assert.doesNotMatch(v.page.url(), /Zebra|TK9876|tzx|rzv/i);
    assert.ok(!v.requests.some((r) => /Zebra|TK9876|Late%20|Late arrival/i.test(r)), "no request carries personal details");
    const [popup] = await Promise.all([v.ctx.waitForEvent("page"), v.page.locator("a[data-send]:visible").click()]);
    await popup.close();
    assert.ok(!v.requests.some((r) => /Zebra|TK9876/i.test(r)), "not after the click either");
    await v.page.locator("[data-reset]").click(); await v.page.locator("[data-reset]").click();
    assert.equal(await v.page.evaluate(() => sessionStorage.getItem("fumes-inquiry")), null);
  }],
  ["08 09 change the car and the language midway", async () => {
    const v = await visitor("tr");
    await v.place("pickup", "tzx");
    await v.dates(D.from, D.to);
    await v.toFleet();
    await v.select("renault-duster");
    await v.service("additional_driver").locator("label").click();
    await v.page.getByRole("button", { name: tr.panel.changeVehicle }).click();
    await v.page.locator("[data-choose=hyundai-bayon]").click();
    has(await v.message(), "Hyundai Bayon", "Ek sürücü", "7 gün");
    await v.page.keyboard.press("Escape");
    assert.equal(await v.page.locator("dialog[open]").count(), 0);
    await v.page.locator("header a[hreflang=ar]").first().click();
    await v.page.waitForURL(/\/ar\/vehicles/);
    await v.page.locator("[data-request-bar]").getByRole("button", { name: /متابعة/ }).click();
    has(await v.message(), "Hyundai Bayon", "• سائق إضافي", "7 أيام", "مطار طرابزون (TZX)");
  }],
  ["11 invalid dates cannot be chosen or sent", async () => {
    const v = await visitor("en");
    await v.search();
    for (const k of ["place", "pickupDate", "pickupTime", "returnDate", "returnTime"]) await v.page.getByText(en.errors[k]).waitFor();
    assert.match(v.page.url(), /\/en$/);
    await v.page.locator("[data-field=pickupDate]").click();
    if (Number(today.slice(8)) > 1) assert.ok(await v.page.locator(`[data-date="${addDays(today, -1)}"]`).isDisabled(), "yesterday");
    await v.page.locator(`[data-date="${today}"]`).click();
    const times = await v.dialog.locator("select").first().locator("option:not([disabled])").allTextContents();
    assert.ok(times.every((x) => x > istanbulNow().time.slice(0, 3)), "no time that has passed");
    await v.month(D.to);
    await v.page.locator(`[data-date="${D.to}"]`).click();
    await v.page.locator("[data-field=pickupDate]").count();
    // Return tab, then a day before the pickup starts a new period instead of an invalid one.
    await v.page.keyboard.press("Escape");
    await v.dates(D.from, D.to);
    await v.page.locator("[data-field=returnDate]").click();
    await v.page.locator(`[data-date="${next}-05"]`).click();
    const stored = await v.page.evaluate(() => JSON.parse(sessionStorage.getItem("fumes-inquiry")).state);
    assert.deepEqual([stored.pickupDate, stored.returnDate], [`${next}-05`, null]);
  }],
  ["12 20 dates across two years, and a shortcut", async () => {
    const v = await visitor("en");
    const y = Number(monthOf(today).slice(0, 4)) + (today.slice(5) > "12-27" ? 1 : 0);
    await v.place("pickup", "tzx");
    await v.dates(`${y}-12-28`, `${y + 1}-01-04`, "10:00", "13:00");
    await v.page.getByText("7 days and 3 hours").first().waitFor();
    await v.page.locator("[data-field=pickupDate]").click();
    await v.page.locator("[data-shortcut='10']").click();
    await v.dialog.getByRole("button", { name: en.calendar.done, exact: true }).click();
    await v.toFleet();
    await v.select("renault-duster");
    has(await v.message(), `28 December ${y} — 10:00`, `7 January ${y + 1} — 10:00`, "*Rental duration:* 10 days");
  }],
  ["13 less than a day", async () => {
    const v = await visitor("ar");
    await v.place("pickup", "tzx");
    await v.dates(D.from, D.from, "10:00", "15:30");
    await v.page.locator("[data-field=returnDate]").click();
    assert.ok((await v.dialog.locator("select").last().locator("option:not([disabled])").allTextContents()).every((x) => x > "10:00"));
    await v.page.keyboard.press("Escape");
    await v.toFleet();
    await v.select("renault-duster");
    has(await v.message(), "*مدة الإيجار:* 5 ساعات و30 دقيقة");
  }],
  ["14 straight to a vehicle page, details completed inside the request", async () => {
    const v = await visitor("tr", { path: "/vehicles/renault-duster" });
    await v.select("renault-duster");
    await v.page.locator("button[data-send]:visible").click();
    await v.page.getByText(tr.errors.place).waitFor();
    await v.place("pickup", "tzx");
    await v.dates(D.from, D.to);
    has(await v.message(), "Renault Duster", "7 gün");
    const plus = v.page.getByRole("button", { name: "Artır: Yetişkin" });
    for (let i = 0; i < 6; i++) await plus.click();
    await v.page.locator("[data-capacity]").waitFor();
    has(await v.message(), "Yetişkin sayısı: 6");
    const bag = v.page.getByRole("button", { name: `Artır: ${tr.travel.bags}` });
    for (let i = 0; i < 6; i++) await bag.click();
    assert.equal(await v.page.locator("[data-capacity-bags]").count(), 0, "the Duster takes 6 suitcases");
    await bag.click();
    has(await v.page.locator("[data-capacity-bags]").innerText(), "4 büyük ve 2 küçük");
  }],
  ["place typed by the customer", async () => {
    const v = await visitor("tr");
    await v.page.locator("[data-field=pickup]").click();
    await v.page.locator("dialog[open] input").fill("rıze");
    assert.equal(await v.page.locator("dialog[open] [data-place=rzv]").count(), 1);
    await v.page.locator("dialog[open] input").fill("Akçaabat");
    await v.page.keyboard.press("Enter");
    assert.equal(await v.page.locator("[data-details=pickup] input").first().inputValue(), "Akçaabat");
  }],
  ["calendar with the keyboard, right to left", async () => {
    const v = await visitor("ar");
    await v.page.locator("[data-field=pickupDate]").focus();
    await v.page.keyboard.press("Enter");
    const at = () => v.page.evaluate(() => document.activeElement.dataset.date);
    await v.page.waitForFunction(() => document.activeElement.dataset.date);
    assert.equal(await at(), today);
    await v.page.keyboard.press("ArrowLeft");
    assert.equal(await at(), addDays(today, 1), "left is forward in Arabic");
    await v.page.keyboard.press("ArrowRight"); await v.page.keyboard.press("ArrowUp");
    assert.equal(await at(), today, "never before today");
    for (let i = 0; i < 9; i++) await v.page.keyboard.press("ArrowDown");
    assert.equal(await at(), addDays(today, 63));
    await v.page.keyboard.press("Enter");
    await v.page.keyboard.press("Escape");
    assert.ok(await v.page.locator("[data-field=pickupDate]").evaluate((el) => el === document.activeElement), "focus returns");
  }],
  ["expired dates are removed when a visit is restored", async () => {
    const v = await visitor("en");
    await v.page.evaluate((s) => sessionStorage.setItem("fumes-inquiry", s), JSON.stringify({ v: 1, at: Date.now(), state: { pickup: { type: "tzx" }, pickupDate: "2025-01-01", pickupTime: "10:00", returnDate: "2025-01-05", returnTime: "10:00" } }));
    await v.page.reload();
    await v.page.getByText(en.summary.datesExpired).waitFor();
    await v.page.evaluate(() => sessionStorage.setItem("fumes-inquiry", JSON.stringify({ v: 1, at: Date.now() - 13 * 3600e3, state: { pickup: { type: "tzx" } } })));
    await v.page.reload();
    await v.page.getByText(en.search.choosePlace).waitFor();
  }],
  ["copying the message", async () => {
    const v = await visitor("en");
    await v.ctx.grantPermissions(["clipboard-read", "clipboard-write"]);
    await v.place("pickup", "tzx");
    await v.dates(D.from, D.to);
    await v.toFleet();
    await v.select("renault-duster");
    await v.page.locator("[data-copy]").click();
    await v.page.getByText(en.panel.copied).first().waitFor();
    assert.equal((await v.page.evaluate(() => navigator.clipboard.readText())).replace(/\r/g, ""), await v.message());
  }],
  ...[320, 360, 375, 390, 414].map((width) => [`17 phone calendar and full flow, ${width}px`, async () => {
    const locale = { 320: "ar", 360: "tr", 375: "en", 390: "ar", 414: "tr" }[width];
    const v = await visitor(locale, { width, height: width === 320 ? 568 : 800 });
    const wide = async (where) => assert.ok((await v.page.evaluate(() => Math.max(document.documentElement.scrollWidth, ...[...document.querySelectorAll("dialog[open]")].map((d) => d.scrollWidth)) - innerWidth)) <= 0, `sideways scrolling: ${where}`);
    await wide("home");
    await v.shot(`${width}-1-home`);
    await v.place("pickup", "tzx");
    await v.page.locator("[data-field=pickupDate]").click();
    await v.month(D.from);
    const box = await v.page.locator(`[data-date="${D.from}"]`).boundingBox();
    const sheet = await v.dialog.boundingBox();
    assert.ok(box.height >= 44 && box.width >= 36, `day ${box.width}×${box.height}`);
    assert.deepEqual([Math.round(sheet.x), Math.round(sheet.width)], [0, width]);
    await v.page.locator(`[data-date="${D.from}"]`).tap();
    await v.page.locator(`[data-date="${D.to}"]`).tap();
    await v.dialog.locator("select").first().selectOption("14:30");
    await wide("calendar");
    await v.shot(`${width}-2-calendar`);
    await v.dialog.getByRole("button", { name: v.t.calendar.done, exact: true }).tap();
    await v.toFleet();
    await v.page.waitForTimeout(600);
    await wide("fleet");
    await v.shot(`${width}-3-fleet`);
    await v.select("renault-duster");
    await v.page.waitForTimeout(300);
    await wide("request");
    await v.shot(`${width}-4-request`);
    await v.service("child_seat").getByRole("button").last().tap();
    await wide("child seat");
    await v.page.locator("[data-service] input[type=checkbox]").last().evaluate((el) => { el.focus(); el.scrollIntoView(); });
    assert.equal(await v.dialog.evaluate((d) => d.scrollTop || d.scrollHeight - d.clientHeight), 0, "only the content scrolls, the header stays");
    await v.shot(`${width}-5-services`);
    has(await v.message(), v.t.message.greeting, "14:30");
    const bar = await v.page.locator("a[data-send]:visible").boundingBox();
    assert.ok(bar.y + bar.height <= (await v.page.evaluate(() => innerHeight)) && bar.height >= 48, "the button stays on the screen");
  }]),
  ...[768, 1024, 1280, 1440, 1920].map((width) => [`layout at ${width}px`, async () => {
    const locale = { 768: "tr", 1024: "en", 1280: "ar", 1440: "en", 1920: "tr" }[width];
    const v = await visitor(locale, { width, height: 900 });
    await v.place("pickup", "tzx");
    await v.page.getByText(v.t.search.different).click();
    await v.place("dropoff", "rzv");
    await v.dates(D.from, D.to);
    const over = () => v.page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok((await over()) <= 0);
    assert.ok(await v.page.locator("[data-field=pickup] bdi").evaluate((el) => el.parentElement.scrollWidth <= el.parentElement.clientWidth), "place name is not cut off");
    await v.shot(`${width}-1-home`);
    await v.toFleet();
    await v.page.waitForTimeout(500);
    assert.ok((await over()) <= 0);
    await v.shot(`${width}-2-fleet`);
    await v.select("renault-duster");
    await v.page.waitForTimeout(300);
    await v.shot(`${width}-3-request`);
  }]),
  ["every published car stays visible for any dates, without availability claims", async () => {
    const v = await visitor("en", { path: "/vehicles" });
    const slugs = () => v.page.locator("main [data-select-vehicle]").evaluateAll((els) => els.map((e) => e.dataset.selectVehicle).filter((x) => x !== "e2e-request").sort());
    await v.page.locator("main [data-select-vehicle]").first().waitFor();
    const before = await slugs();
    await v.page.getByRole("button", { name: en.summary.add }).click();
    await v.place("pickup", "tzx");
    await v.dates(`${next}-01`, `${addMonths(next, 1)}-20`);
    await v.dialog.getByRole("button", { name: en.summary.done }).click();
    await v.dialog.waitFor({ state: "detached" }).catch(() => {});
    assert.deepEqual(await slugs(), before);
    assert.doesNotMatch(await v.page.locator("main").innerText(), /available now|guaranteed|only one|confirmed reservation|instant confirmation/i);
  }],
];

if (process.env.ADMIN_EMAIL) cases.push(["15 16 a new car joins the request, an unpublished one is explained; services in the settings", async () => {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const admin = await ctx.newPage();
  admin.setDefaultTimeout(30000);
  await admin.goto(`${BASE}/admin/login`);
  await admin.fill("#email", process.env.ADMIN_EMAIL);
  await admin.fill("#password", process.env.ADMIN_PASSWORD);
  await admin.click("button[type=submit]");
  await admin.waitForURL(`${BASE}/admin`);
  await admin.goto(`${BASE}/admin/vehicles/new`);
  await admin.fill("#brand", "E2E");
  await admin.fill("#model", "Request");
  await admin.fill("#pax", "7");
  await admin.click("form:has(#brand) button[type=submit]");
  await admin.waitForURL(/\/admin\/vehicles\/[0-9a-f-]{36}$/);
  const saved = () => admin.locator("[data-sonner-toast]").first().waitFor();
  try {
    const v = await visitor("en", { path: "/vehicles" });
    for (let i = 0; i < 20 && !(await v.page.locator("[data-select-vehicle=e2e-request]").count()); i++) { await v.page.waitForTimeout(500); await v.page.reload(); }
    await v.select("e2e-request");
    await v.place("pickup", "tzx");
    await v.dates(D.from, D.to);
    has(await v.message(), "E2E Request");
    await admin.click("#is_active");
    await admin.click("form:has(#brand) button[type=submit]");
    await saved();
    for (let i = 0; i < 20 && !(await v.page.getByText(en.summary.vehicleGone).count()); i++) { await v.page.waitForTimeout(500); await v.page.reload(); await v.page.waitForTimeout(300); }
    await v.page.getByText(en.summary.vehicleGone).waitFor();
    await v.select("renault-duster");
    has(await v.message(), "Renault Duster", "7 days");
    // Switch a service off, look, and switch it on again.
    await admin.goto(`${BASE}/admin/settings`);
    const toggle = async () => { await admin.click("#service-airport_meeting"); await admin.locator("#inquiry button").last().click(); await saved(); await admin.waitForTimeout(1500); };
    await toggle();
    const seen = async (n) => { for (let i = 0; i < 20; i++) { await v.page.reload(); await v.page.waitForTimeout(400); await v.select("renault-duster"); if ((await v.service("airport_meeting").count()) === n) return; await v.page.waitForTimeout(300); } assert.fail(`airport meeting: expected ${n}`); };
    await seen(0);
    if (SHOTS) await admin.locator("#inquiry").screenshot({ path: `${SHOTS}/admin-services.png` });
    await toggle();
    await seen(1);
    // Suitcases per car, changed and put back.
    const bags = async (n) => { await admin.reload(); await admin.fill("#bags-hyundai-bayon-large", n); await admin.locator("#inquiry button").last().click(); await saved(); };
    try {
      await bags("3");
      const text = "{large} large + {small} small suitcases".replace("{large}", "3").replace("{small}", "2");
      for (let i = 0; i < 20 && !(await v.page.goto(`${BASE}/en/vehicles/hyundai-bayon`), await v.page.getByText(text).count()); i++) await v.page.waitForTimeout(500);
      assert.ok(await v.page.getByText(text).count(), text);
    } finally { await bags("1"); }
  } finally {
    await admin.goto(`${BASE}/admin/vehicles?q=E2E`);
    await admin.getByRole("button", { name: /^(Sil|Delete|حذف)/ }).first().click();
    await admin.locator("dialog[open]").getByRole("button", { name: /^(Sil|Delete|حذف)$/ }).click();
    await admin.waitForTimeout(2000);
  }
}]);

const only = process.env.ONLY;
const queue = cases.filter(([name]) => !only || new RegExp(only).test(name));
await Promise.all(Array.from({ length: Number(process.env.WORKERS ?? 4) }, async () => {
  for (let c = queue.shift(); c; c = queue.shift()) await check(...c);
}));
await check("no errors in the browser console", () => assert.deepEqual([...new Set(problems)], []));
await browser.close();
console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
