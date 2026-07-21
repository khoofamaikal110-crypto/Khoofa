import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Fredoka, Nunito_Sans } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CartDrawer } from "@/components/cart-drawer";
import { LiveChat } from "@/components/live-chat";
import { getCategories } from "@/lib/queries";

const fredoka = Fredoka({
  subsets: ["latin"],
  variable: "--font-fredoka",
});

const nunito = Nunito_Sans({
  subsets: ["latin"],
  variable: "--font-nunito",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://khoofa.com"),
  title: {
    default: "Khoofa Shopping ⭐ — Premium General Online Store & Dropshipping",
    template: "%s · Khoofa Shopping ⭐",
  },
  description:
    "Shop trending fashion, electronics, home decor, toys, and essentials on Khoofa Shopping. Cash on delivery nationwide, 30-day money back guarantee, and express shipping.",
  keywords: [
    "Khoofa Shopping store",
    "online shopping",
    "dropshipping store",
    "electronics",
    "fashion online",
    "home decor",
    "cash on delivery",
    "buy online Pakistan",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://khoofa.com",
    siteName: "Khoofa Shopping ⭐",
    title: "Khoofa Shopping ⭐ — Good Things For Every Day",
    description: "Trending products in fashion, electronics, home, and beauty with Cash on Delivery.",
  },
};

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const categories = await getCategories();
  const lite = categories.map((c) => ({ slug: c.slug, name: c.name }));

  const storeSchema = {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    name: "Khoofa Shopping ⭐",
    description: "Multi-category online marketplace and dropshipping store.",
    url: process.env.NEXT_PUBLIC_SITE_URL || "https://khoofa.com",
    logo: `${process.env.NEXT_PUBLIC_SITE_URL || "https://khoofa.com"}/images/hero.jpg`,
    priceRange: "$$",
    paymentAccepted: "Cash, Credit Card, Bank Transfer",
    currenciesAccepted: "USD, PKR",
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+92-370-8203561",
      contactType: "customer service",
      email: "khoofamaikal110@gmail.com",
    },
  };

  return (
    <html lang="en" className={`${fredoka.variable} ${nunito.variable}`}>
      <body className="flex min-h-screen flex-col bg-cream font-sans text-ink antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(storeSchema) }}
        />
        <SiteHeader categories={lite} />
        <main className="flex-1">{children}</main>
        <SiteFooter categories={lite} />
        <CartDrawer />
        <LiveChat />
      </body>
    </html>
  );
}
