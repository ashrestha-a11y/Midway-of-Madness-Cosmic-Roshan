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
await page.getByText("All items", { exact: true }).click();
const rows = page.locator(".row");

const verify = async () =>
  page.evaluate(async () => {
    const imgs = [...document.images];
    await Promise.all(imgs.map((i) => i.decode()));
    if (imgs.some((i) => !i.naturalWidth || i.hidden))
      throw Error("Missing icon");
    return document.querySelectorAll(".part img").length;
  });
await verify();
assert.equal(await page.locator("nav img").count(), 31);
let count = 0;
for (let i = 0; i < visible.length; i++) {
  await rows.nth(i).evaluate((e) => e.click());
  const x = visible[i];
  assert.equal(await page.locator(".title h2").innerText(), x.name);
  const n = await verify();
  assert.equal(n, x.r ? x.r.split(/ \+ |\//).length : 0, x.name);
  count += n;
}
console.log(
  "Verified visible entries, 31 portraits and",
  count,
  "recipe component appearances",
);
await browser.close();
