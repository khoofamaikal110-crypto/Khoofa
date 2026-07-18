"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ChevronDown,
  Gift,
  Leaf,
  Minus,
  Package,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBasket,
  Truck,
} from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";
import { useCart } from "@/lib/cart-store";
import { Stars } from "@/components/stars";
import type { ProductWithRating } from "@/lib/queries";

export function BuyPanel({ product }: { product: ProductWithRating }) {
  const router = useRouter();
  const addItem = useCart((s) => s.addItem);
  const [qty, setQty] = useState(1);
  const [open, setOpen] = useState(true);

  const lowStock = product.stock <= 20;

  const handleBuyNow = () => {
    addItem(
      {
        slug: product.slug,
        name: product.name,
        priceCents: product.priceCents,
        image: product.images[0],
        deliveryTime: product.deliveryTime,
      },
      qty
    );
    router.push("/checkout");
  };

  return (
    <div>
      <div className="flex items-center gap-2 text-[12px] font-extrabold tracking-[0.14em] uppercase">
        <span className="rounded-full bg-cream-deep px-3 py-1">
          {product.category}
        </span>
        {product.ages && (
          <span className="rounded-full bg-cream-deep px-3 py-1">
            Ages {product.ages}
          </span>
        )}
      </div>

      <h1 className="font-display mt-4 text-4xl font-semibold tracking-tight text-balance md:text-[3.2rem] md:leading-[1.02]">
        {product.name}
      </h1>
      <p className="mt-3 text-[17px] text-ink-soft">{product.tagline}</p>

      <div className="mt-4 flex items-center gap-2.5">
        <Stars rating={product.ratingAvg} size={17} />
        <span className="text-[14px] font-extrabold">{product.ratingAvg}</span>
        <a
          href="#reviews"
          className="text-[14px] font-bold text-ink-soft underline-offset-4 hover:text-clay hover:underline"
        >
          {product.ratingCount} reviews
        </a>
      </div>

      <div className="mt-6 flex items-baseline gap-3">
        <span className="font-display text-4xl font-semibold">
          {formatPrice(product.priceCents)}
        </span>
        {product.compareAtCents && (
          <>
            <span className="text-xl font-bold text-ink-soft/70 line-through">
              {formatPrice(product.compareAtCents)}
            </span>
            <span className="rounded-full bg-rose/40 px-2.5 py-1 text-[12px] font-extrabold text-clay-deep">
              Save {formatPrice(product.compareAtCents - product.priceCents)}
            </span>
          </>
        )}
      </div>

      <p className="mt-5 text-[15.5px] leading-relaxed">{product.description}</p>

      <div className="mt-7 space-y-3">
        <div className="flex flex-wrap items-stretch gap-3">
          <div className="flex h-14 items-center rounded-full border-2 border-ink/10 bg-paper">
            <button
              aria-label="Decrease quantity"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="flex h-full w-12 items-center justify-center rounded-l-full transition-colors hover:bg-ink/5"
            >
              <Minus size={16} />
            </button>
            <span className="w-8 text-center text-[17px] font-extrabold">
              {qty}
            </span>
            <button
              aria-label="Increase quantity"
              onClick={() => setQty((q) => Math.min(9, q + 1))}
              className="flex h-full w-12 items-center justify-center rounded-r-full transition-colors hover:bg-ink/5"
            >
              <Plus size={16} />
            </button>
          </div>

          <button
            onClick={() =>
              addItem(
                {
                  slug: product.slug,
                  name: product.name,
                  priceCents: product.priceCents,
                  image: product.images[0],
                  deliveryTime: product.deliveryTime,
                },
                qty
              )
            }
            className="group flex h-14 flex-1 items-center justify-center gap-2.5 rounded-full bg-paper border-2 border-ink text-[16px] font-bold text-ink transition-all duration-300 hover:bg-ink hover:text-cream active:scale-95"
          >
            <ShoppingBasket
              size={19}
              className="transition-transform duration-300 group-hover:-rotate-6"
            />
            Add to Basket — {formatPrice(product.priceCents * qty)}
          </button>
        </div>

        <button
          onClick={handleBuyNow}
          className="group flex h-14 w-full items-center justify-center gap-2.5 rounded-full bg-clay text-[16px] font-bold text-cream shadow-soft transition-all duration-300 hover:bg-clay-deep hover:shadow-lift active:scale-95"
        >
          Buy Now Direct
          <ArrowRight
            size={18}
            className="transition-transform duration-300 group-hover:translate-x-1"
          />
        </button>
      </div>

      <p
        className={cn(
          "mt-4 flex items-center gap-2 text-[13.5px] font-bold",
          lowStock ? "text-clay-deep" : "text-sage-deep"
        )}
      >
        <span
          className={cn(
            "h-2 w-2 rounded-full",
            lowStock ? "animate-pulse bg-clay" : "bg-sage"
          )}
        />
        {lowStock
          ? `Low stock alert — only ${product.stock} left in store`
          : "In stock and ready for immediate dispatch"}
      </p>

      <div className="mt-6 rounded-2xl bg-cream-deep/60 p-4 border border-ink/8 flex items-center gap-3">
        <Truck className="text-clay shrink-0" size={22} />
        <div className="text-xs font-bold text-ink leading-tight">
          Delivery Time
          <span className="block font-normal text-ink-soft mt-0.5">
            {product.deliveryTime}
          </span>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-2.5">
        {[
          { icon: Package, text: "Free shipping over $75" },
          { icon: RotateCcw, text: "30-day money back guarantee" },
          { icon: Gift, text: "Free gift wrap on request" },
          { icon: ShieldCheck, text: "Cash on Delivery available" },
        ].map((p) => (
          <div
            key={p.text}
            className="flex items-center gap-2.5 rounded-2xl bg-paper px-4 py-3 text-[13px] font-bold shadow-sm"
          >
            <p.icon size={16} className="shrink-0 text-sage-deep" />
            {p.text}
          </div>
        ))}
      </div>

      {/* details accordion */}
      <div className="mt-7 rounded-[1.5rem] border border-ink/8 bg-paper shadow-sm">
        <button
          onClick={() => setOpen((v) => !v)}
          className="flex w-full items-center justify-between px-6 py-4.5"
        >
          <span className="font-display text-lg font-semibold">
            Product details & specifications
          </span>
          <ChevronDown
            size={19}
            className={cn("transition-transform duration-300", open && "rotate-180")}
          />
        </button>
        <div
          className={cn(
            "grid transition-[grid-template-rows] duration-300",
            open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          )}
        >
          <div className="min-h-0 overflow-hidden">
            <ul className="space-y-2.5 px-6 pb-5">
              {product.details.length > 0 ? (
                product.details.map((d) => (
                  <li key={d} className="flex items-start gap-2.5 text-[14.5px]">
                    <Leaf size={14} className="mt-1 shrink-0 text-sage-deep" />
                    {d}
                  </li>
                ))
              ) : (
                <li className="flex items-start gap-2.5 text-[14.5px] text-ink-soft">
                  <Leaf size={14} className="mt-1 shrink-0 text-sage-deep" />
                  Premium quality materials, thoroughly tested before shipping.
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
