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
  await p.locator(".workspace:not([inert])").waitFor();
  assert.equal(
    await p.getByText(/Cloud synced|Import local progress|^Refresh$/).count(),
    0,
  );
  return p;
}
const p = await open(),
  q = await open();
await p.locator(".quick").click();
await p.locator(".workspace:not([inert])").waitFor();
await p.locator(".add").click();
await p.locator(".workspace:not([inert])").waitFor();
await q.evaluate(() => window.dispatchEvent(new Event("focus")));
await q.locator(".slots button").waitFor();
assert.equal(await q.locator(".quick").getAttribute("aria-pressed"), "true");
await q.locator(".quick").click();
await q.locator(".workspace:not([inert])").waitFor();
await p.reload();
await p.locator(".workspace:not([inert])").waitFor();
assert.equal(await p.locator(".quick").getAttribute("aria-pressed"), "false");
assert.equal(await p.locator(".slots button").count(), 1);
await p.getByText("All items", { exact: true }).click();
for (let i = 0; i < 12; i++) {
  await p.locator(".row").nth(i).click();
  await p.locator(".suggest").click();
  await p.locator(".workspace:not([inert])").waitFor();
}
await q.reload();
await q.locator(".workspace:not([inert])").waitFor();
assert.equal(
  await q
    .locator('article[aria-label="Item Suggestions"] .slots button')
    .count(),
  12,
);
console.log("Mock sync passed");
await browser.close();
