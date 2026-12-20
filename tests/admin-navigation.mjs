import { chromium } from "playwright";
import assert from "node:assert/strict";
const base = process.env.BASE_URL || "https://vsrcollective.netlify.app";
const browser = await chromium.launch({ channel: "msedge" });
try {
  for (const width of [1440, 375]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    page.setDefaultTimeout(35000);
    await page.goto(base, { waitUntil: "domcontentloaded" });
    await page.locator("main[data-ready=true]").waitFor();
    if (width < 1050) await page.getByRole("button", { name: "Menu" }).click();
    const link = page.locator(
      width < 1050 ? 'nav a[href="/admin"]' : '.announcement a[href="/admin"]',
    );
    await link.waitFor();
    assert(await page.locator('footer a[href="/admin"]').isVisible());
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await link.click();
    await page.waitForURL(base + "/admin");
    await page.getByRole("button", { name: "Continue with Google" }).waitFor();
    console.log(width, "Admin login opens on", page.url());
    await page.close();
  }
} finally {
  await browser.close();
}
