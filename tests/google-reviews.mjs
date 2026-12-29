/**
 * The automatic Google reviews, from the sign-in to the website, against a
 * stand-in for Google that this file starts. No request reaches Google.
 *
 *   BASE_URL=http://localhost:3000 ADMIN_EMAIL=... ADMIN_PASSWORD=... NONADMIN_EMAIL=... NONADMIN_PASSWORD=... \
 *   SUPABASE_PUBLISHABLE_KEY=... node tests/google-reviews.mjs
 *
 * Only for the LOCAL test database (docker container DB_CONTAINER): it
 * replaces the Google connection there and deletes imported reviews.
 */
import { strict as assert } from "node:assert";
import { execFile, execFileSync } from "node:child_process";
import { promisify } from "node:util";
import { createServer } from "node:http";
import { chromium } from "playwright-core";
import { createClient } from "@supabase/supabase-js";

const env = process.env;
const BASE = env.BASE_URL ?? "http://localhost:3000";
const DB = env.DB_CONTAINER ?? "supabase_db_fumes";
const URL_ = env.SUPABASE_URL ?? "http://127.0.0.1:54321";
if (!/127\.0\.0\.1|localhost/.test(URL_)) throw new Error("Refusing to run against a remote database");
const sql = (q) => execFileSync("docker", ["exec", "-i", DB, "psql", "-U", "postgres", "-v", "ON_ERROR_STOP=1", "-Atq"], { input: q, encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] }).trim();
/** What the schedule runs. Not the blocking kind: the stand-in for Google has to answer meanwhile. */
const nightly = () => promisify(execFile)("docker", ["exec", DB, "psql", "-U", "postgres", "-v", "ON_ERROR_STOP=1", "-Atqc", "select private.google_reviews_run()"]);
const client = () => createClient(URL_, env.SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false } });
const anon = client(), other = client(), db = client();
assert.ifError((await other.auth.signInWithPassword({ email: env.NONADMIN_EMAIL, password: env.NONADMIN_PASSWORD })).error);
assert.ifError((await db.auth.signInWithPassword({ email: env.ADMIN_EMAIL, password: env.ADMIN_PASSWORD })).error);
let step = 0;
const log = (msg) => console.log(`✓ ${String(++step).padStart(2, "0")} ${msg}`);

