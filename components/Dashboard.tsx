"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Catalog, limit, money } from "@/lib/model";
import { flags, validate } from "@/lib/validation";
export default function Dashboard({
  data,
  locked,
}: {
  data: Catalog;
  locked: boolean;
}) {
  const router = useRouter();
  const editor = useRef<HTMLFormElement>(null);
  const [revision, nextForm] = useState(0);
  useEffect(() => {
    if (!revision) return;
    editor.current
      ?.querySelector<HTMLInputElement>('input[name="name"]')
      ?.focus({ preventScroll: true });
    editor.current?.scrollIntoView({ block: "start" });
    const timer = setTimeout(
      () =>
        say((message) =>
          message.endsWith("saved.") ||
          message.startsWith("Product saved.") ||
          message === "Saved."
            ? ""
            : message,
        ),
      3500,
    );
    return () => clearTimeout(timer);
  }, [revision]);
  const { categories, products } = data;
  const [kind, tab] = useState("products"),
    [key, edit] = useState(""),
    [parent, choose] = useState(categories[0]?.id),
    [progress, set] = useState<number | null>(null),
    [notice, say] = useState("");
  const product = kind === "products",
    category = kind === "categories";
  const subs = categories.flatMap((c) =>
    c.subcategories.map((s) => ({ ...s, category_id: c.id })),
  );
  const rows = product ? products : category ? categories : subs;
  const current = rows.find((r) => String(r.id) === key);
  const p = product ? products.find((v) => v.id === key) : undefined;
  const count = products.filter(limit).length;
  function reset() {
    edit("");
    choose(categories[0]?.id);
  }
  function submit(form: FormData) {
    if (progress !== null) return;
    say("");
    try {
      validate(form);
    } catch {
      return say(
        "Invalid values. Check name, description, SKU, stock and original price.",
      );
    }
    if (
      form
        .getAll("images")
        .reduce((n, f) => n + (typeof f === "string" ? 0 : f.size), 0) > 4000000
    )
      return say("Images must total 4 MB or less.");
    if (locked) return say("Writes are locked. No changes were made.");
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin");
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) set(Math.round((100 * e.loaded) / e.total));
    };
    xhr.responseType = "json";
    xhr.onloadend = () => {
      set(null);
      if (xhr.status === 200 && xhr.response?.ok) {
        const deleting = form.get("action") === "delete";
        say(
          deleting
            ? "Deleted."
            : key
              ? "Changes saved."
              : product
                ? "Product saved. Ready for the next product."
                : "Saved.",
        );
        if (!deleting || form.get("id") === key) {
          reset();
          nextForm((n) => n + 1);
        }
        router.refresh();
      } else say(xhr.response?.error || "Request failed.");
    };
    set(0);
    xhr.send(form);
  }
  const label = product ? "product" : category ? "category" : "subcategory";
  return (
    <section className="wrap">
      <h1>Dashboard</h1>
      {locked && (
        <p>
          Read only · Showing {data.preview ? "sample" : "published"} products.
          Admin writes are locked until authentication is connected.
        </p>
      )}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          "Total products",
          "Total categories",
          "Available",
          "Out of stock",
        ].map((t, i) => (
          <div className="card p-4" key={t}>
            {t}
            <h3>
              {
                [
                  products.length,
                  categories.length,
                  count,
                  products.length - count,
                ][i]
              }
            </h3>
          </div>
        ))}
      </div>
      <div className="actions">
        {["products", "categories", "subcategories"].map((k) => (
          <button
            key={k}
            disabled={progress !== null}
            className={k === kind ? "btn" : "btn outlineBtn"}
            onClick={() => {
              tab(k);
              reset();
              say("");
            }}
          >
            {k}
          </button>
        ))}
      </div>
      <div className="grid lg:grid-cols-2 gap-8">
        <div>
          <h3>{product ? "Recent products" : "Manage " + kind}</h3>
          {rows.map((r) => (
            <div className="line" key={r.id}>
              <span>
                {r.name}{" "}
                {"sku" in r
                  ? r.sku + " · " + money(r.price) + " · " + r.stock + " units"
                  : "category_id" in r
                    ? " · " +
                      categories.find((c) => c.id === r.category_id)?.name
                    : ""}
              </span>
              <button
                disabled={progress !== null}
                onClick={() => {
                  edit(String(r.id));
                  if ("category_id" in r) choose(r.category_id);
                  document
                    .getElementById("editor")
                    ?.scrollIntoView({ block: "center" });
                }}
              >
                Edit
              </button>
              <button
                disabled={progress !== null}
                onClick={() => {
                  if (confirm("Delete " + r.name + "?")) {
                    const form = new FormData();
                    form.set("kind", kind);
                    form.set("id", String(r.id));
                    form.set("action", "delete");
                    submit(form);
                  }
                }}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
        <div className="min-w-0">
          <form
            id="editor"
            ref={editor}
            className="scroll-mt-28"
            key={kind + key + ":" + revision}
            onSubmit={(e) => {
              e.preventDefault();
              submit(new FormData(e.currentTarget));
            }}
          >
            <fieldset className="contents" disabled={progress !== null}>
              <h3>
                {key ? "Edit" : "Add"} {label}
              </h3>
              <input type="hidden" name="kind" value={kind} />
              <input type="hidden" name="action" value="save" />
              <input type="hidden" name="id" value={key} />
              <label>
                Name
                <input
                  name="name"
                  required
                  minLength={2}
                  maxLength={120}
                  defaultValue={current?.name}
                />
              </label>
              {!category && (
                <label>
                  Category
                  <select
                    name="category_id"
                    required
                    value={parent || ""}
                    onChange={(e) => choose(+e.target.value)}
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {product && (
                <>
                  <label>
                    Subcategory
                    <select
                      required
                      name="subcategory_id"
                      key={parent}
                      defaultValue={p?.subcategory_id}
                    >
                      {subs
                        .filter((s) => s.category_id === parent)
                        .map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                    </select>
                  </label>
                  <label>
                    Product code
                    <input
                      name="sku"
                      required
                      pattern="[A-Za-z0-9\-]{2,36}"
                      defaultValue={p?.sku}
                    />
                  </label>
                  {(["price", "original", "stock"] as const).map((k, i) => (
                    <label key={k}>
                      {["Selling price", "Original price", "Stock quantity"][i]}
                      <input
                        type="number"
                        name={k}
                        required={i !== 1}
                        min={i === 2 ? 0 : 0.01}
                        step={i === 2 ? 1 : 0.01}
                        defaultValue={p?.[k] ?? ""}
                      />
                    </label>
                  ))}
                  <div className="grid grid-cols-2">
                    {flags.map((k) => (
                      <label key={k}>
                        <input
                          type="checkbox"
                          name={k}
                          defaultChecked={
                            p ? p[k] : ["active", "available"].includes(k)
                          }
                        />{" "}
                        {k === "is_new" ? "New arrival" : k}
                      </label>
                    ))}
                  </div>
                </>
              )}
              {(product || category) && (
                <>
                  <label>
                    Description
                    <textarea
                      name="description"
                      required
                      minLength={3}
                      maxLength={3000}
                      defaultValue={
                        current && "description" in current
                          ? current.description
                          : ""
                      }
                    />
                  </label>
                  <label>
                    {product
                      ? (key ? "Replace gallery" : "Product photos") +
                        " · first image is main · up to 8"
                      : "Category image"}{" "}
                    · 4 MB total
                    <input
                      type="file"
                      name="images"
                      required={!key}
                      multiple={product}
                      accept="image/jpeg,image/png,image/webp"
                    />
                  </label>
                </>
              )}
              {progress !== null && <progress max="100" value={progress} />}
              <button className="btn" disabled={progress !== null}>
                Save {label}
              </button>
              {key && (
                <button type="button" onClick={reset}>
                  Cancel edit
                </button>
              )}
            </fieldset>
          </form>
        </div>
      </div>
      {notice && (
        <button role="status" className="toast" onClick={() => say("")}>
          {notice} ×
        </button>
      )}
    </section>
  );
}
