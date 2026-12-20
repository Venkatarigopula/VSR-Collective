import Link from "next/link";
export default function Missing() {
  return (
    <section className="wrap">
      <h1>404 · Page not found</h1>
      <Link className="btn" href="/shop">
        Return to shop
      </Link>
    </section>
  );
}