/* ------------------------- the stand-in for Google ------------------------- */
const CLIENT = "1234567890-e2etest.apps.googleusercontent.com", SECRET = "e2e-secret-value", REFRESH = "1//e2e+refresh/token=";
const review = (id, name, stars, comment, day) => ({
  name: `locations/777/reviews/${id}`, reviewId: id, reviewer: { displayName: name }, starRating: stars, comment, createTime: `${day}T10:00:00Z`, updateTime: `${day}T10:00:00Z`,
});
const google = {
  mode: "ok", hits: [], score: 4.8, locations: [{ name: "locations/777", title: "E2E FUMES", metadata: { mapsUri: "https://maps.google.com/maps?cid=1640259199023535116" } }],
  reviews: [
    review("e2e-tr", "E2E Ayşe", 5, "Araç tertemizdi, teşekkür ederiz.", "2026-12-20"),
    review("e2e-ar", "E2E أحمد", 5, "سيارة نظيفة وتعامل ممتاز", "2026-12-21"),
    review("e2e-en", "E2E Sam", 4, "Smooth handover at the airport.", "2026-12-22"),
    review("e2e-word", "E2E Word", "FOUR", "(Translated by Google) Good car\n\n(Original)\nGüzel araba", "2026-12-19"),
    review("e2e-word-tr", "E2E Word TR", 5, "(Google tarafından çevrildi) Harika hizmet.\n\n(Orijinal)\nخدمة رائعة", "2026-12-16"),
    review("e2e-word-end", "E2E Word end", 5, "Kind people\n\n(Translated by Google)\nNazik insanlar", "2026-12-15"),
    review("e2e-stars", "E2E Stars only", 5, undefined, "2026-12-18"),
    review("e2e-long", "E2E Long", 1, "Too slow. ".repeat(400), "2026-12-17"),
    ...Array.from({ length: 58 }, (_, i) => review(`e2e-n${i}`, `E2E Guest ${i}`, 5, `Trip number ${i} went well.`, "2026-11-01")),
  ],
};
const server = createServer((req, res) => {
  let body = "";
  req.on("data", (d) => (body += d)).on("end", () => {
    const url = new URL(req.url, "http://x");
    google.hits.push(`${req.method} ${url.pathname}`);
    const send = (status, data) => res.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(data));
    const form = new URLSearchParams(body);
    if (google.mode === "down") return res.writeHead(502, { "content-type": "text/html" }).end("<h1>Bad gateway</h1>");
    if (url.pathname === "/oauth2.googleapis.com/revoke") return send(form.get("token") === REFRESH ? 200 : 400, {});
    if (url.pathname === "/oauth2.googleapis.com/token") {
      if (form.get("client_id") !== CLIENT || form.get("client_secret") !== SECRET) return send(401, { error: "invalid_client" });
      if (form.get("grant_type") === "authorization_code") {
        if (form.get("code") !== "4/e2e+code" || form.get("redirect_uri") !== `${BASE}/admin/google/callback`) return send(400, { error: "redirect_uri_mismatch" });
        return send(200, { access_token: "e2e-access", refresh_token: REFRESH, scope: "https://www.googleapis.com/auth/business.manage" });
      }
      return google.mode === "revoked" || form.get("refresh_token") !== REFRESH ? send(400, { error: "invalid_grant" }) : send(200, { access_token: "e2e-access" });
    }
    if (req.headers.authorization !== "Bearer e2e-access") return send(401, { error: { code: 401 } });
    if (google.mode === "noaccess") return send(429, { error: { code: 429, status: "RESOURCE_EXHAUSTED" } });
    if (url.pathname.endsWith("/v1/accounts/-/locations")) return url.searchParams.get("readMask") ? send(200, { locations: google.locations }) : send(400, { error: { code: 400 } });
    if (url.pathname.endsWith("/v1alpha/locations/777/reviewSummary")) return send(200, { name: "locations/777/reviewSummary", averageRating: google.score, reviewCount: google.reviews.length });
    if (url.pathname.endsWith("/v1alpha/locations/777/reviews")) {
      const from = Number(url.searchParams.get("pageToken") ?? 0), size = Number(url.searchParams.get("pageSize"));
      if (from && google.mode === "halfway") return send(503, { error: { code: 503 } });
      if (google.mode === "empty") return send(200, {});
      if (google.mode === "strange") return send(200, { reviews: [{ reviewId: "e2e-tr", starRating: 5, comment: "x", updateTime: "not a date" }] });
      const next = from + size;
      return send(200, { reviews: google.reviews.slice(from, next), totalSize: google.reviews.length, ...(next < google.reviews.length ? { nextPageToken: String(next) } : {}) });
    }
    send(404, { error: { code: 404 } });
  });
});
await new Promise((r) => server.listen(0, "0.0.0.0", r));
const network = JSON.parse(execFileSync("docker", ["inspect", DB], { encoding: "utf8" }))[0].NetworkSettings.Networks;
const gateway = env.TEST_HOST ?? Object.values(network)[0].Gateway;

/* --------------------------------- helpers --------------------------------- */
const reviewRow = (id) => sql(`select row_to_json(r) from public.reviews r where external_id = '${id}'`);
const one = (id) => { const r = reviewRow(id); return r ? JSON.parse(r) : null; };
const count = (where = "true") => Number(sql(`select count(*) from public.reviews where synced_at is not null and ${where}`));
const status = async () => (await db.rpc("google_reviews_status")).data;
const sync = async () => { const { data, error } = await db.rpc("google_reviews_sync"); assert.ifError(error); return data; };
const reset = () => sql(`
  delete from vault.secrets where id in (select client_secret from private.google_reviews union select refresh_token from private.google_reviews);
  update private.google_reviews set client_id=null, client_secret=null, refresh_token=null, location=null, location_title=null, location_url=null, locations='[]', last_run_at=null, last_ok_at=null, last_error=null, test_base=null;
  delete from public.reviews where synced_at is not null or author_name like 'E2E%';`);
