import type { Metadata } from "next";
import Link from "next/link";
import { Clock, ShieldCheck, Truck, RotateCcw } from "lucide-react";

export const metadata: Metadata = {
  title: "Shipping & Delivery Policy",
  description:
    "Learn about Khoofa Shopping ⭐ delivery timelines, Cash on Delivery (COD) availability, free shipping thresholds, and order tracking.",
};

export default function ShippingPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-12 md:px-8 md:py-16">
      <nav className="flex items-center gap-2 text-xs font-bold text-ink-soft uppercase tracking-wider">
        <Link href="/" className="hover:text-clay">Home</Link>
        <span>/</span>
        <span className="text-ink">Shipping Policy</span>
      </nav>

      <div className="mt-6">
        <h1 className="font-display text-4xl font-semibold tracking-tight md:text-5xl">
          Shipping & Delivery Policy
        </h1>
        <p className="mt-2 text-sm font-semibold text-ink-soft">
          Last updated: January 2026
        </p>
      </div>

      <div className="mt-10 space-y-8 text-[15.5px] leading-relaxed text-ink/85">
        <section className="rounded-[1.75rem] bg-paper p-8 shadow-soft">
          <h2 className="font-display text-2xl font-semibold text-ink flex items-center gap-3">
            <Truck className="text-clay" size={24} /> 1. Delivery Coverage & Timelines
          </h2>
          <p className="mt-3">
            At <strong>Khoofa Shopping ⭐</strong>, we partner with top logistics couriers to ensure fast and secure doorstep delivery across all regions.
          </p>
          <ul className="mt-4 space-y-2.5 list-disc pl-5 font-semibold text-ink-soft">
            <li><strong>Standard Delivery:</strong> 2 to 4 business days.</li>
            <li><strong>Express City Shipping:</strong> 1 to 2 business days in major urban hubs.</li>
            <li><strong>Order Processing Time:</strong> All orders received before 2:00 PM are dispatched on the same business day.</li>
          </ul>
        </section>

        <section className="rounded-[1.75rem] bg-paper p-8 shadow-soft">
          <h2 className="font-display text-2xl font-semibold text-ink flex items-center gap-3">
            <ShieldCheck className="text-sage-deep" size={24} /> 2. Shipping Charges & Free Shipping
          </h2>
          <div className="mt-4 space-y-3">
            <p>
              We keep our delivery rates transparent:
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-cream p-4">
                <span className="block font-extrabold text-clay text-lg">FREE Shipping</span>
                <span className="text-sm font-semibold text-ink-soft">On all orders over $75 USD</span>
              </div>
              <div className="rounded-2xl bg-cream p-4">
                <span className="block font-extrabold text-ink text-lg">$6.90 Flat Shipping</span>
                <span className="text-sm font-semibold text-ink-soft">Applied on orders under $75 USD</span>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-[1.75rem] bg-paper p-8 shadow-soft">
          <h2 className="font-display text-2xl font-semibold text-ink flex items-center gap-3">
            <Clock className="text-butter" size={24} /> 3. Cash on Delivery (COD) & Tracking
          </h2>
          <p className="mt-3">
            Cash on Delivery is available nationwide. Simply inspect your package upon arrival and pay cash directly to the rider. Once shipped, you will receive a tracking link via SMS/Email to monitor your dispatch status in real time.
          </p>
        </section>
      </div>
    </div>
  );
}
