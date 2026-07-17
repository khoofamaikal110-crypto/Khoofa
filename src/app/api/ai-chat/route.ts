import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders, products } from "@/db/schema";
import { getSiteSettings } from "@/lib/queries";
import { eq, ilike, or } from "drizzle-orm";
import { formatPrice, FREE_SHIPPING_THRESHOLD, SHIPPING_FLAT } from "@/lib/utils";

type Message = { role: "user" | "assistant"; content: string };

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const messages: Message[] = Array.isArray(body.messages) ? body.messages : [];
    const lastUserMessage = messages.filter((m) => m.role === "user").pop()?.content || "";
    const lower = lastUserMessage.toLowerCase();

    const settings = await getSiteSettings();
    const allProducts = await db.select().from(products);

    // Check if the user is submitting an interactive direct order via AI Assistant
    if (body.action === "place_ai_order" && body.orderDetails) {
      const { name, phone, address, city, productSlug, quantity = 1 } = body.orderDetails;

      if (!name || !phone || !address || !city) {
        return NextResponse.json({
          reply: "Please provide your Full Name, Phone Number, City, and Delivery Address so I can confirm your order.",
          requiresDetails: true,
        });
      }

      const [item] = await db
        .select()
        .from(products)
        .where(eq(products.slug, productSlug))
        .limit(1);

      if (!item) {
        return NextResponse.json({
          reply: "I couldn't find that product in our inventory. Please select an available product.",
        });
      }

      const qty = Math.max(1, Math.min(10, Number(quantity) || 1));
      const subtotalCents = item.priceCents * qty;
      const shippingCents = subtotalCents >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FLAT;
      const totalCents = subtotalCents + shippingCents;

      const [newOrder] = await db
        .insert(orders)
        .values({
          customerName: name.trim(),
          email: `${phone.replace(/[^0-9]/g, "") || "customer"}@khoofa-chat.pk`,
          phone: phone.trim(),
          address: address.trim(),
          city: city.trim(),
          postcode: "00000",
          country: "Pakistan",
          items: [
            {
              slug: item.slug,
              name: item.name,
              priceCents: item.priceCents,
              qty,
              image: item.images[0] ?? "",
            },
          ],
          subtotalCents,
          shippingCents,
          totalCents,
          paymentMethod: "cod",
          paymentStatus: "cod_pending",
          orderSource: "ai_chat",
          status: "new",
        })
        .returning({ id: orders.id });

      const orderRef = `#ORD-${newOrder.id.slice(0, 8).toUpperCase()}`;

      return NextResponse.json({
        success: true,
        orderId: newOrder.id,
        orderRef,
        reply: `🎉 Great news! Your order ${orderRef} for **${qty}x ${item.name}** has been confirmed!\n\n` +
          `💰 **Total Payable:** ${formatPrice(totalCents)} (Cash on Delivery)\n` +
          `🚚 **Delivery Address:** ${address}, ${city}\n` +
          `⏱️ **Estimated Delivery:** ${settings.deliveryTimeline}\n\n` +
          `Our dispatch team is preparing your package. You will receive a confirmation call/SMS on ${phone}. Thank you for shopping with Khoofa!`,
      });
    }

    // Direct Delivery Query Intent
    if (lower.includes("delivery") || lower.includes("shipping time") || lower.includes("kab milega") || lower.includes("kitne din")) {
      return NextResponse.json({
        reply: `🚚 **Khoofa Nationwide Delivery Info:**\n\n` +
          `We deliver all across Pakistan (Sindh, Punjab, Balochistan, KPK, AJK).\n\n` +
          `⏱️ **Estimated Timeline:** ${settings.deliveryTimeline}\n` +
          `💵 **Shipping Rates:** FREE delivery on orders over ${formatPrice(FREE_SHIPPING_THRESHOLD)} (Flat ${formatPrice(SHIPPING_FLAT)} for lower amounts).\n` +
          `📦 **Payment:** Cash on Delivery (COD), EasyPaisa, or Bank Transfer available.`,
      });
    }

    // Direct Contact Query Intent
    if (lower.includes("owner") || lower.includes("contact") || lower.includes("whatsapp") || lower.includes("number")) {
      return NextResponse.json({
        reply: `📞 **Contact Khoofa Customer Support:**\n\n` +
          `👤 **Store Owner:** ${settings.ownerName}\n` +
          `💬 **WhatsApp Direct:** ${settings.phone}\n` +
          `📍 **Hub Location:** ${settings.location}\n\n` +
          `You can chat directly with us or ask me any question about our products!`,
      });
    }

    // Search and Recommend matching products
    const matched = allProducts.filter((p) => {
      const nameMatch = p.name.toLowerCase().includes(lower);
      const catMatch = p.category.toLowerCase().includes(lower) || p.collection.toLowerCase().includes(lower);
      const descMatch = p.description.toLowerCase().includes(lower) || p.tagline.toLowerCase().includes(lower);
      return nameMatch || catMatch || descMatch;
    });

    if (matched.length > 0) {
      const topProducts = matched.slice(0, 3);
      const itemsText = topProducts
        .map(
          (p) =>
            `• **${p.name}** — ${formatPrice(p.priceCents)}\n  *${p.tagline}*\n  🔍 Feature: ${p.description.slice(0, 120)}...\n  🔗 [/product/${p.slug}]`
        )
        .join("\n\n");

      return NextResponse.json({
        reply: `Here are the best recommendations from our catalog matching "${lastUserMessage}":\n\n${itemsText}\n\n` +
          `Would you like me to help you place an order for any of these items right now with Cash on Delivery? Just reply with the product name!`,
        products: topProducts.map((p) => ({
          slug: p.slug,
          name: p.name,
          priceCents: p.priceCents,
          image: p.images[0],
        })),
      });
    }

    // General AI Assistant Response for store browsing
    const featured = allProducts.filter((p) => p.featured).slice(0, 3);
    const featuredList = featured
      .map((p) => `• **${p.name}** (${formatPrice(p.priceCents)}) — *${p.tagline}*`)
      .join("\n");

    return NextResponse.json({
      reply: `Welcome to **Khoofa Store**! 👋 I am your AI Shopping Assistant.\n\n` +
        `I can help you find products, explain item quality and specs, answer delivery questions, or take your order directly in chat!\n\n` +
        `✨ **Trending Bestsellers Today:**\n${featuredList}\n\n` +
        `⏱️ **Nationwide Delivery:** ${settings.deliveryTimeline}\n\n` +
        `What product or category are you looking for today?`,
    });
  } catch (e) {
    console.error("AI Chat Error:", e);
    return NextResponse.json(
      { reply: "I'm experiencing a brief connection delay. Please feel free to browse our shop or chat on WhatsApp!" },
      { status: 500 }
    );
  }
}
