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
    let category = "general";

    if (response && response.ok) {
      const html = await response.text();
      const urlObj = new URL(url);
      const isMarkaz = urlObj.hostname.includes("markaz.app");

      // Markaz-specific parsing
      if (isMarkaz) {
        // Extract product name from Markaz
        const markazTitleMatch = 
          html.match(/<h1[^>]*class=["'][^"']*product-title[^"']*["'][^>]*>([^<]+)<\/h1>/i) ||
          html.match(/<h1[^>]*>([^<]+)<\/h1>/i) ||
          html.match(/["']title["']:\s*["']([^"']+)["']/i) ||
          html.match(/["']name["']:\s*["']([^"']+)["']/i);
        if (markazTitleMatch) title = markazTitleMatch[1].trim();

        // Extract price from Markaz (usually in PKR)
        const markazPriceMatch = 
          html.match(/Rs\.?\s*([\d,]+)/i) ||
          html.match(/PKR\s*([\d,]+)/i) ||
          html.match(/["']price["']:\s*["']?([\d.,]+)["']?/i) ||
          html.match(/["']sellingPrice["']:\s*["']?([\d.,]+)["']?/i) ||
          html.match(/["']amount["']:\s*["']?([\d.,]+)["']?/i);
        if (markazPriceMatch) price = markazPriceMatch[1].replace(/,/g, "");

        // Extract description from Markaz
        const markazDescMatch = 
          html.match(/<div[^>]*class=["'][^"']*description[^"']*["'][^>]*>([^<]+)<\/div>/i) ||
          html.match(/["']description["']:\s*["']([^"']+)["']/i) ||
          html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i);
        if (markazDescMatch) description = markazDescMatch[1].trim();

        // Extract images from Markaz
        const markazImageMatches = html.matchAll(/https?:\/\/[^"'\s]+markaz[^"'\s]*\.(jpg|jpeg|png|webp)/gi);
        for (const match of markazImageMatches) {
          if (images.length < 4) {
            images.push(match[0]);
          }
        }
        
        // Fallback: look for any product images
        if (images.length === 0) {
          const genericImageMatches = html.matchAll(/https?:\/\/[^"'\s]+\.(jpg|jpeg|png|webp)/gi);
          for (const match of genericImageMatches) {
            if (images.length < 4 && !match[0].includes("logo") && !match[0].includes("icon")) {
              images.push(match[0]);
            }
          }
        }

        // Extract category from Markaz
        const markazCategoryMatch = 
          html.match(/["']category["']:\s*["']([^"']+)["']/i) ||
          html.match(/<a[^>]*class=["'][^"']*category[^"']*["'][^>]*>([^<]+)<\/a>/i);
        if (markazCategoryMatch) category = slugify(markazCategoryMatch[1].trim());
      }

      // Generic OpenGraph & Meta Tags parsing (fallback for all sites)
      if (!title) {
        const ogTitleMatch = html.match(/<meta[^>]*property=["']og:title["'][^>]*content=["']([^"']+)["']/i) ||
          html.match(/<meta[^>]*content=["']([^"']+)["'][^>]*property=["']og:title["']/i) ||
          html.match(/<title[^>]*>([^<]+)<\/title>/i);
        if (ogTitleMatch) title = ogTitleMatch[1].trim();
      }

      if (!description) {
        const ogDescMatch = html.match(/<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']+)["']/i) ||
          html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i);
        if (ogDescMatch) description = ogDescMatch[1].trim();
      }

      if (images.length === 0) {
        const ogImageMatch = html.match(/<meta[^>]*property=["']og:image["'][^>]*content=["']([^"']+)["']/i) ||
          html.match(/<meta[^>]*content=["']([^"']+)["'][^>]*property=["']og:image["']/i);
        if (ogImageMatch) images.push(ogImageMatch[1].trim());
      }

      if (!price) {
        // Look for price patterns ($12.99, PKR 3500, etc.)
        const priceMatch = html.match(/["']price["']:\s*["']?([\d.,]+)["']?/i) ||
          html.match(/["']amount["']:\s*["']?([\d.,]+)["']?/i) ||
          html.match(/Rs\.?\s*([\d,]+)/i) ||
          html.match(/\$\s*([\d,.]+)/);
        if (priceMatch) price = priceMatch[1].replace(/,/g, "");
      }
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
      category: category || "general",
      deliveryTime: "3-5 days",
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
