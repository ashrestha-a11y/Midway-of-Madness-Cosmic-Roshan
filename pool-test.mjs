import { expectedItems } from "./expected.mjs";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import catalog from "./catalog.json" with { type: "json" };
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
import pools from "./hero-pools.json" with { type: "json" };
const page = await browser.newPage();
await page.goto("http://127.0.0.1:4173/");
page.setDefaultTimeout(3000);
for (const [index, tab] of [
  "Antiques",
  "Normal & event",
  "All items",
].entries()) {
  await page.locator(".tabs button").nth(index).click();
  for (const [hero, { antiques, normal }] of Object.entries(pools)) {
    await page.locator("nav input").fill(hero);
    await page.locator(".heroRow button").first().click();
    const expected = expectedItems(hero)
      .filter((x) => index === 2 || Boolean(x.direct) === (index === 0))
      .map((x) => x.name);
    assert.deepEqual(
      await page
        .locator(".row")
        .evaluateAll((nodes) => nodes.map((e) => e.dataset.tree).sort()),
      [...expected].sort(),
      hero + tab,
    );
    assert(expected.includes(await page.locator(".title h2").innerText()));
  }
}
console.log("93 hero and tab combinations matched");
await page.locator("nav input").fill("Timbersaw");
await page.locator(".heroRow button").first().click();
for (const tab of ["Normal & event", "All items"]) {
  await page.getByText(tab, { exact: true }).click();
  for (const n of [
    "Crimson Guard",
    "Vanguard",
    "Radiance",
    "Eul's Scepter of Divinity",
    "Buckler",
  ]) {
    const row = page.locator(".row").filter({ hasText: n });
    await row.first().click();
    assert.equal(await page.locator(".title h2").innerText(), n);
    assert(await page.locator(".add").isEnabled());
    assert(await page.locator(".suggest").isEnabled());
  }
}
await page.locator("section input").fill("crim");
await page.locator('.row[data-tree="Crimson Guard"]').click();
await page.locator(".suggest").click();
await page.locator(".add").click();
assert.equal(
  await page.locator('.slots [data-tree="Crimson Guard"]').count(),
  2,
);
assert.equal(await page.locator('.part[data-tree="Vanguard"]').count(), 1);
await page.reload();
await page.locator("nav input").fill("Timbersaw");
await page.locator(".heroRow button").first().click();
assert.equal(
  await page.locator('.slots [data-tree="Crimson Guard"]').count(),
  2,
);
console.log("Timbersaw passed");
await browser.close();
