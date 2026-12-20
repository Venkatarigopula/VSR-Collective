"use client";
import { useState, useEffect } from "react";
import { LogOut } from "lucide-react";
export function SignOut() {
  const [busy, setBusy] = useState(false),
    [notice, say] = useState("");
  useEffect(() => {
    function logout(event: StorageEvent) {
      if (event.key === "vsr-signout") location.replace("/admin?signedOut=1");
    }
    function restore(event: PageTransitionEvent) {
      if (event.persisted) location.reload();
    }
    window.addEventListener("storage", logout);
    window.addEventListener("pageshow", restore);
    return () => {
      window.removeEventListener("storage", logout);
      window.removeEventListener("pageshow", restore);
    };
  }, []);
  async function signOut() {
    setBusy(true);
    say("");
    try {
      const res = await fetch("/api/admin/session", {
        method: "DELETE",
        cache: "no-store",
      });
      if (!res.ok) throw Error();
      const check = await fetch("/api/admin/session", { cache: "no-store" });
      if (!check.ok || (await check.json()).signedIn !== false) throw Error();
      try {
        localStorage.setItem("vsr-signout", String(Date.now()));
      } catch {}
      location.replace(
        res.headers.has("X-Logout-Local-Only")
          ? "/admin?signedOut=local"
          : "/admin?signedOut=1",
      );
    } catch {
      say("Could not confirm sign-out. Check your connection and try again.");
      setBusy(false);
    }
  }

  return (
    <>
      <button className="btn outlineBtn" disabled={busy} onClick={signOut}>
        <LogOut size={17} />
        {busy ? "Signing out…" : "Sign out"}
      </button>
      {notice && <p role="alert">{notice}</p>}
    </>
  );
}
