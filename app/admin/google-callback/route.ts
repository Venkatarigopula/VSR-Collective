import { NextRequest, NextResponse } from "next/server";
import { authClient, approved, enabled, cookieName } from "@/lib/admin";
export async function GET(req: NextRequest) {
  const origin = process.env.SITE_URL || req.nextUrl.origin;
  function finish(reason?: string) {
    const res = NextResponse.redirect(
      new URL(reason ? "/admin?link=" + reason : "/admin", origin),
      303,
    );
    res.headers.set("Cache-Control", "no-store");
    res.headers.set("Referrer-Policy", "no-referrer");
    res.cookies.delete("vsr-google");
    return res;
  }
  const code = req.nextUrl.searchParams.get("code");
  const pending = req.cookies.get("vsr-google")?.value;
  if (!enabled) return finish("unavailable");
  if (!code) return finish("cancelled");
  if (!pending) return finish("expired");
  try {
    const entries = JSON.parse(
      Buffer.from(pending, "base64url").toString("utf8"),
    );
    const { data, error } = await authClient(
      new Map(entries),
    ).exchangeCodeForSession(code);
    if (error || !data.session) return finish("expired");
    if (
      !data.user?.email_confirmed_at ||
      !approved(data.user.email) ||
      !data.user.identities?.some((identity) => identity.provider === "google")
    )
      return finish("denied");
    const res = finish();
    res.cookies.set(cookieName, data.session.access_token, {
      path: "/",
      maxAge: Math.min(3600, data.session.expires_in),
      secure: origin.startsWith("https:"),
      httpOnly: true,
      sameSite: "lax",
    });
    return res;
  } catch {
    return finish("unavailable");
  }
}
