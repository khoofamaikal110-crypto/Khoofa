import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, PackageSearch } from "lucide-react";
import { getCategories, getShopProducts } from "@/lib/queries";
import { SORTS, type SortKey } from "@/lib/constants";
import { ProductCard } from "@/components/product-card";
import {
  MobileFilters,
  ShopSidebar,
  ShopToolbar,
  type ShopParams,
} from "@/components/shop-controls";
import { Reveal } from "@/components/reveal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop everything",
  description:
    "Browse the full Khoofa Shopping ⭐ store: fashion, electronics, home goods, toys, beauty and more — filter by category or price, sort to your heart's content.",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const params: ShopParams = {
    collection: typeof sp.collection === "string" ? sp.collection : undefined,
    q: typeof sp.q === "string" && sp.q.trim() ? sp.q : undefined,
    price: typeof sp.price === "string" ? sp.price : undefined,
    sort: SORTS.some((s) => s.id === sp.sort)
      ? (sp.sort as SortKey)
      : "featured",
  };

  const [products, categories] = await Promise.all([
    getShopProducts(params),
    getCategories(),
  ]);
  const collection = params.collection
    ? categories.find((c) => c.slug === params.collection)
    : undefined;

  return (
    <div className="mx-auto max-w-7xl px-5 py-8 md:px-8 md:py-12">
      {/* breadcrumb + heading */}
      <nav className="flex items-center gap-1.5 text-[13px] font-bold text-ink-soft">
        <Link href="/" className="hover:text-clay">
          Home
        </Link>
        <ChevronRight size={14} />
        <span className="text-ink">Shop</span>
        {collection && (
          <>
            <ChevronRight size={14} />
            <span className="text-ink">{collection.name}</span>
          </>
        )}
      </nav>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl font-semibold tracking-tight text-balance md:text-[3.4rem] md:leading-none">
            {collection ? collection.name : "The whole store"}
          </h1>
          <p className="mt-3 max-w-xl text-[15.5px] text-ink-soft">
            {collection
              ? collection.blurb
              : params.q
                ? `Showing everything matching “${params.q}”.`
                : "Every product, every department — filter by category or price, sort to your heart's content."}
          </p>
        </div>
      </div>

      <div className="mt-8 lg:grid lg:grid-cols-[260px_1fr] lg:gap-10">
        <ShopSidebar
          params={params}
          categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
        />

        <div className="min-w-0">
          <ShopToolbar params={params} totalCount={products.length} />
          <MobileFilters
            params={params}
            categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
          />

          {products.length > 0 ? (
            <div
              key={JSON.stringify(params)}
              className="mt-6 grid grid-cols-2 gap-4 md:gap-6 xl:grid-cols-3"
            >
              {products.map((p, i) => (
                <Reveal key={p.id} delay={Math.min(i, 8) * 0.05}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="mt-6 flex min-h-[420px] flex-col items-center justify-center rounded-[2rem] bg-paper p-10 text-center shadow-soft">
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-cream-deep">
                <PackageSearch size={32} className="text-ink-soft" />
              </span>
              <h2 className="font-display mt-5 text-3xl font-semibold">
                Nothing in this corner of the toy box
              </h2>
              <p className="mt-2 max-w-sm text-[15px] text-ink-soft">
                Try a different search or clear the filters — the bestsellers are
                never far away.
              </p>
              <div className="mt-6 flex gap-3">
                <Link
                  href="/shop"
                  className="flex h-12 items-center rounded-full bg-ink px-7 font-bold text-cream transition-colors hover:bg-clay"
                >
                  Clear filters
                </Link>
                <Link
                  href="/shop?sort=rating"
                  className="flex h-12 items-center rounded-full border-2 border-ink/12 px-7 font-bold transition-colors hover:border-ink"
                >
                  Top rated
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
