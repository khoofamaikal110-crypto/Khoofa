import { db } from "@/db";
import {
  categories,
  products,
  reviews,
  type Category,
  type Product,
  type Review,
} from "@/db/schema";
import { eq, desc, sql, asc, and } from "drizzle-orm";
import { FALLBACK_CATEGORIES, PRICE_BUCKETS, type SortKey } from "@/lib/constants";

// ————— Categories (data-driven; add rows to `categories` to extend the store) —————

export async function getCategories(): Promise<Category[]> {
  try {
    const rows = await db
      .select()
      .from(categories)
      .orderBy(asc(categories.position));
    return rows.length > 0 ? rows : FALLBACK_CATEGORIES;
  } catch {
    return FALLBACK_CATEGORIES;
  }
}

export async function getCategoryBySlug(
  slug: string
): Promise<Category | null> {
  try {
    const rows = await db
      .select()
      .from(categories)
      .where(eq(categories.slug, slug))
      .limit(1);
    if (rows[0]) return rows[0];
  } catch {
    /* fall through to static fallback */
  }
  return FALLBACK_CATEGORIES.find((c) => c.slug === slug) ?? null;
}

export async function getFeaturedCategories(limit = 4): Promise<Category[]> {
  const all = await getCategories();
  const featured = all.filter((c) => c.featured);
  return (featured.length > 0 ? featured : all).slice(0, limit);
}

export type ProductWithRating = Product & {
  ratingAvg: number;
  ratingCount: number;
};

export type ShopFilters = {
  collection?: string;
  q?: string;
  price?: string;
  sort?: SortKey;
};

function withRatings(
  rows: { p: Product; avg: string | number | null; count: number | string }[]
): ProductWithRating[] {
  return rows.map((r) => ({
    ...r.p,
    ratingAvg: r.avg === null ? 0 : Math.round(Number(r.avg) * 10) / 10,
    ratingCount: Number(r.count),
  }));
}

const ratingAgg = {
  avg: sql<number | null>`AVG(${reviews.rating})`.as("avg_rating"),
  count: sql<number>`COUNT(${reviews.id})`.as("review_count"),
};

