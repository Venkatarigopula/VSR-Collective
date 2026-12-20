"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="wrap">
      <h1>Unable to load this page</h1>
      <button className="btn" onClick={reset}>
        Try again
      </button>
    </section>
  );
}
