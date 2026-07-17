import { NextResponse } from "next/server";
import { db } from "@/db";
import { products } from "@/db/schema";
import { eq } from "drizzle-orm";
import { isAdmin } from "@/lib/admin-auth";
import { validateProductBody } from "@/app/api/admin/products/route";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  if (!(await isAdmin()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const productId = Number(id);
  if (!Number.isInteger(productId))
    return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });

  try {
    const data = await req.json();
    const parsed = validateProductBody(data);
    if ("error" in parsed)
      return NextResponse.json({ error: parsed.error }, { status: 400 });

    const [row] = await db
      .update(products)
      .set(parsed.value)
      .where(eq(products.id, productId))
      .returning();
    if (!row) return NextResponse.json({ error: "Product not found." }, { status: 404 });
    return NextResponse.json({ product: row });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Could not update product." },
      { status: 500 }
    );
  }
}

export async function DELETE(_req: Request, ctx: Ctx) {
  if (!(await isAdmin()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const productId = Number(id);
  if (!Number.isInteger(productId))
    return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });

  const [row] = await db
    .delete(products)
    .where(eq(products.id, productId))
    .returning({ id: products.id });
  if (!row) return NextResponse.json({ error: "Product not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
