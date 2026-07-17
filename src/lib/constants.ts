import type { Category } from "@/db/schema";

export type CategoryLite = { slug: string; name: string };

const img = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=800&w=1000`;

// Emergency fallback used only if the database is unreachable —
// the real source of truth is the `categories` table.
export const FALLBACK_CATEGORIES: Category[] = [
  {
    id: 1,
    slug: "fashion",
    name: "Fashion & Apparel",
    blurb: "Wardrobe staples in honest fabrics, cut to outlast the season.",
    image: img(8483478),
    accent: "clay",
    featured: true,
    position: 1,
  },
  {
    id: 2,
    slug: "electronics",
    name: "Electronics & Gadgets",
    blurb: "Sound, light and tech that earns its place on your desk.",
    image: img(3394656),
    accent: "sky",
    featured: true,
    position: 2,
  },
  {
    id: 3,
    slug: "home",
    name: "Home & Living",
    blurb: "Candles, ceramics and textures that make a house a home.",
    image: img(26939371),
    accent: "sage",
    featured: true,
    position: 3,
  },
  {
    id: 4,
    slug: "toys",
    name: "Toys & Games",
    blurb: "Open-ended play and wooden wonders, made to be handed down.",
    image: img(6693300),
    accent: "butter",
    featured: true,
    position: 4,
  },
  {
    id: 5,
    slug: "beauty",
    name: "Beauty & Wellness",
    blurb: "Small-batch skincare and slow-down rituals for busy weeks.",
    image: img(6167444),
    accent: "rose",
    featured: false,
    position: 5,
  },
  {
    id: 6,
    slug: "sports",
    name: "Sports & Outdoors",
    blurb: "Gear for slow mornings, stretch breaks and long weekends.",
    image: img(4793328),
    accent: "clay",
    featured: false,
    position: 6,
  },
  {
    id: 7,
    slug: "kids",
    name: "Kids & Baby",
    blurb: "Soft-organic layers and nursery treasures for the little ones.",
    image: img(12603180),
    accent: "sky",
    featured: false,
    position: 7,
  },
];

export const ACCENT_BG: Record<string, string> = {
  clay: "bg-clay",
  sage: "bg-sage",
  butter: "bg-butter",
  sky: "bg-sky",
  rose: "bg-rose",
};

export const PRICE_BUCKETS = [
  { id: "under-3000", label: "Under Rs. 3,000", test: (c: number) => c < 3000 },
  { id: "3000-6000", label: "Rs. 3,000 – Rs. 6,000", test: (c: number) => c >= 3000 && c <= 6000 },
  { id: "6000-10000", label: "Rs. 6,000 – Rs. 10,000", test: (c: number) => c > 6000 && c <= 10000 },
  { id: "over-10000", label: "Over Rs. 10,000", test: (c: number) => c > 10000 },
] as const;

export type SortKey = "featured" | "price-asc" | "price-desc" | "newest" | "rating";

export const SORTS: { id: SortKey; label: string }[] = [
  { id: "featured", label: "Featured" },
  { id: "rating", label: "Top rated" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "newest", label: "Newest" },
];
