"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Minus, Plus, ShoppingBasket, Trash2, Truck, X } from "lucide-react";
import { cartSubtotal, useCart } from "@/lib/cart-store";
import { FREE_SHIPPING_THRESHOLD, formatPrice } from "@/lib/utils";

export function CartDrawer() {
  const { items, isOpen, closeCart, updateQty, removeItem } = useCart();
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeCart();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, closeCart]);

  const subtotal = cartSubtotal(items);
  const away = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(1, subtotal / FREE_SHIPPING_THRESHOLD);

  return (
    <AnimatePresence>
      {hydrated && isOpen && (
        <>
          <motion.div
            key="backdrop"
            className="fixed inset-0 z-50 bg-ink/45 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
          />
          <motion.aside
            key="panel"
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[430px] flex-col bg-paper shadow-lift"
            initial={{ x: "105%" }}
            animate={{ x: 0 }}
            exit={{ x: "105%" }}
            transition={{ type: "spring", damping: 30, stiffness: 260 }}
            role="dialog"
            aria-label="Shopping basket"
          >
            <div className="flex items-center justify-between border-b border-ink/8 px-6 py-5">
              <h2 className="font-display text-2xl font-semibold">
                Your basket
                <span className="ml-2 align-middle text-sm font-sans font-bold text-ink-soft">
                  {items.reduce((n, i) => n + i.qty, 0)} items
                </span>
              </h2>
              <button
                onClick={closeCart}
                aria-label="Close basket"
                className="flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-ink/5"
              >
                <X size={20} />
              </button>
            </div>

            {items.length > 0 ? (
              <>
                <div className="border-b border-ink/8 px-6 py-4">
                  <p className="flex items-center gap-2 text-[13px] font-bold text-ink-soft">
                    <Truck size={15} className="text-sage-deep" />
                    {away > 0 ? (
                      <>
                        You&apos;re {formatPrice(away)} away from{" "}
                        <span className="text-clay">free shipping</span>
                      </>
                    ) : (
                      <span className="text-sage-deep">
                        You&apos;ve unlocked free shipping!
                      </span>
                    )}
                  </p>
                  <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-cream-deep">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-sage to-sage-deep"
                      initial={false}
                      animate={{ width: `${progress * 100}%` }}
                      transition={{ type: "spring", damping: 25, stiffness: 200 }}
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto px-6">
                  <AnimatePresence initial={false}>
                    {items.map((item) => (
                      <motion.div
                        key={item.slug}
                        layout
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 40 }}
                        className="flex gap-4 border-b border-ink/6 py-5 last:border-none"
                      >
                        <Link
                          href={`/product/${item.slug}`}
                          onClick={closeCart}
                          className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-cream-deep"
                        >
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            sizes="96px"
                            className="object-cover"
                          />
                        </Link>
                        <div className="flex flex-1 flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              href={`/product/${item.slug}`}
                              onClick={closeCart}
                              className="font-display text-[17px] leading-snug font-medium hover:text-clay"
                            >
                              {item.name}
                            </Link>
                            <button
                              onClick={() => removeItem(item.slug)}
                              aria-label={`Remove ${item.name}`}
                              className="mt-0.5 text-ink-soft transition-colors hover:text-clay"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                          <div className="mt-auto flex items-center justify-between pt-2">
                            <div className="flex items-center rounded-full border border-ink/10">
                              <button
                                aria-label="Decrease quantity"
                                onClick={() => updateQty(item.slug, item.qty - 1)}
                                className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-ink/5"
                              >
                                <Minus size={14} />
                              </button>
                              <span className="w-7 text-center text-sm font-bold">
                                {item.qty}
                              </span>
                              <button
                                aria-label="Increase quantity"
                                onClick={() => updateQty(item.slug, item.qty + 1)}
                                className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-ink/5"
                              >
                                <Plus size={14} />
                              </button>
                            </div>
                            <span className="text-[15px] font-extrabold">
                              {formatPrice(item.priceCents * item.qty)}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                <div className="border-t border-ink/8 bg-cream px-6 py-5">
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-[15px] font-semibold text-ink-soft">
                      Subtotal
                    </span>
                    <span className="font-display text-2xl font-semibold">
                      {formatPrice(subtotal)}
                    </span>
                  </div>
                  <p className="mb-4 text-xs text-ink-soft">
                    Shipping &amp; taxes calculated at checkout. Gift wrap included
                    free.
                  </p>
                  <Link
                    href="/checkout"
                    onClick={closeCart}
                    className="group flex h-14 w-full items-center justify-center gap-2 rounded-full bg-clay text-[16px] font-bold text-cream shadow-soft transition-all duration-300 hover:bg-clay-deep hover:shadow-lift"
                  >
                    Checkout
                    <ArrowRight
                      size={18}
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </Link>
                  <button
                    onClick={closeCart}
                    className="mt-3 w-full text-center text-[14px] font-bold text-ink-soft underline-offset-4 hover:underline"
                  >
                    Keep exploring
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
                <span className="flex h-20 w-20 items-center justify-center rounded-full bg-cream-deep">
                  <ShoppingBasket size={32} className="text-ink-soft" />
                </span>
                <div>
                  <p className="font-display text-2xl font-semibold">
                    Your basket is feeling light
                  </p>
                  <p className="mt-1 text-[15px] text-ink-soft">
                    Fill it with good things — the shelves are waiting.
                  </p>
                </div>
                <Link
                  href="/shop"
                  onClick={closeCart}
                  className="mt-2 flex h-12 items-center rounded-full bg-ink px-7 font-bold text-cream transition-colors hover:bg-clay"
                >
                  Browse the shop
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
