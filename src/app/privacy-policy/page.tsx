import type { Metadata } from "next";
import Link from "next/link";
import { Lock, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Khoofa Shopping ⭐ commitment to customer data protection, secure transactions, and privacy standards.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-12 md:px-8 md:py-16">
      <nav className="flex items-center gap-2 text-xs font-bold text-ink-soft uppercase tracking-wider">
        <Link href="/" className="hover:text-clay">Home</Link>
        <span>/</span>
        <span className="text-ink">Privacy Policy</span>
      </nav>

      <div className="mt-6">
        <h1 className="font-display text-4xl font-semibold tracking-tight md:text-5xl">
          Privacy & Security Policy
        </h1>
        <p className="mt-2 text-sm font-semibold text-ink-soft">
          Your personal data is fully encrypted and safe with Khoofa Shopping ⭐.
        </p>
      </div>

      <div className="mt-10 space-y-8 text-[15.5px] leading-relaxed text-ink/85">
        <section className="rounded-[1.75rem] bg-paper p-8 shadow-soft">
          <h2 className="font-display text-2xl font-semibold text-ink flex items-center gap-3">
            <Lock className="text-clay" size={24} /> Data Collection & Protection
          </h2>
          <p className="mt-3">
            At Khoofa Shopping ⭐, we only collect information necessary to fulfill your orders — such as shipping address, full name, contact number, and email. We never sell, trade, or share your contact details with third-party advertisers.
          </p>
        </section>

        <section className="rounded-[1.75rem] bg-paper p-8 shadow-soft">
          <h2 className="font-display text-2xl font-semibold text-ink flex items-center gap-3">
            <ShieldCheck className="text-sage-deep" size={24} /> Secure Checkout
          </h2>
          <p className="mt-3">
            All customer credentials and payment method choices are processed securely over encrypted 256-bit SSL transport. Cash on Delivery transactions do not store credit card details.
          </p>
        </section>
      </div>
    </div>
  );
}
