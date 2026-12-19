import { expectedItems } from "./expected.mjs";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import catalog from "./catalog.json" with { type: "json" };
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
import pools from "./hero-pools.json" with { type: "json" };
const visible = expectedItems("Crystal Maiden");
const page = await browser.newPage();
await page.route("https://**", (r) => r.abort());
await page.goto("http://127.0.0.1:4173/");
import details from "./details.json" with { type: "json" };
page.setDefaultTimeout(3500);
for (const tab of ["Antiques", "Normal & event", "All items"]) {
  await page.getByText(tab, { exact: true }).click();
  for (const sort of ["az", "za", "high", "low", "default"]) {
    await page.locator("select").selectOption(sort);
    const rows = await page
      .locator(".row>div")
      .evaluateAll((els) => els.map((el) => el.firstChild.textContent.trim()));
    const prices = rows.map((n) => catalog.data.find((y) => y.name === n).p);
    for (let i = 1; i < rows.length; i++) {
      if (sort === "az" || sort === "za")
        assert(
          rows[i - 1].localeCompare(rows[i], "en", { numeric: true }) *
            (sort === "az" ? 1 : -1) <=
            0,
        );
      if (sort === "low" || sort === "high")
        assert(
          !prices[i] ||
            (prices[i - 1] &&
              (prices[i] - prices[i - 1]) * (sort === "high" ? -1 : 1) >= 0),
        );
    }
  }
}
for (const [i, x] of visible.entries()) {
  await page
    .locator(".row")
    .nth(i)
    .evaluate((e) => e.click());
  const d = details[x.name];
  assert.equal(
    await page.locator(".itemInfo p").first().innerText(),
    d.summary,
  );
  assert.equal(
    await page.locator(".power").count(),
    Number(!!d.active) + Number(!!d.passive),
  );
  assert.equal(
    await page.locator(".statGrid div").count(),
    Object.keys(d.stats).length,
  );
}
await page.setViewportSize({ width: 375, height: 800 });
await page.locator("section input").fill("blink");
await page.locator("select").selectOption("low");
await page.locator(".row").filter({ hasText: "Arcane Blink" }).click();
assert.match(await page.locator(".metrics").innerText(), /1400/);
assert.equal(
  await page.evaluate(() => document.documentElement.scrollWidth),
  375,
);
console.log("All sorts and visible detail panels passed");
await browser.close();
