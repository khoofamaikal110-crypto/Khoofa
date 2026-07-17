import { NextResponse } from "next/server";
import { db } from "@/db";
import { categories } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { isAdmin } from "@/lib/admin-auth";
import { humanize, slugify } from "@/lib/import-utils";

const DEFAULT_CATEGORY_IMAGE =
  "https://images.pexels.com/photos/8483478/pexels-photo-8483478.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=800&w=1000";
const ACCENTS = ["clay", "sage", "butter", "sky", "rose"];

export async function POST(req: Request) {
  if (!(await isAdmin()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const data = await req.json().catch(() => ({}));
  const slug = slugify(String(data?.name ?? ""));
  if (!slug)
    return NextResponse.json({ error: "Category name is required." }, { status: 400 });

  const existing = await db
    .select({ slug: categories.slug })
    .from(categories)
    .where(eq(categories.slug, slug))
    .limit(1);
  if (existing[0])
    return NextResponse.json(
      { error: "A category with this name already exists." },
      { status: 409 }
    );

  const [{ maxPos, total }] = await db.execute(
    sql`SELECT MAX(position) AS "maxPos", COUNT(*)::int AS total FROM categories`
  ).then((r) => r.rows as { maxPos: number | null; total: number }[]);

  const [row] = await db
    .insert(categories)
    .values({
      slug,
      name: String(data.name).trim(),
      blurb: String(data?.blurb ?? "").trim() || `${data.name} collection`,
      image: /^https?:\/\//i.test(String(data?.image ?? ""))
        ? String(data.image).trim()
        : DEFAULT_CATEGORY_IMAGE,
      accent: ACCENTS[(total ?? 0) % ACCENTS.length],
      featured: false,
      position: (maxPos ?? 0) + 1,
    })
    .returning();

  return NextResponse.json({ category: row }, { status: 201 });
}

export async function DELETE(req: Request) {
  if (!(await isAdmin()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const slug = new URL(req.url).searchParams.get("slug") ?? "";
  if (!slug)
    return NextResponse.json({ error: "Missing category slug." }, { status: 400 });

  const [{ c: count }] = (await db
    .execute(sql`SELECT COUNT(*)::int AS c FROM products WHERE collection = ${slug}`)
    .then((r) => r.rows)) as { c: number }[];

  if (count > 0)
    return NextResponse.json(
      {
        error: `Category "${humanize(slug)}" still has ${count} product${count === 1 ? "" : "s"}. Delete or reassign those products first.`,
      },
      { status: 409 }
    );

  await db.delete(categories).where(eq(categories.slug, slug));
  return NextResponse.json({ ok: true });
}
