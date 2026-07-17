import { NextResponse } from "next/server";
import { db } from "@/db";
import { products } from "@/db/schema";
import { asc } from "drizzle-orm";
import { isAdmin } from "@/lib/admin-auth";

const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;

export async function GET() {
  if (!(await isAdmin()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rows = await db.select().from(products).orderBy(asc(products.name));

  const header =
    "name,price,image,description,category,tagline,stock,compare_at,badge,featured";
  const lines = rows.map((p) =>
    [
      esc(p.name),
      String(p.priceCents),
      esc(p.images.join(";")),
      esc(p.description),
      p.collection,
      esc(p.tagline),
      String(p.stock),
      p.compareAtCents ? String(p.compareAtCents) : "",
      p.badge ?? "",
      p.featured ? "yes" : "no",
    ].join(",")
  );

  return new NextResponse([header, ...lines].join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="khoofa-catalog-export-${Date.now()}.csv"`,
    },
  });
}
