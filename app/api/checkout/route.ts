import { catalog } from "@/lib/db";
import { checkout, limit, Line } from "@/lib/model";
import { z } from "zod";

const requestSchema = z
  .array(
    z.object({
      id: z.string().uuid(),
      q: z.number().int().positive(),
      price: z.number().positive(),
      sku: z.string().max(80),
    }),
  )
  .min(1)
  .max(150);
export async function POST(req: Request) {
  if (Number(req.headers.get("content-length")) > 48000)
    return new Response(null, { status: 413 });
  const items = requestSchema.safeParse(await req.json().catch(() => null));
  if (
    !items.success ||
    new Set(items.data.map((i) => i.id)).size !== items.data.length
  )
    return new Response(null, { status: 400 });
  const { products } = await catalog();
  const index = new Map(products.map((p) => [p.id, p]));
  const lines: Line[] = [];
  for (const item of items.data) {
    const p = index.get(item.id);
    if (!p || p.sku !== item.sku || p.price !== item.price || item.q > limit(p))
      return new Response(null, { status: 409 });
    lines.push({ p, q: item.q });
  }
  return Response.json(
    { url: checkout(lines) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
