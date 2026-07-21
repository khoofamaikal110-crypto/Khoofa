import { NextResponse } from "next/server";
import { db } from "@/db";
import { categories, products } from "@/db/schema";
import { inArray, sql } from "drizzle-orm";
import { MAX_IMPORT_ROWS, slugify, humanize } from "@/lib/import-utils";

type IncomingRow = {
  rowNumber?: number;
  name?: string;
  tagline?: string;
  description?: string;
  priceCents?: number;
  compareAtCents?: number | null;
  collection?: string;
  categoryLabel?: string;
  images?: string[];
  videoUrl?: string | null;
  stock?: number;
  badge?: string | null;
  featured?: boolean;
  deliveryTime?: string;
};

const ACCENTS = ["clay", "sage", "butter", "sky", "rose"];

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const rows: IncomingRow[] = Array.isArray(data?.rows) ? data.rows : [];

    if (rows.length === 0)
      return NextResponse.json({ error: "No products to import." }, { status: 400 });
    if (rows.length > MAX_IMPORT_ROWS)
      return NextResponse.json(
        { error: `Too many rows — maximum ${MAX_IMPORT_ROWS} per file.` },
        { status: 400 }
      );

    // ——— validate + normalize server-side (never trust the client) ———
    type CleanRow = {
      name: string;
      tagline: string;
      description: string;
      priceCents: number;
      compareAtCents: number | null;
      collection: string;
      categoryLabel: string;
      images: string[];
      videoUrl: string | null;
      stock: number;
      badge: string | null;
      featured: boolean;
      deliveryTime: string;
      baseSlug: string;
      sourceRow: number;
    };
    const clean: CleanRow[] = [];

    const skipped: { row: number; name: string; reason: string }[] = [];

    rows.forEach((r, i) => {
      const name = String(r.name ?? "").trim();
      const priceCents = Math.round(Number(r.priceCents));
      const images = (Array.isArray(r.images) ? r.images : [])
        .map((u) => String(u).trim())
        .filter((u) => /^https?:\/\//i.test(u))
        .slice(0, 4);

      if (name.length < 2 || !Number.isFinite(priceCents) || priceCents <= 0 || images.length === 0) {
        skipped.push({
          row: r.rowNumber ?? i + 2,
          name: name || "(unnamed)",
          reason:
            name.length < 2
              ? "Missing product name"
              : images.length === 0
                ? "Missing/invalid image URL"
                : "Invalid price",
        });
        return;
      }

      clean.push({
        name,
        tagline: String(r.tagline ?? "").trim() || name,
        description:
          String(r.description ?? "").trim() ||
          `Imported via Bulk Import.`,
        priceCents,
        compareAtCents:
          Number.isFinite(Number(r.compareAtCents)) && Number(r.compareAtCents) > 0
            ? Math.round(Number(r.compareAtCents))
            : null,
        collection: slugify(String(r.collection ?? "")) || "general",
        categoryLabel: r.categoryLabel?.trim() || "General",
        images,
        videoUrl: r.videoUrl?.trim() || null,
        stock:
          Number.isFinite(Number(r.stock)) && Number(r.stock) >= 0
            ? Math.round(Number(r.stock))
            : 25,
        badge: r.badge?.trim() || null,
        featured: Boolean(r.featured),
        deliveryTime: String(r.deliveryTime ?? "3-5 days").trim() || "3-5 days",
        baseSlug: slugify(name) || `product-${i + 1}`,
        sourceRow: r.rowNumber ?? i + 2,
      });
    });

    if (clean.length === 0)
      return NextResponse.json(
        { error: "No valid rows found. Check the file against the template.", skipped },
        { status: 400 }
      );

    // ——— auto-create any missing categories ———
    const wantedSlugs = [...new Set(clean.map((p) => p.collection))];
    const existingCats = await db
      .select({ slug: categories.slug })
      .from(categories)
      .where(inArray(categories.slug, wantedSlugs));
    const existingSet = new Set(existingCats.map((c) => c.slug));

    const [{ maxPos }] = await db
      .select({ maxPos: sql<number | null>`MAX(${categories.position})` })
      .from(categories);

    const categoriesCreated: string[] = [];
    let pos = (maxPos ?? 0) + 1;
    let accentIdx = existingSet.size;
    for (const slug of wantedSlugs) {
      if (existingSet.has(slug)) continue;
      const firstImage = clean.find((p) => p.collection === slug)?.images[0];
      await db.insert(categories).values({
        slug,
        name: humanize(slug),
        blurb: "Imported via Bulk Import.",
        image: firstImage!,
        accent: ACCENTS[accentIdx++ % ACCENTS.length],
        featured: false,
        position: pos++,
      });
      categoriesCreated.push(humanize(slug));
    }

    // ——— assign unique slugs (against DB + within file) ———
    const baseSlugs = [...new Set(clean.map((p) => p.baseSlug))];
    const existingProducts = await db
      .select({ slug: products.slug })
      .from(products)
      .where(inArray(products.slug, baseSlugs));
    const used = new Set(existingProducts.map((p) => p.slug));

    // ——— insert products ———
    let inserted = 0;
    const failed: { row: number; name: string; reason: string }[] = [];

    for (const [i, p] of clean.entries()) {
      let slug = p.baseSlug;
      let n = 2;
      while (used.has(slug)) slug = `${p.baseSlug}-${n++}`;
      used.add(slug);

      try {
        await db.insert(products).values({
          slug,
          name: p.name,
          tagline: p.tagline.slice(0, 230),
          description: p.description,
          details: [],
          priceCents: p.priceCents,
          compareAtCents: p.compareAtCents,
          collection: p.collection,
          category: p.categoryLabel,
          images: p.images,
          videoUrl: p.videoUrl,
          badge: p.badge,
          ages: null,
          stock: p.stock,
          featured: p.featured,
          deliveryTime: p.deliveryTime,
        });
        inserted++;
      } catch {
        failed.push({
          row: p.sourceRow,
          name: p.name,
          reason: "Database error",
        });
      }
    }

    return NextResponse.json(
      {
        inserted,
        categoriesCreated,
        skipped: [...skipped, ...failed],
        total: rows.length,
      },
      { status: 201 }
    );
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Import failed — please check the file and try again." },
      { status: 500 }
    );
  }
}
