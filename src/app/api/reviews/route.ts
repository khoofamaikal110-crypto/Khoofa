import { NextResponse } from "next/server";
import { db } from "@/db";
import { products, reviews } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const slug = typeof data.slug === "string" ? data.slug : "";
    const author = typeof data.author === "string" ? data.author.trim() : "";
    const body = typeof data.body === "string" ? data.body.trim() : "";
    const title =
      typeof data.title === "string" && data.title.trim()
        ? data.title.trim()
        : null;
    const rating = Number(data.rating);

    if (!slug) return NextResponse.json({ error: "Missing product." }, { status: 400 });
    if (author.length < 2 || author.length > 120)
      return NextResponse.json(
        { error: "Please tell us your name (2+ characters)." },
        { status: 400 }
      );
    if (!Number.isInteger(rating) || rating < 1 || rating > 5)
      return NextResponse.json(
        { error: "Rating must be between 1 and 5 stars." },
        { status: 400 }
      );
    if (body.length < 12 || body.length > 2000)
      return NextResponse.json(
        { error: "Reviews need at least 12 characters." },
        { status: 400 }
      );

    const [product] = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.slug, slug))
      .limit(1);

    if (!product)
      return NextResponse.json({ error: "Product not found." }, { status: 404 });

    const [review] = await db
      .insert(reviews)
      .values({
        productId: product.id,
        author,
        rating,
        title,
        body,
        verified: false,
      })
      .returning();

    return NextResponse.json({ review }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Could not save your review. Try again in a moment." },
      { status: 500 }
    );
  }
}
