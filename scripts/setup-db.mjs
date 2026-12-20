import { Client } from "pg";
import { readFileSync } from "node:fs";
import { stdin } from "node:process";
const [ref, host] = process.argv.slice(2);
if (
  !/^[a-z]{20}$/.test(ref) ||
  !/^aws-\d+-eu-west-1\.pooler\.supabase\.com$/.test(host)
)
  throw Error("Check the project reference and Ireland session pooler host");
if (!stdin.isTTY) throw Error("Interactive terminal required");
stdin.setRawMode(true);
process.stdout.write("Database password (hidden): ");
let password = "";
for await (const chunk of stdin) {
  const chars = chunk.toString();
  if (chars.includes("\x03")) process.exit(1);
  for (const c of chars) {
    if (c === "\b" || c === "\x7f") password = password.slice(0, -1);
    else if (c >= " ") password += c;
  }
  if (/[\r\n]/.test(chars)) break;
}
console.log();
const db = new Client({
  user: "postgres." + ref,
  password,
  host,
  port: 5432,
  database: "postgres",
  ssl: {
    rejectUnauthorized: true,
    ca: readFileSync("scripts/prod-ca.crt", "utf8"),
  },
  connectionTimeoutMillis: 10000,
});
try {
  await db.connect();
  const { rows } = await db.query(
    "select tablename from pg_tables where schemaname='public'",
  );
  console.log("Connected. Public table count:", rows.length);
  if (!rows.length && process.argv.includes("--apply")) {
    await db.query("begin");
    for (const name of ["001_catalog", "002_save","003_handloom"]) {
      const sql = readFileSync(
        "supabase/migrations/" + name + ".sql",
        "utf8",
      ).trim();
      await db.query(sql.replace(/^begin;/i, "").replace(/commit;$/i, ""));
    }
    await db.query("commit");
    console.log("Both migrations committed");
  }
  console.log(
    (
      await db.query(
        "select (select count(*) from categories) categories,(select count(*) from subcategories) subcategories,(select count(*) from products) products,(select count(*) from storage.buckets where id='catalog') buckets,(select count(*) from pg_tables where schemaname='public' and rowsecurity) protected_tables",
      )
    ).rows,
  );
  await db.query("begin");
  const sample = {
    name: "Verification only",
    sku: "CHECK-" + Date.now(),
    slug: "verification-" + Date.now(),
    price: 299,
    stock: 1,
    description: "Transaction test",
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
    db.query("select public.save_product($1::jsonb,$2::text[])", [
      JSON.stringify(sample),
      [sample.slug + ".webp"],
    ]);
  await db.query("set local role service_role");
  await save();
  sample.id = (
    await db.query("select id from products where sku=$1", [sample.sku])
  ).rows[0].id;
  await db.query("set local role anon");
  const visible = async () =>
    (await db.query("select id from products where id=$1", [sample.id]))
      .rowCount;
  if (await visible()) throw Error("Draft visibility failed");
  await db.query("set local role service_role");
  sample.published = true;
  await save();
  await db.query("set local role anon");
  if ((await visible()) !== 1) throw Error("Published visibility failed");
  console.log(
    "Draft and published visibility checks passed in isolated transaction",
  );
  console.log(
    "Anonymous privileges:",
    (
      await db.query(
        "select has_table_privilege('public.products','select') as read,has_table_privilege('public.products','insert') as write,has_function_privilege('public.save_product(jsonb,text[])','execute') as rpc",
      )
    ).rows,
  );
  await db.query("rollback");
  console.log(
    "Test records remaining:",
    (await db.query("select id from products where id=$1", [sample.id]))
      .rowCount,
  );
} catch (e) {
  console.error(e.code, e.message.replaceAll(password, "[hidden]"));
  process.exitCode = 1;
} finally {
  await db.end();
}
