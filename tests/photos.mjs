import { photo } from "../lib/photo.ts";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import sharp from "sharp";
const input = readFileSync("public/0.webp");
const output = await photo(
  new File([input], "test.webp", { type: "image/webp" }),
);
assert.equal((await sharp(output).metadata()).format, "webp");
for (const [contents, type] of [
  [input, "image/jpeg"],
  ["invalid", "image/webp"],
  [Buffer.alloc(4000001), "image/png"],
])
  await assert.rejects(photo(new File([contents], "bad", { type })));
console.log("Image validation passed");