export async function getShopProducts(filters: ShopFilters) {
  const conditions = [];
  if (filters.collection) {
    conditions.push(eq(products.collection, filters.collection));
  }
  if (filters.q) {
    conditions.push(
      sql`(${products.name} ILIKE ${"%" + filters.q + "%"} OR ${
        products.tagline
      } ILIKE ${"%" + filters.q + "%"} OR ${products.category} ILIKE ${
        "%" + filters.q + "%"
      })`
    );
  }

  const rows = await db
    .select({ p: products, ...ratingAgg })
    .from(products)
    .leftJoin(reviews, eq(reviews.productId, products.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .groupBy(products.id);

  let list = withRatings(rows);

  if (filters.price) {
    const bucket = PRICE_BUCKETS.find((b) => b.id === filters.price);
    if (bucket) list = list.filter((p) => bucket.test(p.priceCents));
  }

  switch (filters.sort ?? "featured") {
    case "price-asc":
      list.sort((a, b) => a.priceCents - b.priceCents);
      break;
    case "price-desc":
      list.sort((a, b) => b.priceCents - a.priceCents);
      break;
    case "newest":
      list.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      break;
    case "rating":
      list.sort(
        (a, b) => b.ratingAvg - a.ratingAvg || b.ratingCount - a.ratingCount
      );
      break;
    default:
      list.sort(
        (a, b) =>
          Number(b.featured) - Number(a.featured) || b.ratingAvg - a.ratingAvg
      );
  }

  return list;
}

export async function getFeaturedProducts(limit = 8) {
  const rows = await db
    .select({ p: products, ...ratingAgg })
    .from(products)
    .leftJoin(reviews, eq(reviews.productId, products.id))
    .where(eq(products.featured, true))
    .groupBy(products.id)
    .orderBy(asc(products.id))
    .limit(limit);
  return withRatings(rows);
}

export async function getNewArrivals(limit = 10) {
  const rows = await db
    .select({ p: products, ...ratingAgg })
    .from(products)
    .leftJoin(reviews, eq(reviews.productId, products.id))
    .groupBy(products.id)
    .orderBy(desc(products.createdAt))
    .limit(limit);
  return withRatings(rows);
}

export async function getBestDeals(limit = 10) {
  const rows = await db
    .select({ p: products, ...ratingAgg })
    .from(products)
    .leftJoin(reviews, eq(reviews.productId, products.id))
    .where(sql`${products.compareAtCents} IS NOT NULL AND ${products.compareAtCents} > ${products.priceCents}`)
    .groupBy(products.id)
    .orderBy(desc(sql`${products.compareAtCents} - ${products.priceCents}`))
    .limit(limit);
  return withRatings(rows);
}

export async function getTrendingProducts(limit = 10) {
  const rows = await db
    .select({ p: products, ...ratingAgg })
    .from(products)
    .leftJoin(reviews, eq(reviews.productId, products.id))
    .groupBy(products.id)
    .orderBy(desc(sql`COALESCE(AVG(${reviews.rating}), 0)`), desc(sql`COUNT(${reviews.id})`))
    .limit(limit);
  return withRatings(rows);
}

export async function getProductBySlug(slug: string) {
  const rows = await db
    .select({ p: products, ...ratingAgg })
    .from(products)
    .leftJoin(reviews, eq(reviews.productId, products.id))
    .where(eq(products.slug, slug))
    .groupBy(products.id)
    .limit(1);
  const list = withRatings(rows);
  return list[0] ?? null;
}

export async function getProductReviews(productId: number) {
  return db
    .select()
    .from(reviews)
    .where(eq(reviews.productId, productId))
    .orderBy(desc(reviews.createdAt));
}

export async function getRelatedProducts(
  product: Product,
  limit = 4
): Promise<ProductWithRating[]> {
  const rows = await db
    .select({ p: products, ...ratingAgg })
    .from(products)
    .leftJoin(reviews, eq(reviews.productId, products.id))
    .where(
      and(
        eq(products.collection, product.collection),
        sql`${products.id} <> ${product.id}`
      )
    )
    .groupBy(products.id)
    .limit(limit);
  const list = withRatings(rows);
  if (list.length >= limit) return list;

  // top up with bestsellers from other collections
  const extra = await db
    .select({ p: products, ...ratingAgg })
    .from(products)
    .leftJoin(reviews, eq(reviews.productId, products.id))
    .where(
      and(
        sql`${products.id} <> ${product.id}`,
        sql`${products.collection} <> ${product.collection}`
      )
    )
    .groupBy(products.id)
    .limit(limit - list.length);
  return [...list, ...withRatings(extra)];
}

export type { Review };

export type SiteSettings = {
  ownerName: string;
  ownerEmail: string;
  location: string;
  phone: string;
  deliveryTimeline: string;
  easypaisaNumber: string;
  easypaisaTitle: string;
  bankName: string;
  bankTitle: string;
  bankIban: string;
};

const DEFAULT_SETTINGS: SiteSettings = {
  ownerName: "Rahib Ali Rind Baloch",
  ownerEmail: "khoofamaikal110@gmail.com",
  location: "Quetta, Balochistan — ships nationwide",
  phone: "03708203561",
  deliveryTimeline: "3 to 5 business days nationwide in Pakistan",
  easypaisaNumber: "03708203561",
  easypaisaTitle: "Rahib Ali Rind Baloch",
  bankName: "Meezan Bank Limited",
  bankTitle: "Rahib Ali Rind Baloch",
  bankIban: "PK36MEZN0099200102030405",
};

export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    const { settings } = await import("@/db/schema");
    const rows = await db.select().from(settings);
    const map = new Map(rows.map((r) => [r.key, r.value]));
    const out = { ...DEFAULT_SETTINGS };
    if (map.has("ownerName")) out.ownerName = map.get("ownerName")!;
    if (map.has("ownerEmail")) out.ownerEmail = map.get("ownerEmail")!;
    if (map.has("location")) out.location = map.get("location")!;
    if (map.has("phone")) out.phone = map.get("phone")!;
    if (map.has("deliveryTimeline")) out.deliveryTimeline = map.get("deliveryTimeline")!;
    if (map.has("easypaisaNumber")) out.easypaisaNumber = map.get("easypaisaNumber")!;
    if (map.has("easypaisaTitle")) out.easypaisaTitle = map.get("easypaisaTitle")!;
    if (map.has("bankName")) out.bankName = map.get("bankName")!;
    if (map.has("bankTitle")) out.bankTitle = map.get("bankTitle")!;
    if (map.has("bankIban")) out.bankIban = map.get("bankIban")!;
    return out;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function getAdminBootstrap() {
  const { orders } = await import("@/db/schema");
  const [cats, prodRows, orderRows, recentOrders] = await Promise.all([
    getCategories(),
    db
      .select({
        p: products,
        reviewCount: sql<number>`COUNT(${reviews.id})`,
      })
      .from(products)
      .leftJoin(reviews, eq(reviews.productId, products.id))
      .groupBy(products.id)
      .orderBy(asc(products.name)),
    db.execute(sql`
      SELECT
        COUNT(*)::int AS order_count,
        COALESCE(SUM(total_cents), 0)::int AS revenue_cents
      FROM orders
    `),
    db
      .select()
      .from(orders)
      .orderBy(desc(orders.createdAt))
      .limit(10),
  ]);

  const reviewAgg = await db.execute(
    sql`SELECT COUNT(*)::int AS review_count FROM reviews`
  );

  return {
    categories: cats,
    products: prodRows.map((r) => ({ ...r.p, reviewCount: Number(r.reviewCount) })),
    stats: {
      productCount: prodRows.length,
      categoryCount: cats.length,
      reviewCount: Number(reviewAgg.rows[0]?.review_count ?? 0),
      orderCount: Number(orderRows.rows[0]?.order_count ?? 0),
      revenueCents: Number(orderRows.rows[0]?.revenue_cents ?? 0),
    },
    recentOrders,
    settings: await getSiteSettings(),
  };
}
