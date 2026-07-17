import type { Metadata } from "next";
import { CheckoutClient } from "@/components/checkout-client";
import { getSiteSettings } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout & Payment",
  description: "Complete your order via EasyPaisa, Bank Transfer, or Cash on Delivery (COD).",
};

export default async function CheckoutPage() {
  const settings = await getSiteSettings();
  return <CheckoutClient settings={settings} />;
}
