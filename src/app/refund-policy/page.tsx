import type { Metadata } from "next";
import Link from "next/link";
import { RotateCcw, ShieldCheck, CheckCircle2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Return & Refund Policy",
  description:
    "Khoofa Shopping ⭐ hassle-free 30-day return policy. Easy money-back guarantee, damaged product replacements, and return procedures.",
};

export default function RefundPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-12 md:px-8 md:py-16">
      <nav className="flex items-center gap-2 text-xs font-bold text-ink-soft uppercase tracking-wider">
        <Link href="/" className="hover:text-clay">Home</Link>
        <span>/</span>
        <span className="text-ink">Return & Refund Policy</span>
      </nav>

      <div className="mt-6">
        <h1 className="font-display text-4xl font-semibold tracking-tight md:text-5xl">
          Return & Refund Guarantee
        </h1>
        <p className="mt-2 text-sm font-semibold text-ink-soft">
          30-Day Risk-Free Shopping Guarantee
        </p>
      </div>

      <div className="mt-10 space-y-8 text-[15.5px] leading-relaxed text-ink/85">
        <section className="rounded-[1.75rem] bg-paper p-8 shadow-soft">
          <h2 className="font-display text-2xl font-semibold text-ink flex items-center gap-3">
            <RotateCcw className="text-clay" size={24} /> 1. 30-Day Money-Back Guarantee
          </h2>
          <p className="mt-3">
            We want you to shop with complete peace of mind. If you are not satisfied with your purchase for any reason, you may return the item within <strong>30 days</strong> of delivery for a full refund or exchange.
          </p>
        </section>

        <section className="rounded-[1.75rem] bg-paper p-8 shadow-soft">
          <h2 className="font-display text-2xl font-semibold text-ink flex items-center gap-3">
            <CheckCircle2 className="text-sage-deep" size={24} /> 2. Eligibility Criteria
          </h2>
          <ul className="mt-4 space-y-2.5 list-disc pl-5 font-semibold text-ink-soft">
            <li>Item must be unused and in original product packaging.</li>
            <li>Receipt or proof of order (order ID or confirmation email) is presented.</li>
            <li>Damaged or defective goods are replaced immediately free of shipping cost.</li>
          </ul>
        </section>

        <section className="rounded-[1.75rem] bg-paper p-8 shadow-soft">
          <h2 className="font-display text-2xl font-semibold text-ink flex items-center gap-3">
            <ShieldCheck className="text-butter" size={24} /> 3. How to Initiate a Return
          </h2>
          <p className="mt-3">
            Contact our customer support team directly via WhatsApp or email (<code>khoofamaikal110@gmail.com</code>). Our courier will schedule an easy parcel pickup or guide you through the process within 24 hours.
          </p>
        </section>
      </div>
    </div>
  );
}
