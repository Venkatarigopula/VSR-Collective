import { authorized, database } from "@/lib/db";
import { validate } from "@/lib/validation";
import { photo } from "@/lib/photo";
export async function POST(req: Request) {
  const fail = (error: string, status = 400) =>
    Response.json({ error }, { status });
  if (!(await authorized()))
    return fail("Sign in with an approved admin account to save changes.", 403);
  if (req.headers.get("origin") !== new URL(process.env.SITE_URL!).origin)
    return fail("Invalid origin", 403);
  const size = Number(req.headers.get("content-length"));
  if (!size || size > 4200000)
    return fail("Maximum request size is 4.2 MB.", 413);
  const db = database(true),
    bucket = db.storage.from("catalog"),
    paths: string[] = [];
  let obsolete: string[] = [];
  try {
    const form = await req.formData();
    const { kind, key, action, row } = validate(form);
    if (action === "delete") {
      if (kind === "products") {
        const { data, error } = await db
          .from("product_images")
          .select("path")
          .eq("product_id", key);
        if (error) throw error;
        obsolete = data.map((i) => i.path);
      }
      const { error } = await db
        .from(kind)
        .delete()
        .eq("id", key)
        .select("id")
        .single();
      if (error) throw error;
    } else {
      const files = form
        .getAll("images")
        .filter((v): v is File => v instanceof File && !!v.size);
      if (
        files.length >
          (kind === "products" ? 8 : kind === "categories" ? 1 : 0) ||
        (!key && kind !== "subcategories" && !files.length)
      )
        throw Error();
      for (const file of files) {
        const body = await photo(file),
          path = crypto.randomUUID() + ".webp";
        const { error } = await bucket.upload(path, body, {
          contentType: "image/webp",
        });
        if (error) throw error;
        paths.push(path);
      }
      if (kind === "products") {
        const { data, error } = await db.rpc("save_product", {
          record_data: { ...row, id: key },
          photos: paths,
        });
        if (error) throw error;
        obsolete = data || [];
      } else {
        const payload: Record<string, unknown> = paths.length
          ? { ...row, image: bucket.getPublicUrl(paths[0]).data.publicUrl }
          : row!;
        const { error } = await (
          key
            ? db.from(kind).update(payload).eq("id", key)
            : db.from(kind).insert(payload)
        )
          .select("id")
          .single();
        if (error) throw error;
      }
    }
  } catch {
    if (paths.length) await bucket.remove(paths);
    return fail(
      "Could not save. Check required fields, unique codes, image format and category dependencies.",
    );
  }
  if (obsolete.length) await bucket.remove(obsolete);
  return Response.json({ ok: true });
}
