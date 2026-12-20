import assert from "node:assert/strict";
const base = process.env.BASE_URL || "http://127.0.0.1:3123";
const post = (path, body) =>
  fetch(base + path, {
    method: "POST",
    headers: { origin: base, "content-type": "application/json" },
    body: JSON.stringify(body),
  });
const item = {
  id: "00000000-0000-4000-8000-000000000000",
  sku: "VSR001",
  price: 895,
  q: 2,
};
const verify = (body) => post("/api/checkout", body);
const valid = await verify([item]);
assert.equal(valid.status, 200);
const url = new URL((await valid.json()).url);
assert.equal(url.origin, "https://wa.me");
assert.equal(url.pathname, "/919739749971");
assert(url.searchParams.get("text").includes("Total Amount: ₹1,790"));
for (const patch of [
  { price: 1 },
  { q: 4 },
  { sku: "MISSING" },
  { id: "00000000-0000-4000-8000-000000000099" },
])
  assert.equal((await verify([{ ...item, ...patch }])).status, 409);
for (const body of [
  [],
  [item, item],
  [{ ...item, q: 0 }],
  [{ ...item, q: 1.5 }],
])
  assert.equal((await verify(body)).status, 400);
for (const path of ["/api/admin/session", "/api/admin"])
  assert.equal((await post(path, {})).status, 403);
console.log("Checkout, stock, price, duplicate and admin lock checks passed");
