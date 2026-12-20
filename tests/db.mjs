import { PGlite } from "@electric-sql/pglite";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const db = new PGlite();
await db.exec(
  "create role anon;create role authenticated;create role service_role bypassrls;create schema storage; create table storage.buckets(id text,name text,public boolean,file_size_limit int,allowed_mime_types text[]);",
);
for (const file of ["001_catalog", "002_save","003_handloom"])
  await db.exec(readFileSync("supabase/migrations/" + file + ".sql", "utf8"));
const first = async (sql) => (await db.query(sql)).rows[0];
assert.equal((await first("select count(*) from subcategories")).count, 44);
await db.exec("set role service_role");
const row = {
  name: "Test",
  sku: "CODE",
  slug: "test",
  price: 110,
  stock: 2,
  description: "Test product",
  available: true,
  active: true,
  featured: true,
  is_new: true,
  trending: false,
  published: false,
  category_id: 1,
  subcategory_id: 1,
};
const save = () =>
  db.query("select save_product($1::jsonb,$2::text[])", [
    JSON.stringify(row),
    ["test.webp", "other.webp"],
  ]);
await save();
row.id = (await first("select id from products")).id;
for (const role of ["anon", "authenticated"]) {
  await db.exec("set role " + role);
  for (const table of ["products", "product_images", "featured_collections"])
    assert.equal(await first("select * from " + table), undefined);
  await assert.rejects(save(), /permission denied/);
  await assert.rejects(
    db.exec("update products set published=true"),
    /permission denied/,
  );
}
await db.exec("set role service_role");
row.published = true;
await save();
await db.exec("set role anon");
assert.equal((await first("select sku from products")).sku, "CODE");
assert.equal((await first("select count(*) from product_images")).count, 2);
await db.close();
console.log("PostgreSQL checks passed");
