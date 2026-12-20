import assert from "node:assert/strict";
const url = process.env.BASE_URL || "http://127.0.0.1:3123";
const seen = new Set();
for (const root of [
  "/",
  "/categories",
  "/shop",
  "/featured",
  "/new-arrivals",
  "/categories/jewellery",
  "/sitemap.xml",
  "/robots.txt",
]) {
  const res = await fetch(url + root);
  assert.equal(res.status, 200, root);
  const text = await res.text();
  for (const [, path] of text.matchAll(
    /href="(\/(?:product|categories)\/[^"]+)"/g,
  ))
    seen.add(path);
}
for (const path of seen) {
  const res = await fetch(url + path);
  const body = await res.text();
  assert.equal(res.status, 200, path);
  assert(body.includes("<h1>") && !body.includes("<h1>404"), path);
}
assert.equal(seen.size, 18);
console.log("All nine product and nine category routes passed");
