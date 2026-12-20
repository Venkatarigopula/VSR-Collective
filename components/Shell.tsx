"use client";
import { createContext, useContext, useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  Menu,
  Search,
  ShoppingBag,
  ChevronDown,
  X,
  MessageCircle,
  Sparkles,
  LockKeyhole,
} from "lucide-react";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  useReducedMotion,
} from "framer-motion";
import { Catalog, Line, Product, chat, limit } from "@/lib/model";
const Context = createContext<
  Catalog & {
    lines: Line[];
    change: (p: Product, q: number, add?: boolean) => void;
    clear: () => void;
  }
>(null!);
export const useShop = () => useContext(Context);
export function Reveal({
  children,
  i = 0,
  className = "",
}: {
  children: React.ReactNode;
  i?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "60px" }}
      transition={{
        duration: reduced ? 0 : 0.5,
        delay: reduced ? 0 : (i % 5) * 0.075,
      }}
    >
      {children}
    </motion.div>
  );
}
export function Logo() {
  return (
    <Link href="/" className="logo">
      <svg viewBox="0 0 80 26" aria-hidden>
        <g fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M40 23Q27 13 40 1Q53 13 40 23ZM40 23Q24 23 21 8Q33 9 40 23Q47 9 59 8Q56 23 40 23ZM12 17Q20 25 40 23Q60 25 68 17" />
        </g>
      </svg>
      VSR<small>COLLECTIVE</small>
    </Link>
  );
}
const nav = [
  ["/", "Home"],
  ["/shop", "Shop"],
  ["/categories", "Categories"],
  ["/new-arrivals", "New Arrivals"],
  ["/featured", "Featured Collections"],
  ["/about", "About Us"],
  ["/contact", "Contact Us"],
];
export const address =
  "Sai Enclave, Kodichikkanahalli, Bengaluru, Karnataka – 560076";