const savedScore = sql("select setting_value from public.site_settings where setting_key = 'reviews'");
const restoreScore = () => sql(`delete from public.site_settings where setting_key = 'reviews'; ${savedScore ? `insert into public.site_settings (setting_key, setting_value) values ('reviews', '${savedScore.replaceAll("'", "''")}');` : ""}`);
const html = async (path) => (await fetch(`${BASE}${path}`)).text();
async function eventually(check, message, timeout = 20000) {
  for (const end = Date.now() + timeout; ;) {
    if (await check()) return;
    if (Date.now() > end) throw new Error(`Not met in time: ${message}`);
    await new Promise((r) => setTimeout(r, 400));
  }
}

reset();
sql(`update private.google_reviews set test_base = 'http://${gateway}:${server.address().port}'`);
const browser = await chromium.launch({ executablePath: env.CHROME_PATH ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const errors = [];
let page;
try {
  /* ----------------------------- who may do what ----------------------------- */
  for (const [who, c] of [["visitor", anon], ["signed-in non-admin", other]]) {
    for (const [fn, args] of [["google_reviews_status"], ["google_reviews_sync"], ["google_reviews_disconnect"], ["google_reviews_choose", { p_location: "locations/777" }], ["google_reviews_connect", { p_code: "x", p_redirect_uri: "x" }], ["google_reviews_configure", { p_client_id: CLIENT, p_client_secret: SECRET }]]) {
      assert.equal((await c.rpc(fn, args)).error?.code, "42501", `${who}: ${fn}`);
    }
  }
  assert.ok((await db.schema("private").from("google_reviews").select("*")).error, "the private table is not in the API");
  assert.equal((await db.rpc("google_reviews_configure", { p_client_id: "x", p_client_secret: SECRET })).error?.code, "23514");
  log("Only an administrator reaches the connection, and nobody can read the keys through the API");

  /* ------------------------------- the sign-in ------------------------------- */
  const admin = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  await admin.addCookies([{ name: "ADMIN_LOCALE", value: "en", url: BASE }]);
  admin.setDefaultTimeout(20000);
  page = await admin.newPage();
  page.on("pageerror", (e) => errors.push(`${page.url()}: ${e}`));
  let asked;
  await page.route("https://accounts.google.com/**", (route) => {
    asked = new URL(route.request().url());
    const back = `${asked.searchParams.get("redirect_uri")}?code=${encodeURIComponent("4/e2e+code")}&state=${asked.searchParams.get("state")}`;
    route.fulfill({ contentType: "text/html", body: `<a id="allow" href="${back.replaceAll("&", "&amp;")}">Allow</a>` });
  });
  await page.goto(`${BASE}/admin/login`);
  await page.fill("#email", env.ADMIN_EMAIL);
  await page.fill("#password", env.ADMIN_PASSWORD);
  await page.click("button[type=submit]");
  await page.waitForURL(`${BASE}/admin`);
  await page.goto(`${BASE}/admin/reviews`);
  const panel = page.locator("#google-reviews");
  assert.equal(await page.inputValue("#google-redirect"), `${BASE}/admin/google/callback`);
  await page.fill("#google-client-id", CLIENT);
  await page.fill("#google-client-secret", SECRET);
  await panel.getByRole("button", { name: "Save", exact: true }).click();
  await panel.getByRole("button", { name: "Connect Google account" }).waitFor();
  assert.equal(sql("select count(*) from vault.secrets s join private.google_reviews g on g.client_secret = s.id where s.secret like '%e2e-secret%'"), "0");
  log("The keys are saved, encrypted");

  await page.goto(`${BASE}/admin/google/callback?code=${encodeURIComponent("4/e2e+code")}&state=forged`);
  await panel.getByRole("alert").filter({ hasText: "not completed" }).waitFor();
  assert.equal((await status()).connected, false);
  assert.equal((await fetch(`${BASE}/admin/google/callback?code=x&state=x`, { redirect: "manual" })).headers.get("location")?.endsWith("/admin/login"), true);
  log("An answer that this browser did not ask for is refused");

  await panel.getByRole("button", { name: "Connect Google account" }).click();
  await page.click("#allow");
  await panel.getByText("E2E FUMES").waitFor({ timeout: 30000 });
  for (const [k, v] of Object.entries({ client_id: CLIENT, response_type: "code", access_type: "offline", scope: "https://www.googleapis.com/auth/business.manage" })) assert.equal(asked.searchParams.get(k), v);
  log("Signing in with Google connects the FUMES listing");

  /* ------------------------------- what arrives ------------------------------- */
  assert.equal(count(), 65);
  assert.equal(count("is_published"), 0);
  assert.equal(one("e2e-stars"), null);
  assert.equal((await anon.from("reviews").select("id").not("synced_at", "is", null)).data.length, 0);
  log("All 65 reviews with a text arrive over two pages, none is public");
  const [tr, ar, en, word, long] = ["e2e-tr", "e2e-ar", "e2e-en", "e2e-word", "e2e-long"].map(one);
  assert.deepEqual([tr.locale, ar.locale, en.locale, word.locale], ["tr", "ar", "en", "tr"]);
  assert.deepEqual([word.rating, word.body, en.rating, tr.review_date, tr.source], [4, "Güzel araba", 4, "2026-12-20", "google"]);
  assert.deepEqual([one("e2e-word-tr").body, one("e2e-word-tr").locale, one("e2e-word-end").body], ["خدمة رائعة", "ar", "Kind people"]);
  assert.equal(long.rating, 1);
  assert.equal(long.body.length <= 3000, true);
  log("Language, stars, date and the customer's own words are read correctly; low scores arrive too");
  const today = sql("select (now() at time zone 'Europe/Istanbul')::date");
  const score = () => JSON.parse(sql("select setting_value from public.site_settings where setting_key='reviews'"));
  assert.deepEqual([score().rating, score().count, score().asOf], [4.8, 66, today]);
  await eventually(async () => { const h = await html("/en"); return h.includes(">4.8<") && !h.includes(`dateTime="${today}"`); }, "the new score on the homepage");
  assert.ok(!(await html("/en")).includes("E2E Sam"));
  log("The score and the number are on the homepage without any approval");

  /* -------------------------------- approval -------------------------------- */
  await page.getByRole("button", { name: "Approve: E2E Sam" }).click();
  await eventually(async () => (await html("/en")).includes("E2E Sam"), "the approved review on the homepage");
  assert.equal(count("is_published"), 1);
  assert.equal((await html("/en")).split(`dateTime="${today}"`).length, 2);
  log("One click shows one review; the date of the score stands above the reviews");
  await page.getByRole("button", { name: /Approve the waiting Google reviews \(64\)/ }).click();
  await page.locator("dialog[open]").getByRole("button", { name: "Approve", exact: true }).click();
  await eventually(() => count("is_published") === 65, "all approved");
  await eventually(async () => (await html("/tr")).includes("E2E Ayşe"), "the Turkish review");
  const shown = (await html("/ar")).match(/<figure/g).length;
  assert.equal(shown, 12);
  assert.ok((await html("/ar")).indexOf("E2E أحمد") < (await html("/ar")).indexOf("E2E Sam"));
  log("One click approves the rest; the homepage shows 12, the visitor's language first");

  /* ------------------------------ the next nights ------------------------------ */
  google.reviews.find((r) => r.reviewId === "e2e-en").comment = "Changed: never again.";
  google.reviews.splice(google.reviews.findIndex((r) => r.reviewId === "e2e-ar"), 1);
  google.reviews.unshift(review("e2e-new", "E2E New", 5, "Yeni yorum, çok iyi.", "2026-12-28"));
  google.score = 4.7;
  await nightly();
  assert.equal((await status()).error, null);
  assert.deepEqual([one("e2e-en").is_published, one("e2e-en").body], [false, "Changed: never again."]);
  assert.equal(one("e2e-ar"), null);
  assert.equal(one("e2e-new").is_published, false);
  assert.equal(one("e2e-tr").is_published, true);
  assert.equal(score().rating, 4.7);
  log("The nightly run adds the new review, removes the deleted one and sends a changed text back for approval");
  assert.equal(sql("select count(*) from cron.job where jobname='google-reviews' and active and command='select private.google_reviews_run()'"), "1");
  log("The nightly run is scheduled once");

  /* ------------------------------- when it fails ------------------------------- */
  const before = [count(), count("is_published"), JSON.stringify(score())];
  for (const [mode, code] of [["down", "network"], ["noaccess", "access"], ["halfway", "network"], ["empty", "google"], ["strange", "google"], ["revoked", "reconnect"]]) {
    google.mode = mode;
    assert.equal((await sync()).error, code, mode);
    assert.deepEqual([count(), count("is_published"), JSON.stringify(score())], before, mode);
  }
  await page.reload();
  await panel.getByRole("alert").filter({ hasText: "Connect the account again" }).waitFor();
  google.mode = "ok";
  assert.equal((await sync()).error, null);
  log("Six kinds of failure change nothing on the site and are explained in the panel");

  sql("update public.reviews set synced_at = now() - interval '31 days' where external_id = 'e2e-tr'; update public.reviews set synced_at = now() - interval '29 days' where external_id = 'e2e-word'");
  google.mode = "down";
  await sync();
  assert.deepEqual([one("e2e-tr"), one("e2e-word")?.external_id], [null, "e2e-word"]);
  google.mode = "ok";
  log("Nothing from Google is kept longer than 30 days without a refresh");

  sql("insert into public.reviews (author_name, rating, body, review_date, locale, is_published) values ('E2E By hand', 5, 'Typed in', '2026-01-01', 'en', true)");
  await sync();
  assert.equal(sql("select is_published from public.reviews where author_name = 'E2E By hand'"), "t");
  log("Reviews written by hand are left alone");

  /* ---------------------- several listings, settings, goodbye ---------------------- */
  google.locations = [{ name: "locations/1", title: "E2E Other", metadata: {} }, { name: "locations/777", title: "E2E FUMES" }];
  sql("update private.google_reviews set location = null, location_title = null");
  assert.equal((await sync()).error, "location");
  await page.reload();
  await panel.getByRole("button", { name: "E2E FUMES" }).click();
  await panel.getByText("Connected", { exact: true }).waitFor();
  await eventually(async () => (await status()).location === "E2E FUMES", "the chosen listing");
  log("With several listings, the administrator picks FUMES");
  await page.goto(`${BASE}/admin/settings`);
  assert.equal(await page.locator("#google-rating-value").isDisabled(), true);
  log("The settings page shows the score as automatic");
  await page.goto(`${BASE}/admin/reviews`);
  await panel.getByRole("button", { name: "Disconnect" }).click();
  await page.locator("dialog[open]").getByRole("button", { name: "Disconnect" }).click();
  await panel.getByText("Not connected").waitFor();
  assert.ok(google.hits.includes("POST /oauth2.googleapis.com/revoke"));
  assert.equal(sql("select refresh_token is null from private.google_reviews"), "t");
  log("Disconnecting gives the permission back to Google and deletes the key");
  assert.deepEqual(errors, []);
  console.log("\nAll Google review checks passed.");
} catch (e) {
  await page?.screenshot({ path: "/tmp/google-reviews-failure.png", fullPage: false }).catch(() => {});
  console.error(e);
  process.exitCode = 1;
} finally {
  if (!env.KEEP) { reset(); restoreScore(); }
  await browser.close();
  server.close();
}
