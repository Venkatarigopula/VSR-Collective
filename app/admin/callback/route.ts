import { NextResponse } from "next/server";
export function GET() {
  return NextResponse.redirect(
    new URL("/admin", process.env.SITE_URL || "http://127.0.0.1:3123"),
    303,
  );
}
