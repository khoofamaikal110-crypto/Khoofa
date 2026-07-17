import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { humanize, slugify } from "@/lib/import-utils";

export async function POST(req: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { url } = await req.json();
    if (!url || typeof url !== "string" || !/^https?:\/\//i.test(url)) {
      return NextResponse.json(
        { error: "Please provide a valid product URL starting with http:// or https://" },
        { status: 400 }
      );
    }

    // Attempt to fetch the target URL
    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
    }).catch(() => null);

    let title = "";
    let description = "";
    let price = "";
    let images: string[] = [];

    if (response && response.ok) {
      const html = await response.text();

      // Parse OpenGraph & Meta Tags
      const ogTitleMatch = html.match(/<meta[^>]*property=["']og:title["'][^>]*content=["']([^"']+)["']/i) ||
        html.match(/<meta[^>]*content=["']([^"']+)["'][^>]*property=["']og:title["']/i) ||
        html.match(/<title[^>]*>([^<]+)<\/title>/i);
      if (ogTitleMatch) title = ogTitleMatch[1].trim();

      const ogDescMatch = html.match(/<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']+)["']/i) ||
        html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i);
      if (ogDescMatch) description = ogDescMatch[1].trim();

      const ogImageMatch = html.match(/<meta[^>]*property=["']og:image["'][^>]*content=["']([^"']+)["']/i) ||
        html.match(/<meta[^>]*content=["']([^"']+)["'][^>]*property=["']og:image["']/i);
      if (ogImageMatch) images.push(ogImageMatch[1].trim());

      // Look for price patterns ($12.99, PKR 3500, etc.)
      const priceMatch = html.match(/["']price["']:\s*["']?([\d.,]+)["']?/i) ||
        html.match(/["']amount["']:\s*["']?([\d.,]+)["']?/i) ||
        html.match(/Rs\.?\s*([\d,]+)/i) ||
        html.match(/\$\s*([\d,.]+)/);
      if (priceMatch) price = priceMatch[1].replace(/,/g, "");
    }

    // Clean up title
    if (title) {
      title = title.replace(/\s*[-|–].*$/, "").trim();
    } else {
      // Fallback title derived from URL slug
      const urlObj = new URL(url);
      const lastPath = urlObj.pathname.split("/").filter(Boolean).pop() || "Product";
      title = humanize(slugify(lastPath.replace(/\.html?$/i, "")));
    }

    if (images.length === 0) {
      images.push("https://images.pexels.com/photos/8483478/pexels-photo-8483478.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=800&w=1000");
    }

    return NextResponse.json({
      title: title || "New Supplier Product",
      description: description || `Premium product imported directly from supplier link (${url}).`,
      price: price ? Math.round(parseFloat(price) * (parseFloat(price) < 100 ? 280 : 1)) : 2999, // default PKR estimate
      image: images[0],
      additionalImages: images.slice(1, 3),
      category: "general",
      sourceUrl: url,
    });
  } catch (e) {
    console.error("URL Scrape failed:", e);
    return NextResponse.json(
      { error: "Could not automatically fetch details from this link. You can enter details manually below!" },
      { status: 500 }
    );
  }
}
