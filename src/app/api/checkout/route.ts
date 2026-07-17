import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders, products } from "@/db/schema";
import { inArray } from "drizzle-orm";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FLAT } from "@/lib/utils";

type IncomingItem = { slug?: unknown; qty?: unknown };

export async function POST(req: Request) {
  try {
    const data = await req.json();

    const name = typeof data?.name === "string" ? data.name.trim() : "";
    const email = typeof data?.email === "string" ? data.email.trim() : "";
    const address = typeof data?.address === "string" ? data.address.trim() : "";
    const cityRaw = typeof data?.city === "string" ? data.city.trim() : "";
    const province = typeof data?.province === "string" ? data.province.trim() : "";
    const city = province ? `${cityRaw}, ${province}` : cityRaw;
    const postcode = typeof data?.postcode === "string" ? data.postcode.trim() : "00000";
    const country =
      typeof data?.country === "string" && data.country.trim()
        ? data.country.trim()
        : "Pakistan";
    const paymentMethod =
      data?.paymentMethod === "easypaisa"
        ? "easypaisa"
        : data?.paymentMethod === "card_transfer"
        ? "card_transfer"
        : "cod";
    const transactionId =
      typeof data?.transactionId === "string" ? data.transactionId.trim() : null;
    const items: IncomingItem[] = Array.isArray(data?.items) ? data.items : [];

    if (name.length < 2)
      return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return NextResponse.json({ error: "That email doesn't look right." }, { status: 400 });
    if (address.length < 6)
      return NextResponse.json({ error: "Please enter a street address." }, { status: 400 });
    if (cityRaw.length < 2)
      return NextResponse.json({ error: "Please specify your city." }, { status: 400 });
    if (items.length === 0)
      return NextResponse.json({ error: "Your basket is empty." }, { status: 400 });

    const wanted = new Map<string, number>();
    for (const it of items) {
      const slug = typeof it.slug === "string" ? it.slug : "";
      const qty = Math.floor(Number(it.qty));
      if (!slug || !Number.isFinite(qty) || qty < 1) continue;
      wanted.set(slug, Math.min(qty, 10));
    }
    if (wanted.size === 0)
      return NextResponse.json({ error: "Your basket is empty." }, { status: 400 });

    const rows = await db
      .select()
      .from(products)
      .where(inArray(products.slug, [...wanted.keys()]));

    if (rows.length !== wanted.size)
      return NextResponse.json(
        { error: "Something in your basket is no longer available." },
        { status: 400 }
      );

    const orderItems = rows.map((p) => ({
      slug: p.slug,
      name: p.name,
      priceCents: p.priceCents,
      qty: wanted.get(p.slug)!,
      image: p.images[0] ?? "",
    }));

    const subtotalCents = orderItems.reduce(
      (sum, i) => sum + i.priceCents * i.qty,
      0
    );
    const shippingCents =
      subtotalCents >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FLAT;
    const totalCents = subtotalCents + shippingCents;

    const [order] = await db
      .insert(orders)
      .values({
        customerName: name,
        email,
        address,
        city,
        postcode,
        country,
        items: orderItems,
        subtotalCents,
        shippingCents,
        totalCents,
        paymentMethod,
        transactionId,
        paymentStatus: paymentMethod === "cod" ? "cod_pending" : "submitted",
        status: "confirmed",
      })
      .returning({ id: orders.id });

    return NextResponse.json(
      { orderId: order.id, totalCents, shippingCents, subtotalCents },
      { status: 201 }
    );
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Checkout hiccup — please try again." },
      { status: 500 }
    );
  }
}
