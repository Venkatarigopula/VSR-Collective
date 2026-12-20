import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "msedge" });
try {
  for (const width of [390, 1440]) {
    const p = await b.newPage({ viewport: { width, height: 900 } });
    p.setDefaultTimeout(25000);
    p.on("pageerror", (e) => console.log(e.message));
    await p.goto("http://127.0.0.1:3123", { waitUntil: "domcontentloaded" });
    await p.locator("main[data-ready=true] .slideNav").waitFor();
    if (width === 390)
      await p
        .getByText("Premium Handloom", { exact: false })
        .first()
        .waitFor({ timeout: 12000 });
    await p.getByLabel("Pause slideshow").click();
    for (const i of [0, 2, 3, 4, 5, 1]) {
      await p.locator(".dot").nth(i).click();
      await p.waitForTimeout(900);
      await p.waitForFunction(
        () =>
          document.querySelector(".hero img:last-of-type")?.naturalWidth > 0,
      );
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
    await p
      .locator(".hero")
      .screenshot({
        path: "handloom" + width + ".png",
        animations: "disabled",
      });
    await p.getByRole("link",{name:"Explore Sarees"}).click();
    await p
      .locator(".banner h1")
      .filter({ hasText: "Premium Handloom Sarees" })
      .waitFor();
    await p.goto("http://127.0.0.1:3123/shop", {
      waitUntil: "domcontentloaded",
    });
    const card = p.locator("main[data-ready=true] .product").first();
    await card.getByText("Add to Cart").click();
    await card.getByLabel("Increase quantity").click();
    await card.getByText("2 in cart").waitFor();
    await p.reload({ waitUntil: "domcontentloaded" });
    await card.getByText("2 in cart").waitFor();
    await card.getByLabel("Decrease quantity").click();
    await card.getByLabel("Remove from cart").click();
    await card.getByText("Add to Cart").waitFor();
    console.log(width, "passed");
    await p.close();
  }
} finally {
  await b.close();
}
