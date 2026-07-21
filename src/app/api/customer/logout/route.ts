import { NextResponse } from "next/server";
import { destroyCustomerSession } from "@/lib/customer-auth";

export async function POST() {
  try {
    await destroyCustomerSession();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Logout error:", error);
    return NextResponse.json(
      { error: "Failed to logout" },
      { status: 500 }
    );
  }
}
