import "server-only";
import { createClient } from "@supabase/supabase-js";
import { cache } from "react";
import categories from "./categories.json";
import type { Catalog, Product } from "./model";
import { authorized } from "./admin";
export { authorized };
export function database(admin = false) {
  const key = admin
    ? process.env.SUPABASE_SERVICE_ROLE_KEY
    : process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!key || !process.env.SUPABASE_URL)
    throw Error("Supabase configuration missing");
  return createClient(process.env.SUPABASE_URL, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (url, init) => fetch(url, { ...init, cache: "no-store" }),
    },
  });
}
function preview(): Catalog {
  const names = [
    "Meera Emerald Jhumkas",
    "Gulab Silk Saree",
    "Sage Anarkali",
    "Gold Finish Bangles",
    "German Silver Necklace",
    "Lotus Diya",
    "Pearl Blossom Clip",
    "Indigo Cotton Kurti",
    "Ruby Kundan Necklace",
  ];
  return {
    categories,
    preview: true,
    products: categories.map((c, i) => {
      const price = [895, 3499, 1890, 599, 799, 450, 295, 980, 4899][i];
      return {
        id: "00000000-0000-4000-8000-00000000000" + i,
        name: names[i],
        sku: "VSR00" + (i + 1),
        slug: names[i].toLowerCase().replaceAll(" ", "-") + "-vsr00" + (i + 1),
        description: c.description + ". Sample listing for storefront preview.",
        category_id: c.id,
        subcategory_id: c.subcategories[[2, 0, 3, 0, 0, 3, 0, 2, 0][i]].id,
        price,
        original: price + 300,
        stock: i === 7 ? 0 : 3,
        featured: i < 4,
        is_new: i % 2 === 0,
        trending: i > 3,
        published: true,
        active: true,
        available: true,
        created_at: new Date(1700000000000 - i * 86400000).toISOString(),
        images: [c.image, "/detail" + i + ".webp"],
      };
    }),
  };
}
export const catalog = cache(async (admin = false): Promise<Catalog> => {
  if (!process.env.SUPABASE_URL && !process.env.SUPABASE_PUBLISHABLE_KEY) {
    if (
      process.env.PREVIEW_CATALOG === "true" ||
      (process.env.NODE_ENV === "development" &&
        process.env.PREVIEW_CATALOG !== "false")
    )
      return preview();
    return { categories, products: [], preview: false };
  }
  const db = database(admin && (await authorized()));
  const groups = await db
    .from("categories")
    .select("*,subcategories(id,name)")
    .order("id");
  if (groups.error) throw Error(groups.error.message);
  const products: Product[] = [];
  for (let start = 0; ; start += 500) {
    const { data, error } = await db
      .from("products")
      .select("*,product_images(position,path),featured_collections(position)")
      .order("created_at", { ascending: false })
      .order("id")
      .range(start, start + 499);
    if (error) throw Error(error.message);
    for (const { product_images, featured_collections, ...p } of data) {
      const images = product_images
        .sort(
          (a: { position: number }, b: { position: number }) =>
            a.position - b.position,
        )
        .map(
          ({ path }: { path: string }) =>
            db.storage.from("catalog").getPublicUrl(path).data.publicUrl,
        );
      products.push({
        ...p,
        featured: p.featured || !!featured_collections,
        images: images.length ? images : ["/hero.webp"],
      } as Product);
    }
    if (data.length < 500) break;
  }
  return { categories: groups.data, products, preview: false };
});
