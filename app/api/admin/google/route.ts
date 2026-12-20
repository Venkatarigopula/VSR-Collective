import { NextResponse } from "next/server";
import { authClient, googleEnabled } from "@/lib/admin";

export async function POST(req: Request) {
  const site = process.env.SITE_URL;
  if (!site || req.headers.get("origin") !== new URL(site).origin)
    return new Response(null, { status: 403 });
  const failed = () =>
    NextResponse.redirect(new URL("/admin?link=unavailable", site), 303);
  if (!(await googleEnabled())) return failed();
  try {
    const pending = new Map<string, string>();
    const { data, error } = await authClient(pending).signInWithOAuth({
      provider: "google",
      options: {
        skipBrowserRedirect: true,
        redirectTo: new URL("/admin/google-callback", site).href,
        queryParams: { prompt: "select_account" },
      },
    });
    if (
      error ||
      !data.url ||
      !pending.size ||
      new URL(data.url).origin !== new URL(process.env.SUPABASE_URL!).origin
    )
      return failed();
    const res = NextResponse.redirect(data.url, 303);
    res.headers.set("Cache-Control", "no-store");
    res.cookies.set(
      "vsr-google",
      Buffer.from(JSON.stringify([...pending])).toString("base64url"),
      {
        path: "/",
        httpOnly: true,
        sameSite: "lax",
        secure: site.startsWith("https:"),
        maxAge: 600,
      },
    );
    return res;
  } catch {
    return failed();
  }
}