export function WhatsApp() {
  return (
    <a className="btn" href={chat} target="_blank" rel="noopener">
      <MessageCircle size={17} /> Chat on WhatsApp
    </a>
  );
}
export default function Shell({
  children,
  data,
}: {
  children: React.ReactNode;
  data: Catalog;
}) {
  const path = usePathname(),
    [open, setOpen] = useState(false),
    [drop, setDrop] = useState(false),
    [raised, setRaised] = useState(false),
    [items, setItems] = useState<Record<string, number>>({}),
    [ready, setReady] = useState(false),
    [toast, say] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const key = data.preview ? "vsr-preview" : "vsr-cart";
  function close() {
    setOpen(false);
    setDrop(false);
  }
  useEffect(() => {
    close();
  }, [path]);
  useEffect(() => {
    try {
      const old = JSON.parse(localStorage.getItem(key) || "{}");
      if (old && typeof old === "object") setItems(old);
    } catch {}
    setReady(true);
    const scroll = () => setRaised(scrollY > 24),
      esc = (e: KeyboardEvent) => {
        if (e.key === "Escape") close();
      };
    window.addEventListener("scroll", scroll);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("keydown", esc);
    };
  }, [key]);
  const lines = data.products.flatMap((p) =>
    Number.isInteger(items[p.id]) && items[p.id] > 0 && limit(p)
      ? [{ p, q: Math.min(items[p.id], limit(p)) }]
      : [],
  );
  const saved = JSON.stringify(
    Object.fromEntries(lines.map(({ p, q }) => [p.id, q])),
  );
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem(key, saved);
      } catch {
        say("Storage unavailable. Cart will last until refresh.");
      }
  }, [saved, ready, key]);
  function change(p: Product, q: number, add = false) {
    const current = lines.find((l) => l.p.id === p.id)?.q || 0;
    const amount = add ? current + q : q;
    setItems({ ...items, [p.id]: Math.max(0, Math.min(amount, limit(p))) });
    say(
      amount > limit(p)
        ? "Stock limit reached"
        : add
          ? "Added to your bag"
          : !q
            ? "Item removed"
            : "Quantity updated",
    );
    clearTimeout(timer.current);
    timer.current = setTimeout(() => say(""), 2200);
  }
  const count = lines.reduce((s, l) => s + l.q, 0);
  if (path === "/admin") return <MotionConfig reducedMotion="user"><main data-ready={ready}>{children}</main></MotionConfig>;
  const groups = data.categories.map((c) => (
    <Link key={c.id} href={"/categories/" + c.slug}>
      {c.name}
    </Link>
  ));
  return (
    <MotionConfig reducedMotion="user">
      <Context.Provider
        value={{ ...data, lines, change, clear: () => setItems({}) }}
      >
        <div className="announcement">
          <Sparkles size={13} /> Welcome to VSR COLLECTIVE – Explore Our Latest
          Collections <Sparkles size={13} />
          <a href="/admin" className="adminEntry">
            <LockKeyhole size={14} /> Admin login
          </a>
        </div>
        <header
          className={raised ? "raised" : ""}
          onClick={(e) => {
            if ((e.target as Element).closest("a")) close();
          }}
        >
          <div className="wrap row">
            <button
              aria-label="Menu"
              aria-expanded={open}
              className="mobile"
              onClick={() => {
                setOpen(!open);
                setDrop(false);
              }}
            >
              {open ? <X /> : <Menu />}
            </button>
            <Logo />
            <nav className={open ? "open" : ""}>
              {nav.map(([url, title], i) =>
                i === 2 ? (
                  <div key={url} className="relative">
                    <button aria-expanded={drop} onClick={() => setDrop(!drop)}>
                      Categories <ChevronDown size={15} />
                    </button>
                    <AnimatePresence>
                      {drop && (
                        <motion.aside
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                        >
                          <Link href="/categories">All categories</Link>
                          {groups}
                        </motion.aside>
                      )}
                    </AnimatePresence>
                  </div>
                ) : (
                  <Link
                    key={url}
                    aria-current={path === url ? "page" : undefined}
                    href={url}
                  >
                    {title}
                  </Link>
                ),
              )}
              <a href="/admin" className="mobile">
                <LockKeyhole size={16} /> Admin login
              </a>
            </nav>
            <div className="flex gap-4 items-center">
              <Link href="/shop?focus=1" aria-label="Search">
                <Search />
              </Link>
              <Link
                href="/cart"
                className="relative"
                aria-label={"Cart, " + count + " items"}
              >
                <ShoppingBag />
                <motion.b
                  key={count}
                  initial={{ scale: 0.5 }}
                  animate={{ scale: 1 }}
                >
                  {count}
                </motion.b>
              </Link>
            </div>
          </div>
        </header>
        <main data-ready={ready} onClick={close}>
          {children}
        </main>
        <footer onClick={close}>
          <div className="wrap grid gap-9 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <Logo />
              <p>
                Jewellery, textiles and treasures for your home, curated in
                Bengaluru.
              </p>
              <small>Instagram · Facebook · Coming soon</small>
            </div>
            <div>
              <h3>Quick links</h3>
              {nav.map(([u, t]) => (
                <Link key={u} href={u}>
                  {t}
                </Link>
              ))}
              <a href="/admin">Admin login</a>
            </div>
            <div>
              <h3>Categories</h3>
              {groups}
            </div>
            <div>
              <h3>Visit VSR Collective</h3>
              <p>{address}</p>
              <a href="tel:+919739749971">+91 9739749971</a>
              <WhatsApp />
            </div>
          </div>
          <div className="wrap mt-10">
            © {new Date().getFullYear()} VSR COLLECTIVE{" "}
            {data.preview && " · Preview catalogue"}
          </div>
        </footer>
        <AnimatePresence>
          {toast && (
            <motion.div
              role="status"
              className="toast"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              {toast} <Link href="/cart">View cart →</Link>
            </motion.div>
          )}
        </AnimatePresence>
      </Context.Provider>
    </MotionConfig>
  );
}
