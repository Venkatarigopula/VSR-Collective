import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

export const cookieName = "vsr-admin";
const admins = (process.env.ADMIN_EMAILS || "")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter((e) => z.string().email().safeParse(e).success);
export const enabled = !!(
  admins.length &&
  process.env.SITE_URL &&
  process.env.SUPABASE_URL &&
  process.env.SUPABASE_PUBLISHABLE_KEY &&
  process.env.SUPABASE_SERVICE_ROLE_KEY
);
export function approved(email?: string) {
  return !!email && admins.includes(email.toLowerCase());
}
export function authClient(pending?: Map<string, string>) {
  return createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_PUBLISHABLE_KEY!,
    {
      auth: {
        persistSession: !!pending,
        flowType: "pkce",
        experimental: { appendPkceFlowIdToRedirects: false },
        storage: pending
          ? {
              getItem: (key) => pending.get(key) ?? null,
              setItem: (key, value) => {
                pending.set(key, value);
              },
              removeItem: (key) => {
                pending.delete(key);
              },
            }
          : undefined,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      global: {
        fetch: (url, init) => fetch(url, { ...init, cache: "no-store" }),
      },
    },
  ).auth;
}
export const authorized = cache(async () => {
  if (!enabled) return false;
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return false;
  try {
    const {
      data: { user },
      error,
    } = await authClient().getUser(token);
    if (
      error ||
      !user?.email_confirmed_at ||
      !approved(user.email) ||
      !user.identities?.some((identity) => identity.provider === "google")
    )
      return false;
    const { data } = await authClient().getClaims(token);
    return (
      data?.claims.sub === user.id &&
      !!data.claims.amr?.some(
        (entry) =>
          (typeof entry === "string" ? entry : entry.method) === "oauth",
      )
    );
  } catch {
    return false;
  }
});

export async function googleEnabled() {
  if (!enabled) return false;
  try {
    const r = await fetch(
      new URL("/auth/v1/settings", process.env.SUPABASE_URL!),
      {
        headers: { apikey: process.env.SUPABASE_PUBLISHABLE_KEY! },
        cache: "no-store",
        signal: AbortSignal.timeout(4000),
      },
    );
    return r.ok && (await r.json()).external?.google === true;
  } catch {
    return false;
  }
}
