import { spawn } from "node:child_process";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { setTimeout as pause } from "node:timers/promises";
const base = "http://127.0.0.1:3189";
const node = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "start",
    "--hostname",
    "127.0.0.1",
    "-p",
    "3189",
  ],
  {
    windowsHide: true,
    env: {
      ...process.env,
      PREVIEW_CATALOG: "false",
      SUPABASE_URL: "",
      SUPABASE_PUBLISHABLE_KEY: "",
    },
  },
);
let browser;
try {
  for (let i = 0; i < 30; i++) {
    if (node.exitCode !== null) throw Error("Server did not start");
    try {
      if ((await fetch(base)).ok) break;
    } catch {}
    await pause(350);
  }
  browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "msedge",
  });
  const p = await browser.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(-180));
  });
  for (const width of [320, 1024, 1100]) {
    await p.setViewportSize({ width, height: 830 });
    await p.goto(base, { waitUntil: "domcontentloaded" });
    await p.locator("main[data-ready=true]").waitFor();
    await pause(1100);
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    assert.equal(await p.locator(".product").count(), 0);
    assert.equal(
      await p.locator(".hero h1").evaluate((e) => getComputedStyle(e).opacity),
      "1",
    );
    assert(await p.locator(".hero img").evaluate((e) => e.naturalWidth > 0));
    await p.getByRole("button", { name: "Next categories" }).click();
    await pause(650);
    assert(await p.locator(".rail").evaluate((e) => e.scrollLeft > 0));
  }
  assert.equal((await p.request.post(base + "/api/admin")).status(), 403);
  assert.deepEqual(errors, []);
  console.log(
    "Production empty inventory, motion, responsive layout and admin lock passed",
  );
} finally {
  await browser?.close();
  node.kill();
}
