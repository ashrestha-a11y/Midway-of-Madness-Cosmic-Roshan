import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import catalog from "./catalog.json" with { type: "json" };
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const rows = new Map();
async function open() {
  const p = await browser.newPage();
  p.setDefaultTimeout(3500);
  p.on("pageerror", (e) => console.error(e.message));
  await p.addInitScript(() =>
    localStorage.setItem(
      "sb-127-auth-token",
      JSON.stringify({
        access_token: "test",
        refresh_token: "test",
        expires_at: Date.now() / 1000 + 3600,
        user: { id: "test", email: "test@example.com" },
      }),
    ),
  );
  await p.route("**/rest/v1/**", async (r) => {
    if (
      !r
        .request()
        .url()
        .startsWith("http://127.0.0.1:4173/rest/v1/midway_progress")
    )
      return r.abort();
    const post = r.request().method() === "POST";
    if (post)
      for (const row of r.request().postDataJSON())
        rows.set(row.hero + row.kind, row);
    await r.fulfill({
      status: post ? 201 : 200,
      json: post ? [] : [...rows.values()],
      headers: { "access-control-allow-origin": "*" },
    });
  });
  await p.goto("http://127.0.0.1:4173/");
  await p.getByText("Cloud synced").waitFor();
  return p;
}
const p = await open(),
  q = await open();
await p.locator(".quick").click();
await p.getByText("Cloud synced").waitFor();
await p.locator(".add").click();
await p.getByText("Cloud synced").waitFor();
await q.evaluate(() => window.dispatchEvent(new Event("focus")));
await q.locator(".slots button").waitFor();
assert.equal(await q.locator(".quick").getAttribute("aria-pressed"), "true");
await q.locator(".quick").click();
await q.getByText("Cloud synced").waitFor();
await p.reload();
await p.getByText("Cloud synced").waitFor();
assert.equal(await p.locator(".quick").getAttribute("aria-pressed"), "false");
assert.equal(await p.locator(".slots button").count(), 1);
console.log("Mock sync passed");
await browser.close();
