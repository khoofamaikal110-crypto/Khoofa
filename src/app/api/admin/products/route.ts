import { NextResponse } from "next/server";
import { db } from "@/db";
import { products } from "@/db/schema";
import { inArray } from "drizzle-orm";
import { isAdmin } from "@/lib/admin-auth";
import { slugify } from "@/lib/import-utils";

export function validateProductBody(data: Record<string, unknown>) {
  const name = String(data?.name ?? "").trim();
  const description = String(data?.description ?? "").trim();
  const tagline = String(data?.tagline ?? "").trim();
  const priceCents = Math.round(Number(data?.priceCents));
  const images = (Array.isArray(data?.images) ? data.images : [])
    .map((u) => String(u).trim())
    .filter((u) => /^https?:\/\//i.test(u))
    .slice(0, 4);
  const collection = slugify(String(data?.collection ?? "")) || "general";
  const categoryLabel =
    String(data?.categoryLabel ?? "").trim() || "General";

  if (name.length < 2) return { error: "Product name is required." };
  if (!Number.isFinite(priceCents) || priceCents <= 0)
    return { error: "Please enter a valid product price." };
  if (images.length === 0)
    return { error: "At least one main image URL (starting with http:// or https://) is required." };

  return {
    value: {
      name,
      description: description || tagline || name,
      tagline: tagline || description.slice(0, 110) || name,
      priceCents,
      compareAtCents:
        Number.isFinite(Number(data?.compareAtCents)) &&
        Number(data?.compareAtCents) > 0
          ? Math.round(Number(data?.compareAtCents))
          : null,
      collection,
      category: categoryLabel,
      images,
      videoUrl: String(data?.videoUrl ?? "").trim() || null,
      stock:
        Number.isFinite(Number(data?.stock)) && Number(data.stock) >= 0
          ? Math.round(Number(data.stock))
          : 25,
      badge: String(data?.badge ?? "").trim() || null,
      featured: Boolean(data?.featured),
      deliveryTime: String(data?.deliveryTime ?? "3-5 days").trim() || "3-5 days",
    },
  };
}

export async function POST(req: Request) {
  if (!(await isAdmin()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const data = await req.json();
    const parsed = validateProductBody(data);
    if ("error" in parsed)
      return NextResponse.json({ error: parsed.error }, { status: 400 });

    const baseSlug = slugify(parsed.value.name) || "product";
    const existing = await db
      .select({ slug: products.slug })
      .from(products)
      .where(inArray(products.slug, [baseSlug]));
    let slug = baseSlug;
    let n = 2;
    const taken = new Set(existing.map((r) => r.slug));
    while (taken.has(slug)) slug = `${baseSlug}-${n++}`;

    const [row] = await db
      .insert(products)
      .values({ ...parsed.value, slug, ages: null })
      .returning();

    return NextResponse.json({ product: row }, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Could not save product to database." },
      { status: 500 }
    );
  }
}
