import { expectedItems } from "./expected.mjs";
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
const click = (s) => p.locator(s).click();
await click(".add");
await p.reload();
assert.equal(await p.locator(".slots button").count(), 1);
await click("button.part");
await p.locator(".chip").filter({ hasText: "Timeless Relic" }).first().click();
assert.equal(await p.locator(".title h2").innerText(), "Timeless Relic");
for (const h of catalog.heroes) {
  await p.getByRole("button", { name: h, exact: true }).first().count();
  await p.locator("nav input").fill(h);
  await p.locator("nav .heroRow button").first().click();
  assert.equal(
    await p.locator(".row").count(),
    expectedItems(h).filter((y) => y.direct).length,
  );
}
await click(".tabs button:last-child");
assert((await p.locator(".row").count()) < 118);
for (let i = 0; i < 6; i++) {
  await p.locator(".row").nth(i).click();
  await click(".add");
}
assert.equal(await p.locator(".slots button").count(), 6);
await p.setViewportSize({ width: 375, height: 800 });
await p.locator("section input").fill("ballista");
await click(".row");
assert.equal(await p.locator(".title h2").innerText(), "Ballista");
assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 375);
console.log("passed");
const mark = p.locator("nav .clearToggle").first();
const current = await p.locator(".banner h2").innerText();
await mark.click();
assert.equal(await p.locator(".banner h2").innerText(), current);
assert.equal(await mark.getAttribute("aria-pressed"), "true");
await p.reload();
assert.equal(await mark.getAttribute("aria-pressed"), "true");
await mark.click();
assert.equal(await mark.getAttribute("aria-pressed"), "false");
const group = (name) =>
  p
    .locator(".filters button")
    .filter({ hasText: new RegExp("^" + name) })
    .click();
await group("Not completed");
await mark.click();
assert.equal(await p.locator(".heroRow").count(), 30);
await group("Completed");
assert.equal(await p.locator(".heroRow").count(), 1);
assert.equal(
  (await p.locator(".heroRow button").first().innerText()).split("\n").pop(),
  "Arc Warden",
);
await mark.click();
assert.equal(await p.locator(".heroRow").count(), 0);
await group("All heroes");
assert.equal(await p.locator(".heroRow").count(), 31);
await click(".quick");
assert.equal(await p.locator("progress").getAttribute("value"), "1");
assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 375);
await click(".transfer summary");
const code = await p.locator("code").innerText();
const other = await browser.newPage();
await other.goto(p.url());
await other.locator(".transfer summary").click();
other.once("dialog", (d) => d.accept(code));
await other.getByText("Enter code").click();
assert.equal(await other.locator("code").innerText(), code);
console.log("filters and transfer passed");
await browser.close();
