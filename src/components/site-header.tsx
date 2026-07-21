"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  Menu,
  Search,
  ShoppingBasket,
  Star,
  Truck,
  Gift,
  Sparkles,
  X,
  LayoutGrid,
  User,
} from "lucide-react";
import { CustomerAuthModal } from "@/components/customer-auth-modal";
import { cn } from "@/lib/utils";
import { cartCount, useCart } from "@/lib/cart-store";
import type { CategoryLite } from "@/lib/constants";

const TICKER = [
  { icon: Truck, text: "Cash on Delivery Available Across Pakistan · Free Shipping over Rs. 5,000" },
  { icon: Star, text: "4.9/5 Rating from Verified Customers" },
  { icon: Gift, text: "Fast Express Shipping in 2 to 4 Days" },
  { icon: Sparkles, text: "Khoofa Shopping ⭐ Official Dropshipping Store" },
];

function Ticker() {
  const loop = [...TICKER, ...TICKER, ...TICKER];
  return (
    <div className="bg-ink text-cream overflow-hidden">
      <div className="flex w-max animate-marquee items-center">
        {loop.map((t, i) => (
          <span
            key={i}
            className="flex items-center gap-2.5 px-8 py-2 text-[11px] font-bold tracking-[0.18em] uppercase whitespace-nowrap"
          >
            <t.icon size={13} className="text-butter" />
            {t.text}
          </span>
        ))}
      </div>
    </div>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "font-display text-[26px] leading-none font-semibold tracking-tight",
        className
      )}
    >
      Khoofa Shopping <span className="text-clay">⭐</span>
    </Link>
  );
}

export function SiteHeader({ categories }: { categories: CategoryLite[] }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const items = useCart((s) => s.items);
  const openCart = useCart((s) => s.openCart);
  const [hydrated, setHydrated] = useState(false);
  const pathname = usePathname();

  useEffect(() => setHydrated(true), []);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => setMenuOpen(false), [pathname]);

  const count = hydrated ? cartCount(items) : 0;

  const desktopNav = [
    { label: "Shop all", href: "/shop" },
    ...categories.slice(0, 4).map((c) => ({
      label: c.name.split(" ")[0],
      href: `/shop?collection=${c.slug}`,
    })),
    { label: "Contact Us", href: "/contact" },
  ];

  return (
    <header className="sticky top-0 z-40">
      <Ticker />
      <div
        className={cn(
          "border-b transition-all duration-300",
          scrolled
            ? "border-ink/8 bg-cream/85 shadow-[0_10px_30px_-18px_rgba(43,33,24,0.25)] backdrop-blur-xl"
            : "border-transparent bg-cream"
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 md:h-[72px] md:px-8">
          <div className="flex items-center gap-8">
            <Logo />
            <nav className="hidden items-center gap-1 lg:flex">
              {desktopNav.map((n, i) => (
                <Link
                  key={n.label + i}
                  href={n.href}
                  className={cn(
                    "flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[15px] font-semibold transition-colors",
                    n.label === "All categories"
                      ? "text-clay hover:bg-clay/10"
                      : "text-ink-soft hover:bg-ink/5 hover:text-ink"
                  )}
                >
                  {n.label === "All categories" && <LayoutGrid size={14} />}
                  {n.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/shop"
              aria-label="Search the store"
              className="hidden h-11 w-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink/5 sm:flex"
            >
              <Search size={20} />
            </Link>
            <button
              onClick={() => {
                setAuthMode("login");
                setAuthModalOpen(true);
              }}
              aria-label="Customer login"
              className="flex h-11 items-center gap-2 rounded-full border-2 border-ink/10 px-4 text-ink transition-all duration-300 hover:border-clay hover:bg-clay/5 sm:px-5"
            >
              <User size={18} />
              <span className="hidden text-[15px] font-semibold sm:inline">
                Login
              </span>
            </button>
            <button
              onClick={openCart}
              aria-label="Open your basket"
              className="group relative flex h-11 items-center gap-2 rounded-full bg-ink px-4 text-cream transition-all duration-300 hover:bg-clay hover:shadow-lift sm:px-5"
            >
              <ShoppingBasket size={19} />
              <span className="hidden text-[15px] font-semibold sm:inline">
                Basket
              </span>
              <span
                className={cn(
                  "flex h-5 min-w-5 items-center justify-center rounded-full bg-butter px-1 text-[11px] font-extrabold text-ink transition-transform duration-300",
                  count > 0 && "group-hover:scale-110"
                )}
              >
                {count}
              </span>
            </button>
            <button
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Open menu"
              className="flex h-11 w-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink/5 lg:hidden"
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* mobile menu */}
        <div
          className={cn(
            "grid overflow-hidden transition-[grid-template-rows] duration-300 lg:hidden",
            menuOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          )}
        >
          <div className="min-h-0">
            <nav className="flex flex-col gap-1.5 px-5 pb-5">
              <Link
                href="/shop"
                className="rounded-2xl bg-ink px-4 py-3 font-display text-lg font-medium text-cream shadow-[0_2px_10px_-6px_rgba(43,33,24,0.25)]"
              >
                Shop everything
              </Link>
              <Link
                href="/contact"
                className="rounded-2xl bg-clay px-4 py-3 font-display text-lg font-medium text-cream shadow-[0_2px_10px_-6px_rgba(43,33,24,0.25)]"
              >
                Contact Us / Support
              </Link>
              {categories.map((c) => (
                <Link
                  key={c.slug}
                  href={`/shop?collection=${c.slug}`}
                  className="rounded-2xl bg-paper px-4 py-3 font-display text-lg font-medium shadow-[0_2px_10px_-6px_rgba(43,33,24,0.25)]"
                >
                  {c.name}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </div>

      {/* Customer Auth Modal */}
      {authModalOpen && (
        <CustomerAuthModal
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          onSuccess={() => {
            setAuthModalOpen(false);
            window.location.reload();
          }}
          initialMode={authMode}
        />
      )}
    </header>
  );
}
