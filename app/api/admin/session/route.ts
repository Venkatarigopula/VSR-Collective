import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { database } from "@/lib/db";
import { authorized, enabled, cookieName } from "@/lib/admin";
function reply(status: number) {
  return NextResponse.json(
    { ok: status === 200 },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}
function allowed(req: Request) {
  return (
    enabled &&
    req.headers.get("origin") === new URL(process.env.SITE_URL!).origin
  );
}
export async function GET() {
  return NextResponse.json(
    { signedIn: await authorized() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
export async function DELETE(req: Request) {
  if (!allowed(req)) return reply(403);
  const token = (await cookies()).get(cookieName)?.value;
  const response = reply(200);
  for (const name of [cookieName, "vsr-pending", "vsr-google"]) {
    response.cookies.set(name, "", {
      path: "/",
      maxAge: 0,
      expires: new Date(0),
      httpOnly: true,
      sameSite: "lax",
      secure: new URL(req.url).protocol === "https:",
    });
  }
  if (token) {
    try {
      const { error } = await database(true).auth.admin.signOut(token, "local");
      if (error && ![401, 403, 404].includes(error.status ?? 0))
        response.headers.set("X-Logout-Local-Only", "1");
    } catch {
      response.headers.set("X-Logout-Local-Only", "1");
    }
  }
  return response;
}
