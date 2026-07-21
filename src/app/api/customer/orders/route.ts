import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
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

    const customerOrders = await db
      .select()
      .from(orders)
      .where(eq(orders.email, customer.email))
      .orderBy(desc(orders.createdAt));

    return NextResponse.json({
      orders: customerOrders,
    });
  } catch (error) {
    console.error("Orders error:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}
