import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import catalog from "./catalog.json" with { type: "json" };
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const page = await browser.newPage();
await page.route("https://**", (r) => r.abort());
await page.goto("http://127.0.0.1:4173/");
await page.getByText("All items", { exact: true }).click();
page.setDefaultTimeout(3000)
const box=page.locator('.recipeTree')
const hover=async n=>{await page.mouse.move(1,1);await page.locator('.row[data-tree="'+n+'"]').evaluate(el=>el.scrollIntoView({block:"center"}));await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));await page.locator('.row[data-tree="'+n+'"]').hover();await box.locator('.treeRoot').filter({hasText:n}).waitFor()}
await hover("Aghanim's Shard")
assert.equal(await box.locator('.treeLine,svg,.treeNode').count(),0)
await hover('Blink Dagger')
assert.equal(await box.locator('.treeNode').count(),3)
assert.equal(await box.locator('svg').count(),1)
assert.doesNotMatch(await box.innerText(),/builds from|builds into/i)
await hover('Crimson Guard')
assert.deepEqual(await box.locator('.treePrice').allTextContents(),['9,425 g','1,700 g','425 g','975 g','625 g'])
assert(await box.locator('.treePrice').evaluateAll(nodes=>nodes.every(n=>getComputedStyle(n).color==='rgb(255, 209, 107)')))
await hover('Penta-Edged Sword')
assert.deepEqual(await box.locator('.treePrice').allTextContents(),['600 g','1,000 g','3,400 g','1,500 g'])
await hover('Vambrace')
assert.match(await box.innerText(),/Treads of Ermacor/)
await box.getByText('Route 3').click()
assert.match(await box.innerText(),/Wraith Band ×2/)
assert.match(await box.innerText(),/1,010 g/)
await box.getByText('Apex',{exact:true}).click()
assert.equal(await page.locator('.title h2').innerText(),'Apex')
await hover('Trident')
await box.getByText('Route 4').click()
assert.match(await box.innerText(),/Yasha and Kaya/)
await page.keyboard.press('Escape')
await box.waitFor({state:'hidden'})
await hover('Timeless Relic')
assert.equal(await box.locator(".treeLine").count(),1)
await page.keyboard.press('Escape')
await page.locator('.row[data-tree="Kaya"]').focus()
await box.locator('.treeRoot').filter({hasText:'Kaya'}).waitFor()
await page.keyboard.press('Escape')
const m=await browser.newPage({viewport:{width:375,height:770},hasTouch:true,isMobile:true})
m.setDefaultTimeout(3000)
await m.goto(page.url())
await m.locator('.treeOpen').tap()
await m.locator('.recipeTree').waitFor()
assert(await m.locator('.recipeTree').evaluate(e=>e.getBoundingClientRect().right<=innerWidth&&e.scrollWidth<=e.clientWidth))
await m.locator('.closeTree').tap()
await m.locator('.recipeTree').waitFor({state:'hidden'})
console.log('recipe tree passed')
await browser.close()
