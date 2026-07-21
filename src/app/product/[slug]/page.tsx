import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import {
  getCategoryBySlug,
  getProductBySlug,
  getProductReviews,
  getRelatedProducts,
} from "@/lib/queries";
import { ProductGallery } from "@/components/product-gallery";
import { BuyPanel } from "@/components/buy-panel";
import { ReviewsSection } from "@/components/reviews-section";
import { ProductCard } from "@/components/product-card";
import { Reveal } from "@/components/reveal";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product Not Found | Khoofa Shopping ⭐" };
  const price = (product.priceCents / 100).toFixed(2);
  return {
    title: `${product.name} - Rs. ${price} | Khoofa Shopping ⭐`,
    description: `${product.tagline} — ${product.description.slice(0, 150)}... Buy online at Khoofa Shopping ⭐ with Cash on Delivery and fast nationwide delivery.`,
    keywords: [product.name, product.category, product.collection, "dropshipping store", "buy online", "Khoofa Shopping"],
    openGraph: {
      title: `${product.name} | Khoofa Shopping ⭐`,
      description: product.tagline,
      type: "website",
      images: [
        {
          url: product.images[0],
          width: 800,
          height: 800,
          alt: product.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: product.name,
      description: product.tagline,
      images: [product.images[0]],
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [productReviews, related] = await Promise.all([
    getProductReviews(product.id),
    getRelatedProducts(product, 4),
  ]);

  const collection = await getCategoryBySlug(product.collection);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.tagline,
    image: product.images,
    offers: {
      "@type": "Offer",
      priceCurrency: "USD",
      price: (product.priceCents / 100).toFixed(2),
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
    aggregateRating:
      product.ratingCount > 0
        ? {
            "@type": "AggregateRating",
            ratingValue: product.ratingAvg,
            reviewCount: product.ratingCount,
          }
        : undefined,
  };

  return (
    <div className="mx-auto max-w-7xl px-5 py-8 md:px-8 md:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav className="flex flex-wrap items-center gap-1.5 text-[13px] font-bold text-ink-soft">
        <Link href="/" className="hover:text-clay">
          Home
        </Link>
        <ChevronRight size={14} />
        <Link href="/shop" className="hover:text-clay">
          Shop
        </Link>
        {collection && (
          <>
            <ChevronRight size={14} />
            <Link
              href={`/shop?collection=${collection.slug}`}
              className="hover:text-clay"
            >
              {collection.name}
            </Link>
          </>
        )}
        <ChevronRight size={14} />
        <span className="text-ink">{product.name}</span>
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-14">
        <ProductGallery
          images={product.images}
          name={product.name}
          badge={product.badge}
          videoUrl={product.videoUrl}
        />
        <BuyPanel product={product} />
      </div>

      <div className="mt-16 md:mt-24">
        <ReviewsSection
          productSlug={product.slug}
          productId={product.id}
          ratingAvg={product.ratingAvg}
          ratingCount={product.ratingCount}
          initialReviews={productReviews}
        />
      </div>

      <div className="mt-16 md:mt-24">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">
              You may also love
            </h2>
            {collection && (
              <Link
                href={`/shop?collection=${collection.slug}`}
                className="text-[15px] font-extrabold underline-offset-4 hover:text-clay hover:underline"
              >
                More from {collection.name}
              </Link>
            )}
          </div>
        </Reveal>
        <div className="mt-8 grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
          {related.map((p, i) => (
            <Reveal key={p.id} delay={i * 0.06}>
              <ProductCard product={p} />
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}
