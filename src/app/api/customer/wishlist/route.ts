import { NextResponse } from "next/server";
import { db } from "@/db";
import { wishlists, products } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { getCustomerFromSession } from "@/lib/customer-auth";

export async function GET() {
  try {
    const customer = await getCustomerFromSession();

    if (!customer) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      );
    }

    const customerWishlist = await db
      .select({
        id: wishlists.id,
        productId: wishlists.productId,
        createdAt: wishlists.createdAt,
        product: products,
      })
      .from(wishlists)
      .leftJoin(products, eq(wishlists.productId, products.id))
      .where(eq(wishlists.customerId, customer.id))
      .orderBy(desc(wishlists.createdAt));

    return NextResponse.json({
      wishlist: customerWishlist,
    });
  } catch (error) {
    console.error("Wishlist error:", error);
    return NextResponse.json(
      { error: "Failed to fetch wishlist" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const customer = await getCustomerFromSession();

    if (!customer) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      );
    }

    const { productId } = await req.json();

    if (!productId) {
      return NextResponse.json(
        { error: "Product ID is required" },
        { status: 400 }
      );
    }

    // Check if already in wishlist
    const existing = await db
      .select()
      .from(wishlists)
      .where(
        and(
          eq(wishlists.customerId, customer.id),
          eq(wishlists.productId, productId)
        )
      )
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json(
        { error: "Product already in wishlist" },
        { status: 400 }
      );
    }

    // Add to wishlist
    const [wishlistItem] = await db
      .insert(wishlists)
      .values({
        customerId: customer.id,
        productId,
      })
      .returning();

    return NextResponse.json({
      success: true,
      wishlistItem,
    });
  } catch (error) {
    console.error("Add to wishlist error:", error);
    return NextResponse.json(
      { error: "Failed to add to wishlist" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const customer = await getCustomerFromSession();

    if (!customer) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      );
    }

    const { productId } = await req.json();

    if (!productId) {
      return NextResponse.json(
        { error: "Product ID is required" },
        { status: 400 }
      );
    }

    // Remove from wishlist
    await db
      .delete(wishlists)
      .where(
        and(
          eq(wishlists.customerId, customer.id),
          eq(wishlists.productId, productId)
        )
      );

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error("Remove from wishlist error:", error);
    return NextResponse.json(
      { error: "Failed to remove from wishlist" },
      { status: 500 }
    );
  }
}
