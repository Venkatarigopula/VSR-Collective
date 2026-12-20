import { z } from "zod";
export const flags = [
  "available",
  "active",
  "published",
  "featured",
  "is_new",
  "trending",
] as const;
const name = z.string().trim().min(2).max(120);
const id = z.coerce.number().int().positive();
const price = z.coerce.number().positive().max(99999999.99).multipleOf(0.01);
const description = z.string().trim().min(3).max(3000);
const uuid = z.string().uuid();
const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
export function validate(form: FormData) {
  const values = Object.fromEntries(form);
  const kind = z
    .enum(["categories", "subcategories", "products"])
    .parse(values.kind);
  const action = z.enum(["save", "delete"]).parse(values.action);
  const key = values.id
    ? (kind === "products" ? uuid : id).parse(values.id)
    : undefined;
  if (action === "delete") {
    if (!key) throw Error();
    return { kind, key, action };
  }
  const title = name.parse(values.name);
  if (kind === "subcategories")
    return {
      kind,
      key,
      action,
      row: { name: title, category_id: id.parse(values.category_id) },
    };
  if (!slug(title)) throw Error();
  if (kind === "categories")
    return {
      kind,
      key,
      action,
      row: {
        name: title,
        description: description.parse(values.description),
        slug: slug(title),
      },
    };
  const p = z
    .object({
      sku: z
        .string()
        .trim()
        .regex(/^[a-zA-Z0-9-]{2,36}$/),
      price,
      original: price.nullish(),
      stock: z.coerce.number().int().min(0).max(1000000),
      description,
      category_id: id,
      subcategory_id: id,
    })
    .parse({ ...values, original: values.original || null });
  if ((p.original && p.original < p.price) || !values.stock) throw Error();
  return {
    kind,
    key,
    action,
    row: {
      ...p,
      name: title,
      slug: slug(title + "-" + p.sku),
      ...Object.fromEntries(flags.map((f) => [f, form.has(f)])),
    },
  };
}
