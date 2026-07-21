// Client + server safe helpers for the bulk product importer.

export type RawRow = Record<string, string>;

export type PreparedRow = {
  rowNumber: number;
  name: string;
  tagline: string;
  description: string;
  priceCents: number | null;
  compareAtCents: number | null;
  collection: string;
  categoryLabel: string;
  images: string[];
  videoUrl: string | null;
  stock: number;
  badge: string | null;
  featured: boolean;
  deliveryTime: string;
  errors: string[];
};

export const MAX_IMPORT_ROWS = 500;

export const TEMPLATE_COLUMNS = [
  { key: "name", required: true, note: "Product title" },
  { key: "price", required: true, note: "Number in PKR, e.g. 2999" },
  { key: "image", required: true, note: "Image URL — separate multiple with ;" },
  { key: "video_url", required: false, note: "Product video URL (MP4, YouTube, etc.)" },
  { key: "description", required: false, note: "Full product description" },
  { key: "category", required: false, note: "Slug or name — new ones are auto-created" },
  { key: "tagline", required: false, note: "Short one-liner" },
  { key: "stock", required: false, note: "Integer, default 25" },
  { key: "compare_at", required: false, note: "Old price for sale badges" },
  { key: "badge", required: false, note: 'e.g. "New in", "Bestseller"' },
  { key: "featured", required: false, note: "yes / no — show on homepage" },
  { key: "delivery_time", required: false, note: 'e.g. "3-5 days" or "10-17 days"' },
];

const HEADER_ALIASES: Record<string, string> = {
  name: "name",
  title: "name",
  product: "name",
  product_name: "name",
  "product name": "name",
  price: "price",
  price_usd: "price",
  amount: "price",
  cost: "price",
  description: "description",
  desc: "description",
  details: "description",
  long_description: "description",
  image: "image",
  "image link": "image",
  image_link: "image",
  image_url: "image",
  imageurl: "image",
  images: "image",
  img: "image",
  photo: "image",
  picture: "image",
  category: "category",
  collection: "category",
  department: "category",
  tagline: "tagline",
  subtitle: "tagline",
  stock: "stock",
  qty: "stock",
  quantity: "stock",
  compare_at: "compare_at",
  compareat: "compare_at",
  "compare at": "compare_at",
  mrp: "compare_at",
  old_price: "compare_at",
  badge: "badge",
  label: "badge",
  featured: "featured",
  delivery_time: "delivery_time",
  delivery: "delivery_time",
  shipping_time: "delivery_time",
  "delivery time": "delivery_time",
};

export function canonicalHeader(h: string): string | null {
  const key = h.trim().toLowerCase().replace(/\s+/g, "_");
  return HEADER_ALIASES[key] ?? HEADER_ALIASES[key.replace(/_/g, " ")] ?? null;
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 90);
}

export function humanize(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function parseMoneyCents(raw: string): number | null {
  if (!raw) return null;
  const cleaned = raw.replace(/[^0-9.,-]/g, "").replace(/,/g, "");
  const value = parseFloat(cleaned);
  if (!Number.isFinite(value) || value <= 0) return null;
  return Math.round(value * 100);
}

function parseImages(raw: string): string[] {
  return raw
    .split(/[;|\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .slice(0, 4);
}

function parseBool(raw: string): boolean {
  return ["yes", "true", "1", "y"].includes(raw.trim().toLowerCase());
}

/** Turn a dense 2-D array (first row = headers) into canonical raw rows. */
export function rowsFromArrays(grid: string[][]): RawRow[] {
  const headerRowIndex = grid.findIndex((r) =>
    r.some((c) => canonicalHeader(String(c ?? "")) === "name")
  );
  if (headerRowIndex === -1) return [];
  const headers = grid[headerRowIndex].map((h) => canonicalHeader(String(h ?? "")));
  const out: RawRow[] = [];
  for (let i = headerRowIndex + 1; i < grid.length; i++) {
    const cells = grid[i];
    if (!cells || cells.every((c) => String(c ?? "").trim() === "")) continue;
    const row: RawRow = {};
    headers.forEach((key, j) => {
      if (key) row[key] = String(cells[j] ?? "").trim();
    });
    out.push(row);
  }
  return out;
}

/** Robust CSV parser — handles quoted fields, escaped quotes, commas & newlines. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  const push = () => {
    row.push(field);
    field = "";
  };
  const pushRow = () => {
    push();
    if (row.some((c) => c.trim() !== "")) rows.push(row);
    row = [];
  };
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      push();
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      pushRow();
    } else {
      field += ch;
    }
  }
  pushRow();
  return rows;
}

/** Validate + normalize one raw row. */
export function prepareRow(raw: RawRow, index: number): PreparedRow {
  const errors: string[] = [];
  const name = (raw.name ?? "").trim();
  if (name.length < 2) errors.push("Missing product name");
  if (name.length > 190) errors.push("Name too long (190 max)");

  const priceCents = parseMoneyCents(raw.price ?? "");
  if (priceCents === null) errors.push("Invalid or missing price");

  const images = parseImages(raw.image ?? "");
  if (images.length === 0) errors.push("Missing image URL");
  else if (images.some((u) => !/^https?:\/\//i.test(u)))
    errors.push("Image URLs must start with http(s)://");

  const description = (raw.description ?? "").trim();
  const tagline = (raw.tagline ?? "").trim() || description.slice(0, 110);
  const collection = slugify(raw.category ?? "") || "general";
  const categoryLabel = raw.category?.trim()
    ? humanize(slugify(raw.category))
    : "General";

  const stockRaw = parseInt((raw.stock ?? "").trim(), 10);
  const stock = Number.isFinite(stockRaw) && stockRaw >= 0 ? stockRaw : 25;

  const compareAtCents = parseMoneyCents(raw.compare_at ?? "");
  const badge = (raw.badge ?? "").trim() || null;
  const deliveryTime = (raw.delivery_time ?? "3-5 days").trim() || "3-5 days";
  const videoUrl = (raw.video_url ?? "").trim() || null;

  return {
    rowNumber: index + 2, // +2 for 1-based + header row
    name,
    tagline,
    description: description || tagline || "A great find from the Khoofa catalog.",
    priceCents,
    compareAtCents,
    collection,
    categoryLabel,
    images,
    videoUrl,
    stock,
    badge,
    featured: parseBool(raw.featured ?? ""),
    deliveryTime,
    errors,
  };
}
