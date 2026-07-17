import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { getAdminBootstrap } from "@/lib/queries";

export async function GET() {
  if (!(await isAdmin()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(await getAdminBootstrap());
}
