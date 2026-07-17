"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
  type InputHTMLAttributes,
} from "react";
import { motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Building2,
  Check,
  Copy,
  CreditCard,
  Loader2,
  Lock,
  Mail,
  QrCode,
  ShieldCheck,
  ShoppingBasket,
  Smartphone,
  Truck,
} from "lucide-react";
import type { SiteSettings } from "@/lib/queries";
import { cartSubtotal, useCart } from "@/lib/cart-store";
import {
  cn,
  formatPrice,
  FREE_SHIPPING_THRESHOLD,
  PAKISTAN_PROVINCES,
  SHIPPING_FLAT,
} from "@/lib/utils";

function Field({
  label,
  error,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-extrabold text-ink-soft">
        {label}
      </span>
      <input
        {...props}
        className={cn(
          "h-13 w-full rounded-2xl border bg-cream px-4 text-[15px] font-semibold outline-none transition-colors placeholder:font-normal placeholder:text-ink-soft/60",
          error ? "border-clay" : "border-ink/10 focus:border-clay/60"
        )}
      />
      {error && (
        <span className="mt-1 block text-[12.5px] font-bold text-clay-deep">
          {error}
        </span>
      )}
    </label>
  );
}

export function CheckoutClient({
  settings,
}: {
  settings?: SiteSettings;
}) {
  const items = useCart((s) => s.items);
  const clearCart = useCart((s) => s.clearCart);
  const [hydrated, setHydrated] = useState(false);
  const [pending, setPending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<
    "cod" | "easypaisa" | "card_transfer"
  >("cod");
  const [transactionId, setTransactionId] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [success, setSuccess] = useState<{
    orderId: string;
    totalCents: number;
    paymentMethod: "cod" | "easypaisa" | "card_transfer";
    transactionId?: string;
    customerName: string;
    address: string;
    city: string;
  } | null>(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    address: "",
    city: "",
    province: "Sindh",
    postcode: "",
    country: "Pakistan",
  });

  useEffect(() => setHydrated(true), []);

  const set = (key: keyof typeof form) => (e: ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const subtotal = cartSubtotal(items);
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FLAT;
  const total = subtotal + shipping;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    setPending(true);
    if ((paymentMethod === "easypaisa" || paymentMethod === "card_transfer") && !transactionId.trim()) {
      setFormError("Please enter your Payment Transaction ID / Reference Number.");
      return;
    }

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          paymentMethod,
          transactionId: transactionId.trim() || undefined,
          items: items.map((i) => ({ slug: i.slug, qty: i.qty })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Checkout failed.");
      setSuccess({
        orderId: data.orderId,
        totalCents: data.totalCents,
        paymentMethod,
        transactionId: transactionId.trim() || undefined,
        customerName: form.name,
        address: form.address,
        city: `${form.city}, ${form.province}`,
      });
      clearCart();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Checkout failed.");
    } finally {
      setPending(false);
    }
  }

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-5xl px-5 py-20">
        <div className="h-80 animate-pulse rounded-[2rem] bg-cream-deep" />
      </div>
    );
  }

  /* ————— SUCCESS SCREEN ————— */
  if (success) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-16 text-center md:py-20">
        <motion.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", damping: 12, stiffness: 200 }}
          className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-sage text-cream shadow-lift"
        >
          <Check size={44} strokeWidth={3} />
        </motion.div>

        <h1 className="font-display mt-7 text-4xl font-semibold tracking-tight md:text-5xl">
          Order Placed Successfully!
        </h1>
        <p className="mx-auto mt-3 max-w-md text-[16px] text-ink-soft">
          Thank you, <span className="font-bold text-ink">{success.customerName}</span>! Your order{" "}
          <span className="font-mono font-extrabold text-ink">
            #{success.orderId.slice(0, 8).toUpperCase()}
          </span>{" "}
          has been confirmed and dispatched for preparation.
        </p>

        <div className="mx-auto mt-8 rounded-[2rem] bg-paper p-6 text-left shadow-soft space-y-4">
          <h2 className="font-display text-xl font-semibold text-ink border-b border-ink/8 pb-3">
            Order Receipt & Delivery Summary
          </h2>

          <div className="grid gap-3 sm:grid-cols-2 text-sm font-semibold">
            <div>
              <span className="block text-xs font-bold text-ink-soft uppercase">Payment Method</span>
              <span className="font-extrabold text-clay">
                {success.paymentMethod === "cod"
                  ? "Cash on Delivery (COD)"
                  : success.paymentMethod === "easypaisa"
                  ? "EasyPaisa Mobile Payment"
                  : "Bank / Card Transfer"}
              </span>
              {success.transactionId && (
                <span className="block text-xs font-mono font-bold text-ink text-nowrap mt-0.5">
                  TRX ID: {success.transactionId}
                </span>
              )}
            </div>
            <div>
              <span className="block text-xs font-bold text-ink-soft uppercase">Amount Due</span>
              <span className="font-extrabold text-ink">{formatPrice(success.totalCents)}</span>
            </div>
            <div className="sm:col-span-2">
              <span className="block text-xs font-bold text-ink-soft uppercase">Delivery Address</span>
              <span className="text-ink">{success.address}, {success.city}</span>
            </div>
          </div>

          <div className="rounded-xl bg-cream p-4 border border-ink/8 flex items-center gap-3 text-xs font-extrabold text-sage-deep">
            <Truck size={20} className="shrink-0 text-sage-deep" />
            Expected Delivery: 2 to 4 Business Days nationwide. Tracking SMS will be sent shortly.
          </div>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/shop"
            className="flex h-13 items-center rounded-full bg-clay px-8 font-bold text-cream shadow-soft transition-all hover:bg-clay-deep hover:shadow-lift"
          >
            Continue Shopping
          </Link>
          <Link
            href="/contact"
            className="flex h-13 items-center rounded-full border-2 border-ink/12 px-8 font-bold transition-colors hover:border-ink"
          >
            Track Order / Need Help?
          </Link>
        </div>
      </div>
    );
  }

  /* ————— EMPTY BASKET ————— */
  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-5 py-24 text-center">
        <span className="flex h-24 w-24 items-center justify-center rounded-full bg-cream-deep">
          <ShoppingBasket size={36} className="text-ink-soft" />
        </span>
        <h1 className="font-display mt-6 text-4xl font-semibold">
          Your shopping cart is empty
        </h1>
        <p className="mt-3 text-[16px] text-ink-soft">
          Browse our collections and pick your favorite items to proceed with order checkout.
        </p>
        <Link
          href="/shop"
          className="mt-8 flex h-13 items-center gap-2 rounded-full bg-ink px-8 font-bold text-cream transition-colors hover:bg-clay"
        >
          Explore All Products
          <ArrowRight size={17} />
        </Link>
      </div>
    );
  }

  /* ————— CHECKOUT FORM ————— */
  return (
    <div className="mx-auto max-w-6xl px-5 py-10 md:px-8 md:py-14">
      <Link
        href="/shop"
        className="flex w-fit items-center gap-1.5 text-[14px] font-extrabold text-ink-soft transition-colors hover:text-clay"
      >
        <ArrowLeft size={16} /> Back to the shop
      </Link>
      <h1 className="font-display mt-4 text-4xl font-semibold tracking-tight md:text-5xl">
        Complete Your Order
      </h1>
      <p className="mt-2 text-[15.5px] text-ink-soft">
        Fast express dispatch · Free gift wrap included
      </p>

      <form
        onSubmit={submit}
        className="mt-10 grid items-start gap-8 lg:grid-cols-[1fr_420px]"
      >
        {/* left: details form */}
        <div className="space-y-6">
          <section className="rounded-[1.75rem] bg-paper p-6 shadow-soft md:p-8">
            <h2 className="font-display flex items-center gap-2.5 text-2xl font-semibold">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-butter text-[15px] font-extrabold">
                1
              </span>
              Contact Information
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field
                label="Full name"
                placeholder="Full Name"
                value={form.name}
                onChange={set("name")}
                required
                autoComplete="name"
              />
              <Field
                label="Email"
                type="email"
                placeholder="email@example.com"
                value={form.email}
                onChange={set("email")}
                required
                autoComplete="email"
              />
            </div>
          </section>

          <section className="rounded-[1.75rem] bg-paper p-6 shadow-soft md:p-8">
            <h2 className="font-display flex items-center gap-2.5 text-2xl font-semibold">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-butter text-[15px] font-extrabold">
                2
              </span>
              Shipping Address
            </h2>
            <div className="mt-5 grid gap-4">
              <Field
                label="Street address & Building"
                placeholder="House #, Street address, Area"
                value={form.address}
                onChange={set("address")}
                required
                autoComplete="street-address"
              />
              <div className="grid gap-4 sm:grid-cols-3">
                <Field
                  label="City"
                  placeholder="e.g. Karachi, Lahore, Quetta"
                  value={form.city}
                  onChange={set("city")}
                  required
                  autoComplete="address-level2"
                />
                <label className="block">
                  <span className="mb-1.5 block text-[13px] font-extrabold text-ink-soft">
                    Province / State
                  </span>
                  <select
                    value={form.province}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, province: e.target.value }))
                    }
                    className="h-13 w-full rounded-2xl border border-ink/10 bg-cream px-4 text-[15px] font-semibold outline-none focus:border-clay/60"
                  >
                    {PAKISTAN_PROVINCES.map((prov) => (
                      <option key={prov} value={prov}>
                        {prov}
                      </option>
                    ))}
                  </select>
                </label>
                <Field
                  label="Country"
                  value={form.country}
                  onChange={set("country")}
                  required
                  readOnly
                  autoComplete="country-name"
                />
              </div>
            </div>
          </section>

          <section className="rounded-[1.75rem] bg-paper p-6 shadow-soft md:p-8">
            <h2 className="font-display flex items-center gap-2.5 text-2xl font-semibold">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-butter text-[15px] font-extrabold">
                3
              </span>
              Payment Option
            </h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => setPaymentMethod("cod")}
                className={cn(
                  "flex flex-col items-start gap-2 rounded-2xl p-4 border-2 transition-all text-left",
                  paymentMethod === "cod"
                    ? "border-clay bg-cream shadow-sm"
                    : "border-ink/10 bg-paper hover:border-ink/20"
                )}
              >
                <div className="flex items-center justify-between w-full">
                  <Banknote size={22} className={paymentMethod === "cod" ? "text-clay" : "text-ink-soft"} />
                  <span className={cn("h-3.5 w-3.5 rounded-full border-2", paymentMethod === "cod" ? "border-clay bg-clay" : "border-ink/30")} />
                </div>
                <span className="font-extrabold text-[14px] text-ink">Cash on Delivery</span>
                <span className="text-[11.5px] text-ink-soft font-medium leading-tight">
                  Pay cash directly to courier rider upon parcel delivery.
                </span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod("easypaisa")}
                className={cn(
                  "flex flex-col items-start gap-2 rounded-2xl p-4 border-2 transition-all text-left",
                  paymentMethod === "easypaisa"
                    ? "border-clay bg-cream shadow-sm"
                    : "border-ink/10 bg-paper hover:border-ink/20"
                )}
              >
                <div className="flex items-center justify-between w-full">
                  <Smartphone size={22} className={paymentMethod === "easypaisa" ? "text-clay" : "text-ink-soft"} />
                  <span className={cn("h-3.5 w-3.5 rounded-full border-2", paymentMethod === "easypaisa" ? "border-clay bg-clay" : "border-ink/30")} />
                </div>
                <span className="font-extrabold text-[14px] text-ink">EasyPaisa Mobile</span>
                <span className="text-[11.5px] text-ink-soft font-medium leading-tight">
                  Send payment via EasyPaisa app to owner account.
                </span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod("card_transfer")}
                className={cn(
                  "flex flex-col items-start gap-2 rounded-2xl p-4 border-2 transition-all text-left",
                  paymentMethod === "card_transfer"
                    ? "border-clay bg-cream shadow-sm"
                    : "border-ink/10 bg-paper hover:border-ink/20"
                )}
              >
                <div className="flex items-center justify-between w-full">
                  <Building2 size={22} className={paymentMethod === "card_transfer" ? "text-clay" : "text-ink-soft"} />
                  <span className={cn("h-3.5 w-3.5 rounded-full border-2", paymentMethod === "card_transfer" ? "border-clay bg-clay" : "border-ink/30")} />
                </div>
                <span className="font-extrabold text-[14px] text-ink">Bank Card / IBAN</span>
                <span className="text-[11.5px] text-ink-soft font-medium leading-tight">
                  Direct transfer from your bank app or credit/debit card.
                </span>
              </button>
            </div>

            {/* EasyPaisa payment instructions */}
            {paymentMethod === "easypaisa" && (
              <div className="mt-4 rounded-2xl bg-cream-deep/70 p-5 border border-ink/10 space-y-3">
                <div className="flex items-center gap-2 text-clay font-extrabold text-sm uppercase tracking-wider">
                  <Smartphone size={18} /> EasyPaisa Payment Account Details
                </div>
                <div className="grid gap-2 text-xs font-semibold sm:grid-cols-2 bg-paper p-3.5 rounded-xl border border-ink/8">
                  <div>
                    <span className="block text-ink-soft uppercase">Account Title</span>
                    <span className="font-extrabold text-ink text-sm">
                      {settings?.easypaisaTitle || "Rahib Ali Rind Baloch"}
                    </span>
                  </div>
                  <div>
                    <span className="block text-ink-soft uppercase">EasyPaisa Mobile Number</span>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-clay text-sm">
                        {settings?.easypaisaNumber || "03708203561"}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(settings?.easypaisaNumber || "03708203561");
                          setCopiedKey("easypaisa");
                          setTimeout(() => setCopiedKey(null), 2000);
                        }}
                        className="rounded bg-cream px-2 py-0.5 text-[10px] font-extrabold text-ink border hover:bg-ink hover:text-cream"
                      >
                        {copiedKey === "easypaisa" ? "Copied!" : "Copy"}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="text-xs font-semibold text-ink-soft">
                  Send <strong>{formatPrice(total)}</strong> to the EasyPaisa number above, then enter your Transaction ID (TRX ID) below to verify order.
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-ink uppercase mb-1">
                    EasyPaisa TRX ID / Reference Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    placeholder="e.g. 9823104812"
                    className="h-12 w-full rounded-xl border border-ink/15 bg-paper px-4 font-mono font-bold text-ink text-sm outline-none focus:border-clay"
                  />
                </div>
              </div>
            )}

            {/* Bank Transfer payment instructions */}
            {paymentMethod === "card_transfer" && (
              <div className="mt-4 rounded-2xl bg-cream-deep/70 p-5 border border-ink/10 space-y-3">
                <div className="flex items-center gap-2 text-clay font-extrabold text-sm uppercase tracking-wider">
                  <Building2 size={18} /> Bank Account & Card Transfer Details
                </div>
                <div className="grid gap-2 text-xs font-semibold sm:grid-cols-3 bg-paper p-3.5 rounded-xl border border-ink/8">
                  <div>
                    <span className="block text-ink-soft uppercase">Bank Name</span>
                    <span className="font-extrabold text-ink text-sm">
                      {settings?.bankName || "Meezan Bank Limited"}
                    </span>
                  </div>
                  <div>
                    <span className="block text-ink-soft uppercase">Account Title</span>
                    <span className="font-extrabold text-ink text-sm">
                      {settings?.bankTitle || "Rahib Ali Rind Baloch"}
                    </span>
                  </div>
                  <div>
                    <span className="block text-ink-soft uppercase">Account IBAN</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-extrabold text-clay text-xs truncate">
                        {settings?.bankIban || "PK36MEZN0099200102030405"}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(settings?.bankIban || "PK36MEZN0099200102030405");
                          setCopiedKey("bank");
                          setTimeout(() => setCopiedKey(null), 2000);
                        }}
                        className="rounded bg-cream px-2 py-0.5 text-[10px] font-extrabold text-ink border hover:bg-ink hover:text-cream"
                      >
                        {copiedKey === "bank" ? "Copied!" : "Copy"}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="text-xs font-semibold text-ink-soft">
                  Transfer <strong>{formatPrice(total)}</strong> to the IBAN above via your Bank App / Card, then enter your transaction reference number below.
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-ink uppercase mb-1">
                    Bank Reference / Transaction ID *
                  </label>
                  <input
                    type="text"
                    required
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    placeholder="e.g. FT2601928301"
                    className="h-12 w-full rounded-xl border border-ink/15 bg-paper px-4 font-mono font-bold text-ink text-sm outline-none focus:border-clay"
                  />
                </div>
              </div>
            )}

            <p className="mt-4 flex items-center gap-2 text-xs font-bold text-sage-deep bg-sage/15 p-3 rounded-xl">
              <ShieldCheck size={16} /> 256-Bit SSL Encrypted & Secure Checkout
            </p>
          </section>

          {formError && (
            <p className="rounded-2xl bg-rose/30 px-5 py-3.5 text-[14px] font-bold text-clay-deep">
              {formError}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="group flex h-15 w-full items-center justify-center gap-2.5 rounded-full bg-clay text-[17px] font-bold text-cream shadow-soft transition-all duration-300 hover:bg-clay-deep hover:shadow-lift disabled:opacity-60"
          >
            {pending ? (
              <>
                <Loader2 size={19} className="animate-spin" />
                Processing Order…
              </>
            ) : (
              <>
                Confirm Order — {formatPrice(total)}
                <ArrowRight
                  size={19}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </>
            )}
          </button>
        </div>

        {/* right: order summary sidebar */}
        <aside className="rounded-[1.75rem] bg-ink p-6 text-cream shadow-lift md:p-7 lg:sticky lg:top-28">
          <h2 className="font-display text-2xl font-semibold">Order Summary</h2>
          <ul className="mt-5 space-y-4 max-h-80 overflow-y-auto pr-1">
            {items.map((i) => (
              <li key={i.slug} className="flex items-center gap-3.5">
                <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-cream-deep">
                  <Image
                    src={i.image}
                    alt={i.name}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                  <span className="absolute right-1 bottom-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-butter px-1 text-[11px] font-extrabold text-ink">
                    {i.qty}
                  </span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14.5px] leading-snug font-bold">
                    {i.name}
                  </span>
                  <span className="text-[12.5px] font-semibold text-cream/60">
                    {formatPrice(i.priceCents)} each
                  </span>
                </span>
                <span className="text-[14.5px] font-extrabold">
                  {formatPrice(i.priceCents * i.qty)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-6 space-y-2.5 border-t border-cream/15 pt-5 text-[14.5px] font-bold">
            <div className="flex justify-between text-cream/75">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-cream/75">
              <span>Shipping</span>
              <span className={shipping === 0 ? "text-butter" : ""}>
                {shipping === 0 ? "FREE" : formatPrice(shipping)}
              </span>
            </div>
            <div className="flex justify-between pt-1">
              <span className="font-display text-xl">Total Payable</span>
              <span className="font-display text-2xl font-semibold text-butter">
                {formatPrice(total)}
              </span>
            </div>
          </div>

          {shipping > 0 && (
            <p className="mt-4 flex items-start gap-2 rounded-xl bg-cream/8 px-3.5 py-3 text-[12.5px] leading-snug font-bold text-cream/80">
              <Truck size={15} className="mt-0.5 shrink-0 text-butter" />
              Add {formatPrice(FREE_SHIPPING_THRESHOLD - subtotal)} more to unlock
              free nationwide shipping.
            </p>
          )}
        </aside>
      </form>
    </div>
  );
}
