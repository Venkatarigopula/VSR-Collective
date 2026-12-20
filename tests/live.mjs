import assert from "node:assert/strict";
import { chromium } from "playwright";
const site = "https://vsrcollective.netlify.app";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  p.setDefaultTimeout(35000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.name));
  for (const path of ["/", "/shop", "/admin"]) {
    const r = await p.goto(site + path, {
      waitUntil: "domcontentloaded",
      timeout: 60000,
    });
    console.log(path, r.status());
    assert.equal(r.status(), 200);
    await p.locator("main[data-ready=true]").waitFor();
    if (path === "/") await p.locator(".hero h1").waitFor();
    if (path === "/shop") {
      const card = p.locator(".product").first();
      await card.waitFor();
      console.log("products", await p.locator(".product").count());
      await p.waitForFunction(
        () => document.querySelector(".product img")?.naturalWidth > 0,
      );
      await card.getByText("Add to Cart").click();
      await card.getByLabel("Increase quantity").click();
      await card.getByText("2 in cart").waitFor();
      await p.locator('header a[href="/cart"]').click();
      await p.locator("main a[href*=wa]").waitFor();
      console.log("Cart verified");
    }
    if (path === "/admin")
      await p.getByRole("button", { name: "Continue with Google" }).waitFor();
  }
  assert.equal(
    (
      await p.request.post(site + "/api/admin", { headers: { Origin: site } })
    ).status(),
    403,
  );
  const google = await p.request.post(site + "/api/admin/google", {
    headers: { Origin: site },
    maxRedirects: 0,
  });
  assert.equal(
    new URL(google.headers().location).searchParams.get("redirect_to"),
    site + "/admin/google-callback",
  );
  for (const path of ["/sitemap.xml", "/robots.txt"]) {
    const res = await p.request.get(site + path);
    assert.equal(res.status(), 200);
    assert((await res.text()).includes(site));
  }
  assert.deepEqual(errors, []);
  console.log("Admin lock, OAuth start and SEO checks passed");
} finally {
  await browser.close();
}
