"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Check, ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  PRICE_BUCKETS,
  SORTS,
  type CategoryLite,
  type SortKey,
} from "@/lib/constants";

export type ShopParams = {
  collection?: string;
  q?: string;
  price?: string;
  sort: SortKey;
};

function buildQuery(params: ShopParams) {
  const sp = new URLSearchParams();
  if (params.collection) sp.set("collection", params.collection);
  if (params.q) sp.set("q", params.q);
  if (params.price) sp.set("price", params.price);
  if (params.sort && params.sort !== "featured") sp.set("sort", params.sort);
  const s = sp.toString();
  return s ? `/shop?${s}` : "/shop";
}

function FilterBody({
  params,
  categories,
}: {
  params: ShopParams;
  categories: CategoryLite[];
}) {
  const router = useRouter();

  const go = (next: Partial<ShopParams>) =>
    router.push(buildQuery({ ...params, ...next }));

  return (
    <div className="space-y-8">
      <div>
        <h3 className="font-display text-lg font-semibold">Categories</h3>
        <ul className="mt-3 space-y-1.5">
          <li>
            <button
              onClick={() => go({ collection: undefined })}
              className={cn(
                "flex w-full items-center justify-between rounded-full px-4 py-2.5 text-[14.5px] font-bold transition-all",
                !params.collection
                  ? "bg-ink text-cream"
                  : "text-ink-soft hover:bg-ink/5 hover:text-ink"
              )}
            >
              Everything
              {!params.collection && <Check size={15} />}
            </button>
          </li>
          {categories.map((c) => (
            <li key={c.slug}>
              <button
                onClick={() => go({ collection: c.slug })}
                className={cn(
                  "flex w-full items-center justify-between rounded-full px-4 py-2.5 text-[14.5px] font-bold transition-all",
                  params.collection === c.slug
                    ? "bg-ink text-cream"
                    : "text-ink-soft hover:bg-ink/5 hover:text-ink"
                )}
              >
                {c.name}
                {params.collection === c.slug && <Check size={15} />}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="font-display text-lg font-semibold">Price</h3>
        <ul className="mt-3 space-y-1.5">
          {PRICE_BUCKETS.map((b) => (
            <li key={b.id}>
              <button
                onClick={() =>
                  go({ price: params.price === b.id ? undefined : b.id })
                }
                className={cn(
                  "flex w-full items-center justify-between rounded-full px-4 py-2.5 text-[14.5px] font-bold transition-all",
                  params.price === b.id
                    ? "bg-clay text-cream"
                    : "text-ink-soft hover:bg-ink/5 hover:text-ink"
                )}
              >
                {b.label}
                {params.price === b.id && <Check size={15} />}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {(params.collection || params.q || params.price) && (
        <button
          onClick={() => router.push("/shop")}
          className="flex items-center gap-1.5 text-[13.5px] font-extrabold text-clay underline-offset-4 hover:underline"
        >
          <X size={14} /> Clear all filters
        </button>
      )}
    </div>
  );
}

export function ShopToolbar({
  params,
  totalCount,
}: {
  params: ShopParams;
  totalCount: number;
}) {
  const router = useRouter();
  const [q, setQ] = useState(params.q ?? "");

  useEffect(() => setQ(params.q ?? ""), [params.q]);

  function submitSearch(e: FormEvent) {
    e.preventDefault();
    router.push(buildQuery({ ...params, q: q.trim() || undefined }));
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <form
        onSubmit={submitSearch}
        className="flex h-12 flex-1 items-center gap-2 rounded-full border border-ink/10 bg-paper px-4 shadow-sm focus-within:border-clay/50"
      >
        <Search size={17} className="shrink-0 text-ink-soft" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search trains, bears, raincoats…"
          className="h-full w-full bg-transparent text-[14.5px] font-semibold outline-none placeholder:text-ink-soft/60"
        />
        {q && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setQ("");
              router.push(buildQuery({ ...params, q: undefined }));
            }}
            className="shrink-0 text-ink-soft hover:text-clay"
          >
            <X size={16} />
          </button>
        )}
      </form>

      <div className="relative">
        <select
          aria-label="Sort products"
          value={params.sort}
          onChange={(e) =>
            router.push(
              buildQuery({ ...params, sort: e.target.value as SortKey })
            )
          }
          className="h-12 cursor-pointer appearance-none rounded-full border border-ink/10 bg-paper pr-10 pl-5 text-[14px] font-bold shadow-sm outline-none hover:border-ink/25"
        >
          {SORTS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={16}
          className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-ink-soft"
        />
      </div>

      <span className="hidden text-[13.5px] font-bold text-ink-soft sm:inline">
        {totalCount} {totalCount === 1 ? "treasure" : "treasures"}
      </span>
    </div>
  );
}

export function MobileFilters({
  params,
  categories,
}: {
  params: ShopParams;
  categories: CategoryLite[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-4 lg:hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ink px-5 text-[14px] font-bold text-cream"
      >
        <SlidersHorizontal size={16} />
        {open ? "Hide filters" : "Filter by category & price"}
      </button>
      <div
        className={cn(
          "grid overflow-hidden transition-[grid-template-rows] duration-300",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        )}
      >
        <div className="min-h-0">
          <div className="mt-3 rounded-3xl bg-paper p-6 shadow-soft">
            <FilterBody params={params} categories={categories} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ShopSidebar({
  params,
  categories,
}: {
  params: ShopParams;
  categories: CategoryLite[];
}) {
  return (
    <aside className="sticky top-32 hidden self-start rounded-[1.75rem] bg-paper p-6 shadow-[0_10px_30px_-18px_rgba(43,33,24,0.25)] lg:block">
      <FilterBody params={params} categories={categories} />
    </aside>
  );
}
