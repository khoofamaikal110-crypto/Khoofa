import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Asterisk,
  BadgePercent,
  Check,
  HeartHandshake,
  Leaf,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import { 
  getCategories, 
  getFeaturedCategories, 
  getFeaturedProducts,
  getNewArrivals,
  getBestDeals,
  getTrendingProducts
} from "@/lib/queries";
import { ACCENT_BG } from "@/lib/constants";
import { Reveal } from "@/components/reveal";
import { ProductCard } from "@/components/product-card";
import { NewsletterForm } from "@/components/newsletter";
import { Stars } from "@/components/stars";

export const dynamic = "force-dynamic";

function MarqueeStrip({ words }: { words: string[] }) {
  const loop = [...words, ...words];
  return (
    <div className="relative -rotate-1 border-y-2 border-ink/80 bg-butter py-3.5">
      <div className="flex w-max animate-marquee items-center">
        {loop.map((w, i) => (
          <span
            key={i}
            className="flex items-center gap-4 px-4 font-display text-xl font-medium whitespace-nowrap text-ink md:text-2xl"
          >
            {w}
            <Asterisk className="text-clay" size={22} />
          </span>
        ))}
      </div>
    </div>
  );
}

export default async function HomePage() {
  const [categories, featuredCats, featured, newProducts, deals, trending] = await Promise.all([
    getCategories(),
    getFeaturedCategories(4),
    getFeaturedProducts(12),
    getNewArrivals(12),
    getBestDeals(12),
    getTrendingProducts(12),
  ]);

  const marqueeWords = [
    ...categories.map((c) => c.name),
    "Free gift wrap",
    "30-day returns",
  ];

  return (
    <div className="overflow-x-clip">
      {/* ————— HERO ————— */}
      <section className="texture-dots relative">
        <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-rose/40 blur-3xl" />
        <div className="pointer-events-none absolute top-40 -right-32 h-[28rem] w-[28rem] rounded-full bg-sky/30 blur-3xl" />

        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 pt-10 pb-16 md:grid-cols-2 md:px-8 md:pt-16 lg:gap-16">
          <div className="relative z-10">
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-paper px-4 py-1.5 text-[12.5px] font-extrabold tracking-[0.14em] uppercase shadow-sm">
                <Sparkles size={14} className="text-clay" />
                Fresh drops across 7 departments
              </span>
            </Reveal>

            <Reveal delay={0.08}>
              <h1 className="font-display mt-6 text-[13vw] leading-[0.95] font-semibold tracking-tight text-balance sm:text-6xl lg:text-[5.2rem]">
                Good things
                <br />
                for{" "}
                <span className="relative inline-block">
                  <span className="relative z-10">every</span>
                  <span className="absolute inset-x-[-6px] bottom-1 z-0 h-[0.55em] -rotate-1 rounded-lg bg-butter" />
                </span>{" "}
                day
              </h1>
            </Reveal>

            <Reveal delay={0.16}>
              <p className="mt-6 max-w-md text-[17px] leading-relaxed text-ink-soft">
                Fashion, tech, home goods, toys and more — a curated marketplace
                where every product earns its shelf. Honestly priced, quickly
                shipped, gift-wrapped free.
              </p>
            </Reveal>

            <Reveal delay={0.24}>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/shop"
                  className="group flex h-14 items-center gap-2 rounded-full bg-clay px-8 text-[16px] font-bold text-cream shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:bg-clay-deep hover:shadow-lift"
                >
                  Shop everything
                  <ArrowRight
                    size={19}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </Link>
                <Link
                  href="#story"
                  className="flex h-14 items-center rounded-full border-2 border-ink/12 px-8 text-[16px] font-bold transition-all duration-300 hover:border-ink hover:bg-ink hover:text-cream"
                >
                  Our story
                </Link>
              </div>
            </Reveal>

            <Reveal delay={0.32}>
              <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
                <div>
                  <p className="font-display text-2xl font-semibold">4.9</p>
                  <Stars rating={5} className="mt-0.5" />
                  <p className="mt-1 text-xs font-bold text-ink-soft">
                    from 12,000+ reviews
                  </p>
                </div>
                <div className="h-10 w-px bg-ink/10" />
                <div>
                  <p className="font-display text-2xl font-semibold">
                    {categories.length}
                  </p>
                  <p className="mt-1 text-xs font-bold text-ink-soft">
                    curated departments
                  </p>
                </div>
                <div className="h-10 w-px bg-ink/10" />
                <div>
                  <p className="font-display text-2xl font-semibold">30 days</p>
                  <p className="mt-1 text-xs font-bold text-ink-soft">
                    easy, no-fuss returns
                  </p>
                </div>
              </div>
            </Reveal>
          </div>

          {/* hero image */}
          <Reveal delay={0.1} className="relative">
            <div className="relative mx-auto aspect-[5/6] w-full max-w-[520px]">
              <div className="absolute -inset-4 -rotate-2 rounded-t-full rounded-b-[3rem] border-2 border-dashed border-clay/40" />
              <div className="relative h-full w-full overflow-hidden rounded-t-full rounded-b-[3rem] shadow-lift">
                <Image
                  src="/images/hero.jpg"
                  alt="Curated lifestyle products arranged in a warm terracotta alcove"
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 520px"
                  className="object-cover"
                />
              </div>

              {/* floating chip: free shipping */}
              <div
                className="animate-float absolute top-16 -left-4 flex items-center gap-2.5 rounded-full bg-paper py-2.5 pr-5 pl-3 shadow-lift sm:-left-10"
                style={{ "--float-rot": "-4deg" } as CSSProperties}
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sage/20 text-sage-deep">
                  <Truck size={17} />
                </span>
                <span className="text-[13px] leading-tight font-extrabold">
                  Free shipping
                  <span className="block text-[11px] font-bold text-ink-soft">
                    on orders over Rs. 5,000
                  </span>
                </span>
              </div>

              {/* floating chip: price promise */}
              <div
                className="animate-float-slow absolute -right-3 bottom-16 flex w-48 items-center gap-3 rounded-2xl bg-paper p-3 shadow-lift sm:-right-8"
                style={{ "--float-rot": "3deg" } as CSSProperties}
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose/30 text-clay">
                  <BadgePercent size={20} />
                </span>
                <span className="text-[12.5px] leading-tight font-extrabold">
                  Fair pricing
                  <span className="block text-[11px] font-bold text-ink-soft">
                    checked weekly against the big guys
                  </span>
                </span>
              </div>

              {/* spinning badge */}
              <div className="absolute -bottom-8 left-4 h-28 w-28">
                <svg
                  viewBox="0 0 100 100"
                  className="animate-spin-slow h-full w-full"
                >
                  <defs>
                    <path
                      id="circlePath"
                      d="M 50,50 m -38,0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0"
                    />
                  </defs>
                  <circle cx="50" cy="50" r="50" className="fill-ink" />
                  <text className="fill-cream text-[10.5px] font-bold tracking-[2.5px] uppercase">
                    <textPath href="#circlePath">
                      khoofa shopping ⭐ · good things · every day ·
                    </textPath>
                  </text>
                  <Star
                    className="text-butter"
                    x="41"
                    y="41"
                    width="18"
                    height="18"
                    fill="currentColor"
                  />
                </svg>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ————— TRUST BADGES ————— */}
      <section className="bg-paper border-y border-ink/8 py-6">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
            {[
              { icon: Truck, title: "Cash on Delivery", desc: "Pay when you receive" },
              { icon: ShieldCheck, title: "Secure Payment", desc: "100% protected checkout" },
              { icon: BadgePercent, title: "Best Prices", desc: "Guaranteed lowest rates" },
              { icon: RotateCcw, title: "7-Day Returns", desc: "Easy return policy" },
            ].map((badge, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-clay/10 text-clay">
                  <badge.icon size={22} />
                </span>
                <div>
                  <p className="text-[14px] font-bold text-ink">{badge.title}</p>
                  <p className="text-[12px] text-ink-soft">{badge.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ————— MARQUEE ————— */}
      <MarqueeStrip words={marqueeWords} />

      {/* ————— CATEGORIES HORIZONTAL SCROLL ————— */}
      <section className="mx-auto max-w-7xl px-5 pt-12 md:px-8 md:pt-16">
        <Reveal>
          <div className="flex items-center justify-between gap-4 mb-6">
            <h2 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">
              Shop by Category
            </h2>
            <Link
              href="/shop"
              className="group flex items-center gap-1.5 text-[14px] font-extrabold text-clay hover:underline"
            >
              See All
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>
        
        <div className="no-scrollbar -mx-5 overflow-x-auto px-5 md:-mx-8 md:px-8">
          <div className="flex gap-4 pb-2">
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/shop?collection=${c.slug}`}
                className="group relative flex h-40 w-40 shrink-0 flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-ink/8 bg-paper transition-all hover:border-clay hover:shadow-soft md:h-48 md:w-48"
              >
                <Image
                  src={c.image}
                  alt={c.name}
                  fill
                  sizes="(max-width: 768px) 160px, 192px"
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-transparent" />
                <span className="relative z-10 px-3 text-center text-[14px] font-bold text-cream md:text-[15px]">
                  {c.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ————— TRENDING PRODUCTS ————— */}
      <section className="mx-auto max-w-7xl px-5 pt-16 md:px-8 md:pt-20">
        <Reveal>
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <p className="text-[12px] font-extrabold tracking-[0.2em] text-clay uppercase">
                Hot Right Now
              </p>
              <h2 className="font-display mt-1 text-2xl font-semibold tracking-tight md:text-3xl">
                Trending Products
              </h2>
            </div>
            <Link
              href="/shop?sort=rating"
              className="group flex items-center gap-1.5 text-[14px] font-extrabold text-clay hover:underline"
            >
              See All
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>

        <div className="no-scrollbar -mx-5 overflow-x-auto px-5 md:-mx-8 md:px-8">
          <div className="flex gap-4 pb-4">
            {trending.map((p) => (
              <div key={p.id} className="w-56 shrink-0 md:w-64">
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ————— NEW ARRIVALS ————— */}
      <section className="mx-auto max-w-7xl px-5 pt-16 md:px-8 md:pt-20">
        <Reveal>
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <p className="text-[12px] font-extrabold tracking-[0.2em] text-sage uppercase">
                Just Landed
              </p>
              <h2 className="font-display mt-1 text-2xl font-semibold tracking-tight md:text-3xl">
                New Arrivals
              </h2>
            </div>
            <Link
              href="/shop?sort=newest"
              className="group flex items-center gap-1.5 text-[14px] font-extrabold text-clay hover:underline"
            >
              See All
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>

        <div className="no-scrollbar -mx-5 overflow-x-auto px-5 md:-mx-8 md:px-8">
          <div className="flex gap-4 pb-4">
            {newProducts.map((p) => (
              <div key={p.id} className="w-56 shrink-0 md:w-64">
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ————— BEST DEALS ————— */}
      <section className="mx-auto max-w-7xl px-5 pt-16 md:px-8 md:pt-20">
        <Reveal>
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <p className="text-[12px] font-extrabold tracking-[0.2em] text-rose uppercase">
                Limited Time Offers
              </p>
              <h2 className="font-display mt-1 text-2xl font-semibold tracking-tight md:text-3xl">
                Best Deals
              </h2>
            </div>
            <Link
              href="/shop?sort=price-asc"
              className="group flex items-center gap-1.5 text-[14px] font-extrabold text-clay hover:underline"
            >
              See All
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>

        <div className="no-scrollbar -mx-5 overflow-x-auto px-5 md:-mx-8 md:px-8">
          <div className="flex gap-4 pb-4">
            {deals.map((p) => (
              <div key={p.id} className="w-56 shrink-0 md:w-64">
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ————— FEATURED PRODUCTS ————— */}
      <section className="mx-auto max-w-7xl px-5 pt-16 md:px-8 md:pt-20">
        <Reveal>
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <p className="text-[12px] font-extrabold tracking-[0.2em] text-butter uppercase">
                Editor&apos;s Pick
              </p>
              <h2 className="font-display mt-1 text-2xl font-semibold tracking-tight md:text-3xl">
                Featured Products
              </h2>
            </div>
            <Link
              href="/shop"
              className="group flex items-center gap-1.5 text-[14px] font-extrabold text-clay hover:underline"
            >
              See All
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>

        <div className="no-scrollbar -mx-5 overflow-x-auto px-5 md:-mx-8 md:px-8">
          <div className="flex gap-4 pb-4">
            {featured.map((p) => (
              <div key={p.id} className="w-56 shrink-0 md:w-64">
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ————— PERKS ————— */}
      <section className="mx-auto max-w-7xl px-5 pt-20 md:px-8 md:pt-28">
        <div className="grid gap-4 md:grid-cols-4">
          {[
            {
              icon: Truck,
              title: "Express Nationwide Shipping",
              text: "Free over Rs. 5,000. Flat Rs. 250 under. Cash on Delivery across Pakistan in 2–4 days.",
              bg: "bg-sky/25",
            },
            {
              icon: Leaf,
              title: "Gentle on the planet",
              text: "Plastic-free packaging and carbon-aware shipping on every order.",
              bg: "bg-sage/25",
            },
            {
              icon: ShieldCheck,
              title: "Quality, audited",
              text: "Every product inspected before it ever touches the shelf. If it's listed, it passed.",
              bg: "bg-butter/40",
            },
            {
              icon: HeartHandshake,
              title: "30-day easy returns",
              text: "Not convinced? Send it back — no questions, no forms, no fuss.",
              bg: "bg-rose/30",
            },
          ].map((perk, i) => (
            <Reveal key={perk.title} delay={i * 0.07}>
              <div className="h-full rounded-[1.75rem] bg-paper p-6 shadow-[0_10px_30px_-18px_rgba(43,33,24,0.25)] transition-transform duration-300 hover:-translate-y-1">
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl ${perk.bg}`}
                >
                  <perk.icon size={22} className="text-ink" />
                </span>
                <h3 className="font-display mt-4 text-xl font-semibold">
                  {perk.title}
                </h3>
                <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-soft">
                  {perk.text}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ————— STORY ————— */}
      <section id="story" className="mx-auto max-w-7xl px-5 pt-20 md:px-8 md:pt-32">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <Reveal className="relative">
            <div className="texture-grid absolute -top-8 -left-8 -z-10 h-full w-full rounded-[3rem]" />
            <div className="relative aspect-[4/3] -rotate-2 overflow-hidden rounded-[3rem] shadow-lift transition-transform duration-700 hover:rotate-0">
              <Image
                src="https://images.pexels.com/photos/8285751/pexels-photo-8285751.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=900&w=1200"
                alt="Ceramics and home goods on wooden table"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="absolute -right-4 -bottom-6 rotate-3 rounded-2xl bg-butter px-5 py-3 shadow-lift md:-right-8">
              <p className="font-display text-lg leading-tight font-semibold">
                Est. 2019 · still asking
                <br />
                &ldquo;would we buy this again?&rdquo;
              </p>
            </div>
          </Reveal>

          <div>
            <Reveal>
              <p className="text-[12.5px] font-extrabold tracking-[0.2em] text-clay uppercase">
                Our story
              </p>
              <h2 className="font-display mt-2 text-4xl font-semibold tracking-tight text-balance md:text-5xl">
                A general store with strong opinions
              </h2>
              <p className="mt-5 text-[16.5px] leading-relaxed text-ink-soft">
                Khoofa Shopping ⭐ started as a single shelf of things we loved and
                couldn&apos;t find elsewhere. Today it&apos;s seven departments
                and growing — but the rule hasn&apos;t changed: every product is
                bought, used and argued over by our team before it&apos;s
                listed. If we wouldn&apos;t gift it, we don&apos;t sell it.
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <ul className="mt-7 space-y-3.5">
                {[
                  "Every product personally tested by the team",
                  "Small batches — we sell out rather than markdown",
                  "Fair pricing checked weekly against big retailers",
                  "1% of every order funds community projects",
                ].map((line) => (
                  <li key={line} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sage/25 text-sage-deep">
                      <Check size={14} strokeWidth={3} />
                    </span>
                    <span className="text-[15.5px] font-semibold">{line}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ————— NEWSLETTER ————— */}
      <section className="mx-auto max-w-3xl px-5 pt-20 md:px-8 md:pt-32">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.5rem] bg-paper p-10 text-center shadow-soft md:p-14">
            <Sparkles className="mx-auto text-clay" size={28} />
            <h2 className="font-display mt-4 text-3xl font-semibold md:text-4xl">
              Get 10% off your first order
            </h2>
            <p className="mx-auto mt-3 max-w-md text-[15px] text-ink-soft">
              Join 12,000+ smart shoppers. New drops, secret sales, and zero spam.
            </p>
            <div className="mt-8">
              <NewsletterForm />
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
