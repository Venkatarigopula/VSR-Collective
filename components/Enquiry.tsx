"use client";
import { useState } from "react";
import { checkout, Line } from "@/lib/model";

export function Enquiry({
  lines,
  buy = false,
}: {
  lines: Line[];
  buy?: boolean;
}) {
  const [state, set] = useState<"idle" | "checking" | "changed" | "error">(
    "idle",
  );
  async function verify() {
    if (state === "checking") return;
    set("checking");
    try {
      const result = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          lines.map(({ p, q }) => ({
            id: p.id,
            sku: p.sku,
            price: p.price,
            q,
          })),
        ),
      });
      if (result.status === 409) return set("changed");
      if (!result.ok) throw Error();
      const { url } = await result.json();
      if (url !== checkout(lines)) return set("changed");
      set("idle");
      location.assign(url);
    } catch {
      set("error");
    }
  }
  return (
    <div>
      <a
        className={buy ? "btn outlineBtn" : "btn"}
        href={checkout(lines)}
        onClick={(e) => {
          e.preventDefault();
          void verify();
        }}
        aria-busy={state === "checking"}
      >
        {state === "checking"
          ? "Checking availability…"
          : buy
            ? "Buy Now"
            : "Checkout through WhatsApp"}
      </a>
      {state === "changed" && (
        <p role="alert">
          Price or availability changed.{" "}
          <button className="underline" onClick={() => location.reload()}>
            Refresh and review
          </button>
        </p>
      )}
      {state === "error" && (
        <p role="alert">Unable to verify availability. Please try again.</p>
      )}
    </div>
  );
}
