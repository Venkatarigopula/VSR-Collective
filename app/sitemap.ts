import { catalog } from "@/lib/db";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  const { categories, products, preview } = await catalog();
  return [
    "",
    "shop",
    "about",
    "contact",
    "new-arrivals",
    "featured",
    "categories",
    ...categories.map((c) => "categories/" + c.slug),
    ...(preview ? [] : products.map((p) => "product/" + p.slug)),
  ].map((path) => ({
    url: (process.env.SITE_URL || "http://localhost:3000") + "/" + path,
  }));
}
