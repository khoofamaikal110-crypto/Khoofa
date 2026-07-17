import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { eq } from "drizzle-orm";
import { isAdmin } from "@/lib/admin-auth";

type Ctx = { params: Promise<{ id: string }> };

const VALID_STATUSES = [
  "new",
  "sent_to_supplier",
  "shipped",
  "delivered",
  "cancelled",
] as const;

export async function PATCH(req: Request, ctx: Ctx) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await ctx.params;
  const body = await req.json().catch(() => ({}));
  const status = typeof body.status === "string" ? body.status.trim() : "";

  if (!VALID_STATUSES.includes(status as any)) {
    return NextResponse.json(
      { error: `Invalid status. Must be one of: ${VALID_STATUSES.join(", ")}` },
      { status: 400 }
    );
  }

  try {
    const [updated] = await db
      .update(orders)
      .set({ status })
      .where(eq(orders.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({ order: updated });
  } catch (e) {
    console.error("Order status update failed:", e);
    return NextResponse.json(
      { error: "Could not update order status in database." },
      { status: 500 }
    );
  }
}
