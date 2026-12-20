import { chromium } from "playwright";
import assert from "node:assert/strict";
const base = process.env.BASE_URL || "http://127.0.0.1:3123";
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
});
try {
  const errors = [];
  for (const width of [1440, 375, 768]) {
    const p = await browser.newPage({
      viewport: { width, height: 900 },
      reducedMotion: width === 768 ? "reduce" : "no-preference",
    });
    p.setDefaultTimeout(12000);
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error")
        errors.push(m.location().url + " " + m.text().slice(-360));
    });
    async function check() {
      await p.locator("main[data-ready=true]").waitFor();
      await p.waitForTimeout(500);
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        p.url() + " overflows " + width,
      );
    }
    async function go(url) {
      const res = await p.goto(base + url, {
        timeout: 60000,
        waitUntil: "domcontentloaded",
      });
      assert.equal(res.status(), 200);
      await check();
      console.log(width, url);
    }
    const click = (name) =>
      p.getByRole("button", { name, exact: true }).first().click();
    await go("/");
    if (width === 375)
      await p.screenshot({
        path: "mobile.png",
        animations: "disabled",
        timeout: 40000,
      });
    if (width <= 1050) await click("Menu");
    await click("Categories");
    await p.locator("aside a").nth(1).click();
    await p.waitForURL("**/categories/jewellery");
    await check();
    await click("Bangles");
    await p.getByText("0 products", { exact: true }).waitFor();
    await click("Earrings");
    await p.locator(".product a").first().click();
    await p.waitForURL("**/product/**");
    await check();
    await click("View 2");
    await click("Zoom");
    await click("Close");
    await click("Increase");
    await click("Add to Cart");
    await p.getByLabel("Cart, 2 items").click();
    await p.waitForURL("**/cart");
    await p.reload({ waitUntil: "domcontentloaded" });
    await check();
    await p.getByText("₹1,790", { exact: true }).first().waitFor();
    await click("Increase");
    assert(await p.getByLabel("Increase").isDisabled());
    await click("Decrease");
    await go("/shop");
    const search = p.getByLabel("Search products");
    await search.fill("vsr004");
    await p.getByText("Gold Finish Bangles").first().waitFor();
    assert.equal(await p.locator(".product").count(), 1);
    await click("Add to Cart");
    await search.fill("German Silver");
    await p.getByText("German Silver Necklace").first().waitFor();
    assert.equal(await p.locator(".product").count(), 1);
    await search.fill("");
    await p.getByLabel("Sort", { exact: true }).selectOption("low");
    assert.equal(
      await p.locator(".product h3").first().innerText(),
      "Pearl Blossom Clip",
    );
    await click("Load more");
    assert.equal(await p.locator(".product").count(), 9);
    await go("/cart");
    const href = new URL(
      await p.locator("main a[href*=wa]").getAttribute("href"),
    );
    assert.equal(href.pathname, "/919739749971");
    for (const s of [
      "VSR001",
      "VSR004",
      "Quantity: 2",
      "Subtotal: ₹1,790",
      "Total Amount: ₹2,389",
    ])
      assert(href.searchParams.get("text").includes(s), s);
    await click("Remove");
    await click("Clear cart");
    await p.getByText("Your cart is empty.").waitFor();
    await go("/admin");
    assert.equal(
      await p.locator("form").evaluate((f) => f.checkValidity()),
      false,
    );
    await click("Edit");
    await click("Save product");
    await p.getByRole("status").filter({ hasText: "locked" }).waitFor();
    assert.equal((await p.request.post(base + "/api/admin")).status(), 403);
    for (const path of [
      "contact",
      "about",
      "categories",
      "featured",
      "new-arrivals",
    ])
      await go("/" + path);
    await p.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
