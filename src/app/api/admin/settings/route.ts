import { NextResponse } from "next/server";
import { db } from "@/db";
import { settings } from "@/db/schema";
import { isAdmin } from "@/lib/admin-auth";

const ALLOWED = [
  "ownerName",
  "ownerEmail",
  "location",
  "phone",
  "deliveryTimeline",
  "easypaisaNumber",
  "easypaisaTitle",
  "bankName",
  "bankTitle",
  "bankIban",
] as const;

export async function PUT(req: Request) {
  if (!(await isAdmin()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const data = await req.json();
    for (const key of ALLOWED) {
      const value = String(data?.[key] ?? "").trim();
      await db
        .insert(settings)
        .values({ key, value })
        .onConflictDoUpdate({ target: settings.key, set: { value } });
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Could not update settings." },
      { status: 500 }
    );
  }
}
