import { authorized, catalog } from "@/lib/db";
import { enabled } from "@/lib/admin";
import { SignOut } from "@/components/AdminSession";
import { Logo } from "@/components/Shell";
import Dashboard from "@/components/Dashboard";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Store } from "lucide-react";
import styles from "./admin.module.css";
export const metadata = {
  title: "Store administration",
  robots: { index: false },
};
const errors: Record<string, string> = {
  unavailable:
    "Google sign-in is temporarily unavailable. Please try again shortly.",
  cancelled: "Google sign-in was cancelled. You can try again below.",
  expired: "This sign-in has expired. Please start again in this browser.",
  denied:
    "This Google account doesn’t have store access. Choose your approved account.",
};
export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<{ link?: string; signedOut?: string }>;
}) {
  const { link, signedOut } = await searchParams;
  if (await authorized())
    return (
      <div className={styles.workspace}>
        <div className={styles.bar}>
          <Logo />
          <Link href="/shop">
            <Store size={17} />
            View shop
          </Link>
          <SignOut />
        </div>
        <Dashboard data={await catalog(true)} locked={false} />
      </div>
    );
  const error = link && Object.hasOwn(errors, link) ? errors[link] : null;
  return (
    <div className={styles.screen}>
      <section className={styles.panel}>
        <div className={styles.art}>
          <Image
            fill
            priority
            sizes="(max-width:700px) 95vw, 500px"
            src="/slide0.webp"
            alt="Teal and rose sarees with woven gold borders"
          />
        </div>
        <div className={styles.login}>
          <Logo />
          <div className={styles.rule} aria-hidden>
            ✦
          </div>
          <h1>Admin sign-in</h1>
          <p>
            Use your approved Google account to manage products, stock and
            collections.
          </p>
          {error && <div role="alert">{error}</div>}
          {signedOut && (
            <div role="status">
              {signedOut === "local"
                ? "Signed out on this device. Remote sign-out could not be confirmed."
                : "You’re signed out."}
            </div>
          )}
          {enabled ? (
            <form method="post" action="/api/admin/google">
              <button className={styles.google} type="submit">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.57c2.09-1.92 3.27-4.74 3.27-8.09Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.76c-.99.66-2.25 1.05-3.71 1.05-2.86 0-5.29-1.93-6.16-4.53H2.15v2.84A11 11 0 0 0 12 23Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.15a11 11 0 0 0 0 9.88Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.37c1.62 0 3.06.56 4.2 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1a11 11 0 0 0-9.85 6.06L5.84 9.9C6.71 7.3 9.14 5.37 12 5.37Z"
                  />
                </svg>
                Continue with Google
              </button>
            </form>
          ) : (
            <p role="alert">Admin access is currently disabled.</p>
          )}
          <small>
            <ShieldCheck size={15} /> Authorised administrators only
          </small>
          <Link className={styles.back} href="/">
            <ArrowLeft size={16} />
            Back to store
          </Link>
        </div>
      </section>
    </div>
  );
}
