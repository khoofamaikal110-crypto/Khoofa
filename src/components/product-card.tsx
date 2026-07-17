"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Heart, Plus } from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";
import { useCart } from "@/lib/cart-store";
import { Stars } from "@/components/stars";
import type { ProductWithRating } from "@/lib/queries";

const BADGE_STYLES: Record<string, string> = {
  Bestseller: "bg-clay text-cream",
  "New in": "bg-sage text-cream",
  "Gift pick": "bg-rose text-ink",
  Handmade: "bg-butter text-ink",
};

export function ProductCard({ product }: { product: ProductWithRating }) {
  const addItem = useCart((s) => s.addItem);
  const [loved, setLoved] = useState(false);
  const second = product.images[1];

  return (
    <div className="group relative flex flex-col rounded-[26px] bg-paper p-3 shadow-[0_10px_30px_-18px_rgba(43,33,24,0.25)] transition-all duration-500 hover:-translate-y-1.5 hover:shadow-lift">
      <div className="relative overflow-hidden rounded-[18px] bg-cream-deep">
        <Link
          href={`/product/${product.slug}`}
          className="relative block aspect-[4/5]"
          aria-label={product.name}
        >
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={cn(
              "object-cover transition-all duration-700 group-hover:scale-[1.06]",
              second && "group-hover:opacity-0"
            )}
          />
          {second && (
            <Image
              src={second}
              alt={`${product.name} alternate view`}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover opacity-0 transition-all duration-700 group-hover:scale-[1.06] group-hover:opacity-100"
            />
          )}
        </Link>

        {product.badge && (
          <span
            className={cn(
              "absolute top-3 left-3 rounded-full px-3 py-1 text-[11px] font-extrabold tracking-wide uppercase",
              BADGE_STYLES[product.badge] ?? "bg-ink text-cream"
            )}
          >
            {product.badge}
          </span>
        )}

        <button
          onClick={() => setLoved((v) => !v)}
          aria-label="Save to wishlist"
          className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-paper/90 shadow-sm backdrop-blur transition-all hover:scale-110 active:scale-95"
        >
          <Heart
            size={16}
            className={cn(
              "transition-colors",
              loved ? "fill-clay text-clay" : "text-ink-soft"
            )}
          />
        </button>

        <button
          onClick={() =>
            addItem({
              slug: product.slug,
              name: product.name,
              priceCents: product.priceCents,
              image: product.images[0],
            })
          }
          aria-label={`Add ${product.name} to basket`}
          className="absolute right-3 bottom-3 flex h-11 items-center gap-2 rounded-full bg-ink px-4 text-sm font-bold text-cream opacity-100 shadow-soft transition-all duration-300 hover:bg-clay active:scale-95 md:translate-y-3 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100"
        >
          <Plus size={16} strokeWidth={2.5} />
          <span className="hidden sm:inline">Quick add</span>
        </button>
      </div>

      <div className="flex flex-1 flex-col px-2 pt-4 pb-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-extrabold tracking-[0.14em] text-ink-soft uppercase">
            {product.category}
          </span>
          {product.ratingCount > 0 && (
            <span className="flex items-center gap-1.5">
              <Stars rating={product.ratingAvg} />
              <span className="text-xs font-bold text-ink-soft">
                ({product.ratingCount})
              </span>
            </span>
          )}
        </div>
        <Link
          href={`/product/${product.slug}`}
          className="mt-1 font-display text-[19px] leading-snug font-medium transition-colors hover:text-clay"
        >
          {product.name}
        </Link>
        <p className="mt-0.5 line-clamp-1 text-[13.5px] text-ink-soft">
          {product.tagline}
        </p>
        <div className="mt-2.5 flex items-baseline gap-2">
          <span className="text-[17px] font-extrabold">
            {formatPrice(product.priceCents)}
          </span>
          {product.compareAtCents && (
            <span className="text-[14px] font-semibold text-ink-soft/70 line-through">
              {formatPrice(product.compareAtCents)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
