"use client";
import Hero from "./Hero";
import Link from "next/link";
import Image from "next/image";
import { useRef, useState } from "react";
import {
  ArrowRight,
  ArrowLeft,
  ShoppingBag,
  Flower2,
  Layers,
  Gem,
  Shirt,
  Crown,
  Sparkles,
  Sun,
  Heart,
  Headphones,
  MessageCircle,
  PackageCheck,
  PenTool,
  ZoomIn,
  X,
  Trash2,
} from "lucide-react";
import { motion } from "framer-motion";
import { Reveal, useShop } from "./Shell";
import { Enquiry } from "./Enquiry";
import { limit, Product, money, total } from "@/lib/model";
export function Title({ children }: { children: React.ReactNode }) {
  return (
    <h2>
      <span className="orn">✧</span>
      {children}
      <span className="orn">✧</span>
    </h2>
  );
}
export function Categories({ rail = false }) {
  const { categories } = useShop(),
    ref = useRef<HTMLDivElement>(null);
  function slide(dir: number) {
    const el = ref.current!;
    if (!el.children.length) return;
    el.scrollBy({
      left:
        dir *
        (el.children[0].clientWidth +
          parseFloat(getComputedStyle(el).columnGap)),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  return (
    <section className="wrap categories">
      <Title>Shop by Category</Title>
      {rail && (
        <div className="controls">
          {[-1, 1].map((d) => (
            <button
              key={d}
              aria-label={d < 0 ? "Previous categories" : "Next categories"}
              onClick={() => slide(d)}
            >
              {d < 0 ? <ArrowLeft /> : <ArrowRight />}
            </button>
          ))}
        </div>
      )}
      <div
        ref={ref}
        className={rail ? "rail" : "grid gap-5 grid-cols-2 md:grid-cols-3"}
      >
        {categories.map((c, i) => {
          const Icon =
            [Gem, Layers, Shirt, Sparkles, Sun, Flower2, Heart, Flower2, Crown][
              i
            ] || Gem;
          return (
            <Reveal key={c.id} i={i}>
              <Link className="category card" href={"/categories/" + c.slug}>
                <div className="photo">
                  <Image
                    fill
                    sizes="(max-width:700px) 55vw, 30vw"
                    src={c.image}
                    alt={c.name}
                  />
                </div>
                <Icon size={18} />
                <h3>{c.name}</h3>
                <p>{c.description}</p>
                <span>
                  Explore <ArrowRight size={15} />
                </span>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
export function Home() {
  const { products } = useShop();
  return (
    <>
      <Hero />
      <Categories rail />
      {["Featured Collections", "New Arrivals", "Trending Now"].map(
        (name, i) => (
          <section key={name} className="wrap">
            <Reveal>
              <Title>{name}</Title>
            </Reveal>
            <Grid
              products={products
                .filter((p) =>
                  i === 0
                    ? p.featured
                    : i === 1
                      ? p.is_new
                      : p.trending || p.featured,
                )
                .slice(0, 4)}
            />
            <Link
              className="more"
              href={["/featured", "/new-arrivals", "/shop?sort=featured"][i]}
            >
              View all <ArrowRight size={16} />
            </Link>
          </section>
        ),
      )}
      <Reveal className="promo">
        <h2>Something for every celebration</h2>
        <Link href="/shop" className="btn">
          Shop Now <ArrowRight size={18} />
        </Link>
      </Reveal>
      <section className="wrap">
        <Title>Why Choose Us</Title>
        <div className="benefits">
          {[Heart, PenTool, PackageCheck, Headphones, MessageCircle].map(
            (Icon, i) => (
              <Reveal key={i} i={i}>
                <Icon />
                {
                  [
                    "Curated Collections",
                    "Elegant Designs",
                    "Quality Products",
                    "Personal Shopping Assistance",
                    "Easy WhatsApp Enquiry",
                  ][i]
                }
              </Reveal>
            ),
          )}
        </div>
      </section>
      <section className="wrap">
        <Title>How to Shop</Title>
        <div className="benefits">
          {[
            "Explore products",
            "Add items to cart",
            "Checkout through WhatsApp",
            "Confirm your order",
          ].map((t, i) => (
            <Reveal key={t} i={i}>
              <h3>0{i + 1}</h3>
              {t}
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
function Price({ p }: { p: Product }) {
  return (
    <div className="price">
      {money(p.price)}{" "}
      {p.original && p.original > p.price ? (
        <>
          <del>{money(p.original)}</del>{" "}
          <small>{Math.round(100 - (p.price / p.original) * 100)}% off</small>
        </>
      ) : null}
    </div>
  );
}
function CardCart({ p }: { p: Product }) {
  const { lines, change } = useShop();
  const quantity = lines.find((l) => l.p.id === p.id)?.q || 0;
  if (!quantity)
    return (
      <button disabled={!limit(p)} onClick={() => change(p, 1, true)}>
        <ShoppingBag size={16} />
        {limit(p) ? "Add to Cart" : "Out of stock"}
      </button>
    );
  return (
    <div
      className="cardQty"
      role="group"
      aria-label={p.name + " cart quantity"}
    >
      <button
        aria-label={quantity === 1 ? "Remove from cart" : "Decrease quantity"}
        onClick={() => change(p, quantity - 1)}
      >
        {quantity === 1 ? <Trash2 size={16} /> : "−"}
      </button>
      <span aria-live="polite">
        <motion.strong
          key={quantity}
          initial={{ scale: 0.75 }}
          animate={{ scale: 1 }}
        >
          {quantity}
        </motion.strong>{" "}
        in cart
      </span>
      <button
        aria-label="Increase quantity"
        disabled={quantity >= limit(p)}
        onClick={() => change(p, quantity + 1)}
      >
        +
      </button>
    </div>
  );
}
export function Grid({ products }: { products: Product[] }) {
  const { preview } = useShop();
  return (
    <>
      {preview && (
        <small className="block mb-4">
          Preview catalogue · Sample products and prices
        </small>
      )}
      {!products.length ? (
        <p>No pieces available here yet.</p>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
          {products.map((p, i) => (
            <Reveal i={i} key={p.id} className="card product">
              <Link href={"/product/" + p.slug}>
                <div className="photo">
                  <Image
                    loading={i < 2 ? "eager" : "lazy"}
                    src={p.images[0]}
                    fill
                    sizes="(max-width:1024px) 48vw,24vw"
                    alt={p.name}
                  />
                </div>
                <h3>{p.name}</h3>
                <Price p={p} />
              </Link>
              <CardCart p={p} />
            </Reveal>
          ))}
        </div>
      )}
    </>
  );
}
export function Listing({
  slug,
  mode,
  focus,
  initialSort,
  initialSub = "",
}: {
  slug?: string;
  mode?: string;
  focus?: boolean;
  initialSort?: string;
  initialSub?: string;
}) {
  const { categories, products } = useShop();
  const [cat, setCat] = useState(slug || ""),
    [sub, setSub] = useState(initialSub),
    [q, setQ] = useState(""),
    [min, setMin] = useState(""),
    [max, setMax] = useState(""),
    [stock, setStock] = useState(false),
    [sort, setSort] = useState(initialSort || "new"),
    [n, setN] = useState(8);
  const c = categories.find((g) => g.slug === cat);
  const results = products
    .filter(
      (p) =>
        (!mode || (mode === "Featured Collections" ? p.featured : p.is_new)) &&
        (!c || c.id === p.category_id) &&
        (!sub || +sub === p.subcategory_id) &&
        (!stock || limit(p)) &&
        p.price >= +min &&
        (!max || p.price <= +max) &&
        [p.name, p.sku, categories.find((g) => g.id === p.category_id)?.name]
          .join(" ")
          .toLowerCase()
          .includes(q.trim().toLowerCase()),
    )
    .sort((a, b) =>
      sort === "low"
        ? a.price - b.price
        : sort === "high"
          ? b.price - a.price
          : sort === "featured"
            ? Number(b.featured) - Number(a.featured)
            : b.created_at.localeCompare(a.created_at),
    );
  return (
    <section className="wrap">
      <div className="banner">
        {c && <Image fill sizes="90vw" loading="eager" src={c.image} alt="" />}
        <h1>
          {c?.subcategories.find((s) => s.id === +sub)?.name ||
            c?.name ||
            mode ||
            "Shop All"}
        </h1>
        {c?.description}
      </div>
      <div className="filters" onChange={() => setN(8)}>
        <input
          type="search"
          aria-label="Search products"
          placeholder="Search name, code or category"
          autoFocus={focus}
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        {!slug && (
          <select
            aria-label="Category"
            value={cat}
            onChange={(e) => {
              setCat(e.target.value);
              setSub("");
            }}
          >
            <option value="">All categories</option>
            {categories.map((g) => (
              <option key={g.id} value={g.slug}>
                {g.name}
              </option>
            ))}
          </select>
        )}
        <input
          type="number"
          min="0"
          aria-label="Minimum price"
          placeholder="Min ₹"
          value={min}
          onChange={(e) => setMin(e.target.value)}
        />
        <input
          type="number"
          min="0"
          aria-label="Maximum price"
          placeholder="Max ₹"
          value={max}
          onChange={(e) => setMax(e.target.value)}
        />
        <select
          aria-label="Sort"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="new">Newest first</option>
          <option value="low">Price low to high</option>
          <option value="high">Price high to low</option>
          <option value="featured">Featured first</option>
        </select>
        <label>
          <input
            type="checkbox"
            checked={stock}
            onChange={() => setStock(!stock)}
          />{" "}
          In stock
        </label>
      </div>
      {c && (
        <div className="actions">
          {[{ id: 0, name: "All" }, ...c.subcategories].map((s) => (
            <button
              key={s.id}
              className={+sub === s.id ? "btn" : "btn outlineBtn"}
              onClick={() => {
                setSub(String(s.id || ""));
                setN(8);
              }}
            >
              {s.name}
            </button>
          ))}
        </div>
      )}
      <p>
        {results.length} {results.length === 1 ? "product" : "products"}
      </p>
      <Grid products={results.slice(0, n)} />
      {results.length > n && (
        <button className="btn mt-8" onClick={() => setN(n + 8)}>
          Load more
        </button>
      )}
    </section>
  );
}
function Qty({
  q,
  set,
  max,
}: {
  q: number;
  set: (v: number) => void;
  max: number;
}) {
  return (
    <div className="actions">
      <button
        aria-label="Decrease"
        disabled={q <= 1}
        onClick={() => set(q - 1)}
      >
        −
      </button>
      <motion.span key={q} initial={{ scale: 0.7 }} animate={{ scale: 1 }}>
        {q}
      </motion.span>
      <button
        aria-label="Increase"
        disabled={q >= max}
        onClick={() => set(q + 1)}
      >
        +
      </button>
    </div>
  );
}
export function Detail({ slug }: { slug: string }) {
  const { products, categories, change, lines } = useShop(),
    p = products.find((v) => v.slug === slug),
    c = categories.find((v) => v.id === p?.category_id);
  const [q, set] = useState(1),
    [idx, select] = useState(0),
    dialog = useRef<HTMLDialogElement>(null);
  if (!p || !c)
    return (
      <section className="wrap">
        <a href={"/product/" + slug}>Refresh product availability</a>
      </section>
    );
  const related = products
    .filter((v) => v.id !== p.id)
    .sort(
      (a, b) => Number(b.category_id === c.id) - Number(a.category_id === c.id),
    );
  return (
    <section className="wrap">
      <div className="split">
        <div>
          <button
            aria-label="Zoom"
            className="photo w-full"
            onClick={() => dialog.current?.showModal()}
          >
            <Image
              key={idx}
              fill
              priority
              sizes="(max-width:768px) 95vw,45vw"
              src={p.images[idx]}
              alt={p.name}
            />
            <ZoomIn className="absolute bottom-4 right-4 text-white" />
          </button>
          <dialog ref={dialog} onClick={() => dialog.current?.close()}>
            <button aria-label="Close">
              <X />
            </button>
            <Image
              src={p.images[idx]}
              width={1400}
              height={1400}
              alt={p.name}
            />
          </dialog>
          <div className="actions">
            {p.images.map((src, i) => (
              <button key={src} onClick={() => select(i)}>
                <Image
                  src={src}
                  alt={"View " + (i + 1)}
                  width={74}
                  height={74}
                />
              </button>
            ))}
          </div>
        </div>
        <div>
          <Link href={"/categories/" + c.slug}>{c.name} →</Link>
          <h1>{p.name}</h1>
          {p.sku}
          <Price p={p} />
          <p>{p.description}</p>
          {limit(p) ? (
            <>
              <p>In stock · {limit(p)} available</p>
              {lines.some((l) => l.p.id === p.id) ? (
                <div className="w-48">
                  <CardCart p={p} />
                </div>
              ) : (
                <Qty q={q} set={set} max={limit(p)} />
              )}
              <div className="actions">
                {lines.some((l) => l.p.id === p.id) ? (
                  <Link className="btn" href="/cart">
                    View Cart
                  </Link>
                ) : (
                  <button className="btn" onClick={() => change(p, q, true)}>
                    Add to Cart
                  </button>
                )}
                <Enquiry
                  lines={[{ p, q: lines.find((l) => l.p.id === p.id)?.q || q }]}
                  buy
                />
              </div>
            </>
          ) : (
            <strong>Out of stock</strong>
          )}
        </div>
      </div>
      <Title>Related products</Title>
      <Grid products={related.slice(0, 4)} />
    </section>
  );
}
export function Cart() {
  const { lines, change, clear, preview } = useShop();
  return (
    <section className="wrap">
      <Title>Your Shopping Cart</Title>
      {preview && <small>Preview catalogue · Sample prices</small>}
      {!lines.length ? (
        <p>Your cart is empty.</p>
      ) : (
        <>
          {lines.map(({ p, q }) => (
            <div key={p.id} className="line">
              <Image src={p.images[0]} alt={p.name} width={90} height={90} />
              <Link href={"/product/" + p.slug}>
                {p.name}
                <br />
                {p.sku} · {money(p.price)} each
              </Link>
              <Qty q={q} max={limit(p)} set={(v) => change(p, v)} />
              <strong>{money(q * p.price)}</strong>
              <button aria-label="Remove" onClick={() => change(p, 0)}>
                <Trash2 />
              </button>
            </div>
          ))}
          <p>
            Grand total <strong>{money(total(lines))}</strong>
          </p>
          <div className="actions">
            <Enquiry lines={lines} />
            <button onClick={clear}>Clear cart</button>
          </div>
        </>
      )}
      <Link href="/shop" className="more">
        Continue shopping →
      </Link>
    </section>
  );
}
