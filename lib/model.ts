import type categories from "./categories.json";
export type Category = (typeof categories)[number];
export type Product = {
  id: string;
  name: string;
  sku: string;
  slug: string;
  description: string;
  category_id: number;
  subcategory_id: number;
  price: number;
  original: number | null;
  stock: number;
  featured: boolean;
  is_new: boolean;
  trending: boolean;
  published: boolean;
  active: boolean;
  available: boolean;
  created_at: string;
  images: string[];
};
export type Catalog = {
  categories: Category[];
  products: Product[];
  preview: boolean;
};
export const money = (price: number) =>
  "₹" + price.toLocaleString("en-IN", { maximumFractionDigits: 2 });
export const limit = (p: Product) =>
  p.available && p.active && p.published ? p.stock : 0;
export type Line = { p: Product; q: number };
export const total = (lines: Line[]) =>
  lines.reduce((sum, { p, q }) => sum + Math.round(p.price * 100) * q, 0) / 100;
export const chat = "https://wa.me/919739749971";
export function checkout(lines: Line[]) {
  return (
    chat +
    "?text=" +
    encodeURIComponent(
      [
        "Hello VSR COLLECTIVE!",
        "I would like to enquire about these products:",
        ...lines.map(({ p, q }, i) =>
          [
            i + 1 + ". " + p.name,
            "Product Code: " + p.sku,
            "Price: " + money(p.price),
            "Quantity: " + q,
            "Subtotal: " + money(p.price * q),
          ].join("\n"),
        ),
        "-------------------------\nTotal Amount: " +
          money(total(lines)) +
          "\n-------------------------",
        "Please contact me regarding availability and delivery.",
        "Thank you!",
      ].join("\n\n"),
    )
  );
}
