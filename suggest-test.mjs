import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import catalog from "./catalog.json" with { type: "json" };
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const p = await browser.newPage();
p.setDefaultTimeout(3000);
await p.route("https://**", (r) => r.abort());
await p.goto("http://127.0.0.1:4173/");
const slots = p.locator('article[aria-label="Item Suggestions"] .slots button');
await p.getByText("All items", { exact: true }).click();
for (let i = 0; i < 12; i++) {
  await p.locator(".row").nth(i).click();
  await p.locator(".suggest").click();
}
await p.locator(".row").nth(12).click();
assert(await p.locator(".suggest").isDisabled());
await p.reload();
assert.equal(await slots.count(), 12);
await p.getByText("Manage suggestions").click();
await p.getByText("+ Build", { exact: true }).first().click();
assert.equal(
  await p.locator('article[aria-label="My build"] .slots button').count(),
  1,
);
await p.locator('[aria-label$="from suggestions"]').first().click();
assert.equal(await slots.count(), 11);
await p
  .locator(".heroRow")
  .filter({ hasText: "Sniper" })
  .locator("button")
  .first()
  .click();
assert.equal(await slots.count(), 0);
await p.locator(".suggest").click();
await p.reload();
assert.equal(await slots.count(), 11);
await p.setViewportSize({ width: 375, height: 780 });
assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 375);
console.log("Suggestions passed");
await browser.close();
