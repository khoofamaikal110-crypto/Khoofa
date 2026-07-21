"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import {
  Boxes,
  CircleAlert,
  Download,
  ExternalLink,
  FolderPlus,
  LayoutDashboard,
  Loader2,
  LogOut,
  Package,
  PackagePlus,
  Pencil,
  Search,
  Settings2,
  ShoppingBag,
  Star,
  Store,
  Tags,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";
import type { getAdminBootstrap } from "@/lib/queries";
import type { Product } from "@/db/schema";

type Data = Awaited<ReturnType<typeof getAdminBootstrap>>;
type ProductRow = Product & { reviewCount: number };
type Tab = "overview" | "orders" | "products" | "categories" | "import" | "settings";

const TABS: { id: Tab; label: string; icon: typeof Package }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "orders", label: "New Orders", icon: ShoppingBag },
  { id: "products", label: "Product Catalog", icon: Package },
  { id: "categories", label: "Categories", icon: Tags },
  { id: "import", label: "Bulk Import & URL Fetcher", icon: UploadCloud },
  { id: "settings", label: "Store Settings", icon: Settings2 },
];

const EMPTY_DRAFT = {
  name: "",
  tagline: "",
  description: "",
  price: "",
  compareAt: "",
  collection: "general",
  categoryLabel: "General",
  image1: "",
  image2: "",
  image3: "",
  stock: "50",
  badge: "",
  featured: false,
  deliveryTime: "3-5 days",
};

export function AdminClient({ initial }: { initial: Data }) {
  const router = useRouter();
  const [data, setData] = useState<Data>(initial);
  const [tab, setTab] = useState<Tab>("overview");

  async function refetch() {
    const res = await fetch("/api/admin/bootstrap");
    if (res.ok) setData(await res.json());
    router.refresh();
  }

  async function logout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-8 md:px-8 md:py-12">
      {/* Admin header banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/8 pb-6">
        <div>
          <span className="rounded-full bg-clay px-3.5 py-1 text-[11px] font-extrabold text-cream uppercase tracking-wider">
            Owner Dashboard
          </span>
          <h1 className="font-display mt-2 text-4xl font-semibold tracking-tight md:text-5xl">
            Store Management
          </h1>
          <p className="mt-1 text-xs font-extrabold text-ink-soft">
            Logged in as Owner (Rahib Ali Rind Baloch)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/"
            className="flex h-11 items-center gap-1.5 rounded-full border-2 border-ink/12 px-5 text-[14px] font-bold transition-colors hover:border-ink"
          >
            <Store size={15} /> Storefront
          </Link>
          <a
            href="/api/admin/export"
            className="flex h-11 items-center gap-1.5 rounded-full border-2 border-ink/12 px-5 text-[14px] font-bold transition-colors hover:border-ink"
          >
            <Download size={15} /> Export Catalog
          </a>
          <button
            onClick={logout}
            className="flex h-11 items-center gap-1.5 rounded-full bg-ink px-5 text-[14px] font-bold text-cream transition-colors hover:bg-clay"
          >
            <LogOut size={15} /> Logout
          </button>
        </div>
      </div>

      {/* Tabs navigation */}
      <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-[14px] font-extrabold transition-all",
              tab === t.id
                ? "bg-ink text-cream shadow-soft"
                : "bg-paper text-ink-soft shadow-sm hover:text-ink"
            )}
          >
            <t.icon size={15} />
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === "overview" && <Overview data={data} setTab={setTab} />}
        {tab === "orders" && <OrdersTab data={data} refetch={refetch} />}
        {tab === "products" && <ProductsTab data={data} refetch={refetch} />}
        {tab === "categories" && <CategoriesTab data={data} refetch={refetch} />}
        {tab === "import" && <ImportTab />}
        {tab === "settings" && (
          <SettingsTab settings={data.settings} refetch={refetch} />
        )}
      </div>
    </div>
  );
}

/* ————————— OVERVIEW ————————— */

function Overview({
  data,
  setTab,
}: {
  data: Data;
  setTab: (t: Tab) => void;
}) {
  const s = data.stats;
  const cards = [
    { label: "Live Products", value: String(s.productCount), icon: Package, tone: "bg-clay" },
    { label: "Active Categories", value: String(s.categoryCount), icon: Tags, tone: "bg-sage" },
    { label: "Verified Reviews", value: String(s.reviewCount), icon: Star, tone: "bg-butter text-ink" },
    { label: "Total Orders", value: String(s.orderCount), icon: ShoppingBag, tone: "bg-sky text-ink" },
    { label: "Store Revenue", value: formatPrice(s.revenueCents), icon: Boxes, tone: "bg-rose text-ink" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {cards.map((c) => (
          <div key={c.label} className="rounded-[1.5rem] bg-paper p-5 shadow-soft">
            <span className={cn("flex h-10 w-10 items-center justify-center rounded-xl font-bold text-cream", c.tone)}>
              <c.icon size={18} />
            </span>
            <p className="font-display mt-3 text-2xl font-semibold">{c.value}</p>
            <p className="text-[12px] font-bold text-ink-soft">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          { icon: PackagePlus, title: "Add New Product", text: "Add single items with custom PKR prices & images.", action: () => setTab("products") },
          { icon: UploadCloud, title: "Bulk Import (CSV/Excel)", text: "Upload supplier product feeds instantly.", action: () => setTab("import") },
          { icon: Settings2, title: "Store Contact Settings", text: "Update WhatsApp number, address & details.", action: () => setTab("settings") },
        ].map((q) => (
          <button
            key={q.title}
            onClick={q.action}
            className="group flex items-center gap-4 rounded-[1.5rem] bg-paper p-5 text-left shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-lift"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-cream-deep transition-colors group-hover:bg-clay group-hover:text-cream">
              <q.icon size={21} />
            </span>
            <span>
              <span className="font-display block text-lg font-semibold">{q.title}</span>
              <span className="text-[13px] font-semibold text-ink-soft">{q.text}</span>
            </span>
          </button>
        ))}
      </div>

      {/* Recent Orders Table */}
      <div className="rounded-[1.75rem] bg-paper p-6 shadow-soft">
        <h2 className="font-display text-2xl font-semibold">Recent Customer Orders</h2>
        {data.recentOrders.length === 0 ? (
          <p className="mt-4 flex items-center gap-2 text-[14px] font-semibold text-ink-soft">
            <ShoppingBag size={16} /> No orders placed yet.
          </p>
        ) : (
          <div className="no-scrollbar mt-4 overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-[13.5px]">
              <thead>
                <tr className="text-[11px] tracking-wider text-ink-soft uppercase border-b border-ink/8">
                  <th className="pb-3">Order ID</th>
                  <th className="pb-3">Customer</th>
                  <th className="pb-3">City / Address</th>
                  <th className="pb-3">Payment</th>
                  <th className="pb-3">Total (PKR)</th>
                  <th className="pb-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {data.recentOrders.map((o) => (
                  <tr key={o.id} className="border-t border-ink/6">
                    <td className="py-3 font-mono font-bold text-clay">
                      #{o.id.slice(0, 8).toUpperCase()}
                    </td>
                    <td className="py-3">
                      <span className="block font-bold">{o.customerName}</span>
                      <span className="text-[12px] text-ink-soft">{o.email}</span>
                    </td>
                    <td className="py-3 font-semibold text-ink-soft">
                      {o.city}, {o.address}
                    </td>
                    <td className="py-3 font-extrabold text-xs">
                      <span className="block uppercase text-clay">
                        {o.paymentMethod === "easypaisa" ? "EasyPaisa" : "COD"}
                      </span>
                      {o.transactionId && (
                        <span className="block font-mono font-bold text-[11.5px] text-ink text-nowrap">
                          TRX: {o.transactionId}
                        </span>
                      )}
                    </td>
                    <td className="py-3 font-extrabold text-ink">{formatPrice(o.totalCents)}</td>
                    <td className="py-3 font-semibold text-ink-soft">
                      {new Date(o.createdAt).toLocaleDateString("en-PK", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

/* ————————— ORDERS & FULFILLMENT TAB ————————— */

function OrdersTab({ data, refetch }: { data: Data; refetch: () => Promise<void> }) {
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filteredOrders = useMemo(() => {
    if (filterStatus === "all") return data.recentOrders;
    return data.recentOrders.filter((o) => o.status === filterStatus);
  }, [data.recentOrders, filterStatus]);

  async function handleStatusChange(orderId: string, newStatus: string) {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error("Status update failed.");
      await refetch();
    } catch {
      alert("Failed to update order status. Please try again.");
    } finally {
      setUpdatingId(null);
    }
  }

  const STATUS_LABELS: Record<string, { label: string; bg: string }> = {
    new: { label: "New Order", bg: "bg-clay text-cream font-extrabold" },
    sent_to_supplier: { label: "Sent to Supplier", bg: "bg-butter text-ink font-bold" },
    shipped: { label: "Shipped", bg: "bg-sky text-ink font-bold" },
    delivered: { label: "Delivered", bg: "bg-sage text-cream font-bold" },
    cancelled: { label: "Cancelled", bg: "bg-rose/40 text-clay-deep font-bold" },
  };

  return (
    <div className="space-y-6">
      {/* Status Filter Badges */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-extrabold uppercase text-ink-soft mr-2">Filter by Status:</span>
        {[
          { id: "all", label: `All Orders (${data.recentOrders.length})` },
          { id: "new", label: `New Orders (${data.recentOrders.filter(o => o.status === "new" || !o.status).length})` },
          { id: "sent_to_supplier", label: "Sent to Supplier" },
          { id: "shipped", label: "Shipped" },
          { id: "delivered", label: "Delivered" },
        ].map((btn) => (
          <button
            key={btn.id}
            onClick={() => setFilterStatus(btn.id)}
            className={cn(
              "rounded-full px-4 py-1.5 text-xs font-extrabold transition-all",
              filterStatus === btn.id
                ? "bg-clay text-cream shadow-sm"
                : "bg-paper text-ink-soft border border-ink/10 hover:text-ink"
            )}
          >
            {btn.label}
          </button>
        ))}
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <div className="rounded-[1.75rem] bg-paper p-8 text-center shadow-soft text-ink-soft font-semibold text-sm">
            No orders found under "{filterStatus}" status.
          </div>
        ) : (
          filteredOrders.map((o) => {
            const statusConfig = STATUS_LABELS[o.status] || STATUS_LABELS.new;
            return (
              <div
                key={o.id}
                className="rounded-[1.75rem] bg-paper p-6 shadow-soft border border-ink/8 space-y-4"
              >
                {/* Header info */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/8 pb-3">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-base font-extrabold text-clay">
                      #{o.id.slice(0, 8).toUpperCase()}
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-3 py-1 text-xs uppercase tracking-wider",
                        statusConfig.bg
                      )}
                    >
                      {statusConfig.label}
                    </span>
                    {o.orderSource === "ai_chat" && (
                      <span className="rounded-full bg-butter/40 px-2.5 py-0.5 text-[11px] font-extrabold text-ink">
                        🤖 AI Assistant Order
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-xs font-bold text-ink-soft">
                    <span>
                      {new Date(o.createdAt).toLocaleDateString("en-PK", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>

                {/* Customer Details & Items grid */}
                <div className="grid gap-6 md:grid-cols-2 text-xs font-semibold">
                  {/* Left: Shipping & Contact details for supplier forwarding */}
                  <div className="space-y-2 bg-cream p-4 rounded-2xl border border-ink/6">
                    <span className="block text-[11px] font-extrabold uppercase text-clay tracking-wider">
                      Customer Shipping Address
                    </span>
                    <div className="text-sm font-extrabold text-ink">{o.customerName}</div>
                    <div className="text-ink text-xs">
                      📞 <strong>Phone:</strong> {o.phone || "Not specified"}
                    </div>
                    <div className="text-ink text-xs">
                      ✉️ <strong>Email:</strong> {o.email}
                    </div>
                    <div className="text-ink text-xs leading-snug">
                      📍 <strong>Address:</strong> {o.address}, {o.city}, {o.country}
                    </div>

                    <div className="pt-2 border-t border-ink/8 flex items-center justify-between text-xs font-extrabold">
                      <span>Payment Method:</span>
                      <span className="uppercase text-clay">
                        {o.paymentMethod === "easypaisa"
                          ? "EasyPaisa"
                          : "Cash on Delivery"}
                      </span>
                    </div>
                    {o.transactionId && (
                      <div className="font-mono text-xs font-bold text-ink bg-paper p-2 rounded-lg border border-ink/10">
                        TRX ID: {o.transactionId}
                      </div>
                    )}
                  </div>

                  {/* Right: Ordered Products */}
                  <div className="space-y-3">
                    <span className="block text-[11px] font-extrabold uppercase text-ink-soft tracking-wider">
                      Items to Ship to Supplier
                    </span>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {o.items.map((it, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-3 bg-cream/70 p-2.5 rounded-xl border border-ink/6"
                        >
                          <img
                            src={it.image}
                            alt={it.name}
                            className="h-10 w-10 rounded-lg object-cover bg-paper"
                          />
                          <div className="min-w-0 flex-1 text-xs">
                            <span className="font-bold block truncate text-ink">{it.name}</span>
                            <span className="text-ink-soft">Qty: {it.qty} × {formatPrice(it.priceCents)}</span>
                          </div>
                          <span className="font-extrabold text-ink text-xs">
                            {formatPrice(it.priceCents * it.qty)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 flex items-center justify-between text-sm font-extrabold text-ink border-t border-ink/8">
                      <span>Total Amount Payable:</span>
                      <span className="text-base text-clay">{formatPrice(o.totalCents)}</span>
                    </div>
                  </div>
                </div>

                {/* Status Action Buttons for Owner */}
                <div className="pt-3 border-t border-ink/8 flex flex-wrap items-center justify-between gap-3 text-xs font-bold">
                  <span className="text-ink-soft">Update Fulfillment Workflow:</span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      disabled={updatingId === o.id || o.status === "sent_to_supplier"}
                      onClick={() => void handleStatusChange(o.id, "sent_to_supplier")}
                      className="rounded-full bg-butter px-4 py-2 text-ink hover:opacity-90 disabled:opacity-40 transition-opacity"
                    >
                      🚀 Forward / Sent to Supplier
                    </button>
                    <button
                      disabled={updatingId === o.id || o.status === "shipped"}
                      onClick={() => void handleStatusChange(o.id, "shipped")}
                      className="rounded-full bg-sky px-4 py-2 text-ink hover:opacity-90 disabled:opacity-40 transition-opacity"
                    >
                      📦 Mark Shipped
                    </button>
                    <button
                      disabled={updatingId === o.id || o.status === "delivered"}
                      onClick={() => void handleStatusChange(o.id, "delivered")}
                      className="rounded-full bg-sage px-4 py-2 text-cream hover:opacity-90 disabled:opacity-40 transition-opacity"
                    >
                      ✅ Mark Delivered
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

/* ————————— PRODUCTS TAB ————————— */

function ProductsTab({ data, refetch }: { data: Data; refetch: () => Promise<void> }) {
  const [query, setQuery] = useState("");
  const [collection, setCollection] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<ProductRow | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.products.filter(
      (p) =>
        (!q || p.name.toLowerCase().includes(q) || p.slug.includes(q)) &&
        (!collection || p.collection === collection)
    );
  }, [data.products, query, collection]);

  async function remove(p: ProductRow) {
    if (!window.confirm(`Delete product “${p.name}”? This cannot be undone.`)) return;
    await fetch(`/api/admin/products/${p.id}`, { method: "DELETE" });
    await refetch();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex h-12 flex-1 items-center gap-2 rounded-full border border-ink/10 bg-paper px-4 shadow-sm">
          <Search size={16} className="text-ink-soft" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products by title or keyword..."
            className="h-full w-full bg-transparent text-[14px] font-semibold outline-none"
          />
        </div>
        <select
          value={collection}
          onChange={(e) => setCollection(e.target.value)}
          className="h-12 rounded-full border border-ink/10 bg-paper px-4 text-[14px] font-bold shadow-sm outline-none"
        >
          <option value="">All Categories</option>
          {data.categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <button
          onClick={() => {
            setEditing(null);
            setShowForm(true);
          }}
          className="flex h-12 items-center gap-2 rounded-full bg-clay px-6 text-[14.5px] font-bold text-cream shadow-soft transition-colors hover:bg-clay-deep"
        >
          <PackagePlus size={17} /> Add Single Product
        </button>
      </div>

      {showForm && (
        <ProductForm
          key={editing?.id ?? "new"}
          editing={editing}
          categories={data.categories}
          onClose={() => {
            setShowForm(false);
            setEditing(null);
          }}
          onSaved={async () => {
            setShowForm(false);
            setEditing(null);
            await refetch();
          }}
        />
      )}

      <div className="rounded-[1.75rem] bg-paper p-4 shadow-soft md:p-6">
        <p className="px-2 pb-3 text-[13px] font-bold text-ink-soft">
          Showing {filtered.length} of {data.products.length} total products
        </p>
        <div className="no-scrollbar overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-[13.5px]">
            <thead>
              <tr className="text-[11px] tracking-wider text-ink-soft uppercase border-b border-ink/8">
                <th className="px-2 pb-2.5">Product Title</th>
                <th className="px-2 pb-2.5">Category</th>
                <th className="px-2 pb-2.5">Price (PKR)</th>
                <th className="px-2 pb-2.5">Stock</th>
                <th className="px-2 pb-2.5">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="border-t border-ink/6 align-middle">
                  <td className="px-2 py-3">
                    <div className="flex items-center gap-3">
                      <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-cream-deep">
                        <Image src={p.images[0]} alt={p.name} fill sizes="48px" className="object-cover" />
                      </span>
                      <span>
                        <span className="flex items-center gap-2 font-bold text-ink">
                          {p.name}
                          {p.featured && <Star size={13} className="fill-butter text-butter" />}
                        </span>
                        <span className="text-[12px] text-ink-soft">/product/{p.slug}</span>
                      </span>
                    </div>
                  </td>
                  <td className="px-2 py-3">
                    <span className="rounded-full bg-cream-deep px-2.5 py-1 text-[12px] font-bold">
                      {p.collection}
                    </span>
                  </td>
                  <td className="px-2 py-3 font-extrabold text-ink">{formatPrice(p.priceCents)}</td>
                  <td className="px-2 py-3 font-semibold">{p.stock}</td>
                  <td className="px-2 py-3">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/product/${p.slug}`}
                        target="_blank"
                        aria-label="View live page"
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-cream hover:bg-ink hover:text-cream transition-colors"
                      >
                        <ExternalLink size={15} />
                      </Link>
                      <button
                        aria-label="Edit product"
                        onClick={() => {
                          setEditing(p);
                          setShowForm(true);
                        }}
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-cream hover:bg-clay hover:text-cream transition-colors"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        aria-label="Delete product"
                        onClick={() => void remove(p)}
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-rose/30 text-clay-deep hover:bg-clay hover:text-cream transition-colors"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* Add/Edit Product Form */
function ProductForm({
  editing,
  categories,
  onClose,
  onSaved,
}: {
  editing: ProductRow | null;
  categories: Data["categories"];
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const [draft, setDraft] = useState(() =>
    editing
      ? {
          name: editing.name,
          tagline: editing.tagline,
          description: editing.description,
          price: String(editing.priceCents),
          compareAt: editing.compareAtCents ? String(editing.compareAtCents) : "",
          collection: editing.collection,
          categoryLabel: editing.category || "General",
          image1: editing.images[0] ?? "",
          image2: editing.images[1] ?? "",
          image3: editing.images[2] ?? "",
          videoUrl: editing.videoUrl || "",
          stock: String(editing.stock),
          badge: editing.badge ?? "",
          featured: editing.featured,
          deliveryTime: editing.deliveryTime || "3-5 days",
        }
      : { ...EMPTY_DRAFT, collection: categories[0]?.slug ?? "general", categoryLabel: categories[0]?.name ?? "General", deliveryTime: "3-5 days", videoUrl: "" }
  );
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const set = (k: keyof typeof draft) => (e: { target: { value: string } }) =>
    setDraft((d) => ({ ...d, [k]: e.target.value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      const body = {
        name: draft.name,
        tagline: draft.tagline,
        description: draft.description,
        priceCents: parseInt(draft.price, 10) || 0,
        compareAtCents: draft.compareAt ? parseInt(draft.compareAt, 10) : null,
        collection: draft.collection,
        categoryLabel: draft.categoryLabel,
        images: [draft.image1, draft.image2, draft.image3].filter(Boolean),
        videoUrl: draft.videoUrl || null,
        stock: parseInt(draft.stock, 10) || 0,
        badge: draft.badge || null,
        featured: draft.featured,
        deliveryTime: draft.deliveryTime || "3-5 days",
      };
      const res = await fetch(
        editing ? `/api/admin/products/${editing.id}` : "/api/admin/products",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Save failed.");
      await onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setPending(false);
    }
  }

  const field =
    "h-13 w-full rounded-2xl border border-ink/10 bg-cream px-4 text-[14px] font-semibold outline-none focus:border-clay/60";

  return (
    <form
      onSubmit={submit}
      className="rounded-[2rem] border-2 border-clay/40 bg-paper p-6 shadow-soft md:p-8"
    >
      <div className="flex items-center justify-between border-b border-ink/8 pb-4">
        <h3 className="font-display text-2xl font-semibold">
          {editing ? `Edit Product: ${editing.name}` : "Add New Product"}
        </h3>
        <button type="button" onClick={onClose} aria-label="Close form" className="text-ink-soft hover:text-clay">
          <X size={20} />
        </button>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div>
          <label className="block text-xs font-extrabold uppercase text-ink-soft mb-1">Product Title *</label>
          <input required minLength={2} placeholder="e.g. Wireless Noise-Cancelling Earbuds" value={draft.name} onChange={set("name")} className={field} />
        </div>

        <div>
          <label className="block text-xs font-extrabold uppercase text-ink-soft mb-1">Short Tagline</label>
          <input placeholder="e.g. High-fidelity audio with 30h battery" value={draft.tagline} onChange={set("tagline")} className={field} />
        </div>

        <div>
          <label className="block text-xs font-extrabold uppercase text-ink-soft mb-1">Price in PKR (Rs.) *</label>
          <input required placeholder="e.g. 3499" inputMode="numeric" value={draft.price} onChange={set("price")} className={field} />
        </div>

        <div>
          <label className="block text-xs font-extrabold uppercase text-ink-soft mb-1">Original / Compare At Price (PKR)</label>
          <input placeholder="e.g. 4999 (shows sale discount)" inputMode="numeric" value={draft.compareAt} onChange={set("compareAt")} className={field} />
        </div>

        <div>
          <label className="block text-xs font-extrabold uppercase text-ink-soft mb-1">Category / Department *</label>
          <select value={draft.collection} onChange={(e) => {
            const selectedCat = categories.find(c => c.slug === e.target.value);
            setDraft(d => ({ ...d, collection: e.target.value, categoryLabel: selectedCat?.name || "General" }));
          }} className={field}>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-extrabold uppercase text-ink-soft mb-1">Available Stock</label>
          <input placeholder="e.g. 50" inputMode="numeric" value={draft.stock} onChange={set("stock")} className={field} />
        </div>

        <div>
          <label className="block text-xs font-extrabold uppercase text-ink-soft mb-1">Delivery Time</label>
          <input placeholder="e.g. 3-5 days or 10-17 days" value={draft.deliveryTime} onChange={set("deliveryTime")} className={field} />
        </div>

        <div>
          <label className="block text-xs font-extrabold uppercase text-ink-soft mb-1">Main Image URL (HTTP/HTTPS) *</label>
          <input required placeholder="https://images.pexels.com/..." value={draft.image1} onChange={set("image1")} className={field} />
        </div>

        <div>
          <label className="block text-xs font-extrabold uppercase text-ink-soft mb-1">Second Gallery Image URL</label>
          <input placeholder="https://images.pexels.com/..." value={draft.image2} onChange={set("image2")} className={field} />
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-extrabold uppercase text-ink-soft mb-1">Product Video URL (MP4, optional)</label>
          <input placeholder="https://example.com/video.mp4" value={draft.videoUrl} onChange={set("videoUrl")} className={field} />
        </div>

        <div>
          <label className="block text-xs font-extrabold uppercase text-ink-soft mb-1">Special Badge (e.g. "Bestseller", "Sale")</label>
          <input placeholder='e.g. Bestseller' value={draft.badge} onChange={set("badge")} className={field} />
        </div>

        <div className="flex items-center pt-5">
          <label className="flex cursor-pointer items-center gap-2.5 text-[14px] font-bold text-ink">
            <input
              type="checkbox"
              checked={draft.featured}
              onChange={(e) => setDraft((d) => ({ ...d, featured: e.target.checked }))}
              className="h-5 w-5 accent-clay rounded"
            />
            Show as Featured Product on Homepage
          </label>
        </div>
      </div>

      <div className="mt-4">
        <label className="block text-xs font-extrabold uppercase text-ink-soft mb-1">Product Description</label>
        <textarea
          placeholder="Detailed item description, features, and specs..."
          rows={4}
          value={draft.description}
          onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
          className="w-full resize-none rounded-2xl border border-ink/10 bg-cream p-4 text-[14px] font-semibold outline-none focus:border-clay/60"
        />
      </div>

      {error && (
        <p className="mt-3 flex items-center gap-2 rounded-xl bg-rose/40 px-4 py-3 text-[13.5px] font-bold text-clay-deep">
          <CircleAlert size={16} /> {error}
        </p>
      )}

      <div className="mt-6 flex gap-3">
        <button
          disabled={pending}
          className="flex h-13 items-center gap-2 rounded-full bg-clay px-8 text-[15px] font-bold text-cream transition-colors hover:bg-clay-deep disabled:opacity-60"
        >
          {pending && <Loader2 size={16} className="animate-spin" />}
          {editing ? "Update Product" : "Publish to Store"}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="h-13 rounded-full border-2 border-ink/12 px-8 text-[15px] font-bold transition-colors hover:border-ink"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

/* ————————— CATEGORIES TAB ————————— */

function CategoriesTab({ data, refetch }: { data: Data; refetch: () => Promise<void> }) {
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    data.products.forEach((p) => m.set(p.collection, (m.get(p.collection) ?? 0) + 1));
    return m;
  }, [data.products]);

  async function add(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, image }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error ?? "Failed.");
      setName("");
      setImage("");
      await refetch();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed.");
    } finally {
      setPending(false);
    }
  }

  async function remove(slug: string, catName: string) {
    if (!window.confirm(`Delete category “${catName}”?`)) return;
    const res = await fetch(`/api/admin/categories?slug=${slug}`, { method: "DELETE" });
    const d = await res.json();
    if (!res.ok) {
      window.alert(d.error ?? "Could not delete category.");
      return;
    }
    await refetch();
  }

  return (
    <div className="space-y-5">
      <form onSubmit={add} className="flex flex-wrap items-center gap-3 rounded-[1.75rem] bg-paper p-6 shadow-soft">
        <FolderPlus size={22} className="text-clay" />
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New Category Name (e.g. Watches, Perfumes)"
          className="h-13 min-w-52 flex-1 rounded-2xl border border-ink/10 bg-cream px-4 text-[14px] font-semibold outline-none focus:border-clay/60"
        />
        <input
          value={image}
          onChange={(e) => setImage(e.target.value)}
          placeholder="Category Cover Image URL (optional)"
          className="h-13 min-w-52 flex-1 rounded-2xl border border-ink/10 bg-cream px-4 text-[14px] font-semibold outline-none focus:border-clay/60"
        />
        <button
          disabled={pending}
          className="flex h-13 items-center gap-2 rounded-full bg-clay px-7 text-[14.5px] font-bold text-cream transition-colors hover:bg-clay-deep disabled:opacity-60"
        >
          {pending && <Loader2 size={16} className="animate-spin" />}
          Create Category
        </button>
        {error && <p className="w-full text-[13px] font-bold text-clay-deep mt-2">{error}</p>}
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.categories.map((c) => {
          const count = counts.get(c.slug) ?? 0;
          return (
            <div key={c.slug} className="flex items-center gap-3.5 rounded-[1.5rem] bg-paper p-4 shadow-soft">
              <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-cream-deep">
                <Image src={c.image} alt={c.name} fill sizes="56px" className="object-cover" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-[17px] font-semibold">{c.name}</p>
                <p className="text-[12px] font-bold text-ink-soft">
                  {count} product{count === 1 ? "" : "s"} listed
                </p>
              </div>
              <button
                aria-label={`Delete ${c.name}`}
                onClick={() => void remove(c.slug, c.name)}
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors",
                  count > 0
                    ? "cursor-not-allowed text-ink/20"
                    : "text-ink-soft hover:bg-rose/30 hover:text-clay-deep"
                )}
              >
                <Trash2 size={15} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ————————— IMPORT TAB ————————— */

function ImportTab() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Link
        href="/admin/import"
        className="group rounded-[1.75rem] bg-ink p-7 text-cream shadow-lift transition-transform hover:-translate-y-1"
      >
        <UploadCloud size={28} className="text-butter" />
        <h3 className="font-display mt-4 text-2xl font-semibold">Bulk Product Import</h3>
        <p className="mt-1.5 text-[14px] leading-relaxed text-cream/75">
          Upload CSV or Excel file containing hundreds of dropshipping products at once.
        </p>
        <span className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-extrabold text-butter">
          Open CSV Upload Tool <ExternalLink size={14} />
        </span>
      </Link>

      <a
        href="/templates/products-template.csv"
        download
        className="group rounded-[1.75rem] bg-paper p-7 shadow-soft transition-transform hover:-translate-y-1"
      >
        <Download size={28} className="text-sage-deep" />
        <h3 className="font-display mt-4 text-2xl font-semibold">Download CSV Template</h3>
        <p className="mt-1.5 text-[14px] leading-relaxed text-ink-soft">
          Ready-made template pre-formatted with PKR prices and image columns.
        </p>
        <span className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-extrabold text-clay">
          Download template.csv <Download size={14} />
        </span>
      </a>

      <a
        href="/api/admin/export"
        className="group rounded-[1.75rem] bg-paper p-7 shadow-soft transition-transform hover:-translate-y-1"
      >
        <Package size={28} className="text-clay" />
        <h3 className="font-display mt-4 text-2xl font-semibold">Backup / Export Store</h3>
        <p className="mt-1.5 text-[14px] leading-relaxed text-ink-soft">
          Export your entire active catalog into a downloadable CSV file.
        </p>
        <span className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-extrabold text-clay">
          Download Export <Download size={14} />
        </span>
      </a>
    </div>
  );
}

/* ————————— SETTINGS TAB ————————— */

function SettingsTab({
  settings,
  refetch,
}: {
  settings: Data["settings"];
  refetch: () => Promise<void>;
}) {
  const [form, setForm] = useState(settings);
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);

  const field =
    "h-13 w-full rounded-2xl border border-ink/10 bg-cream px-4 text-[14.5px] font-semibold outline-none focus:border-clay/60";
  const set =
    (k: keyof typeof form) => (e: { target: { value: string } }) => {
      setSaved(false);
      setForm((f) => ({ ...f, [k]: e.target.value }));
    };

  async function submit(e: FormEvent) {
    e.preventDefault();
    setPending(true);
    setSaved(false);
    try {
      await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      setSaved(true);
      await refetch();
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="max-w-2xl rounded-[1.75rem] bg-paper p-6 shadow-soft md:p-8">
      <h3 className="font-display text-2xl font-semibold">Store Information</h3>
      <p className="mt-1.5 text-[14px] text-ink-soft">
        Manage the contact info and locations displayed across Khoofa Shopping ⭐.
      </p>

      <div className="mt-6 space-y-5">
        <div className="rounded-2xl bg-cream p-5 border border-ink/8 space-y-4">
          <h4 className="font-display text-lg font-semibold text-clay flex items-center gap-2">
            General Contact Details
          </h4>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-[12.5px] font-extrabold text-ink-soft">Owner Full Name</span>
              <input value={form.ownerName} onChange={set("ownerName")} className={field} />
            </label>
            <label className="block">
              <span className="mb-1 block text-[12.5px] font-extrabold text-ink-soft">Owner Email Address</span>
              <input type="email" value={form.ownerEmail} onChange={set("ownerEmail")} className={field} />
            </label>
            <label className="block">
              <span className="mb-1 block text-[12.5px] font-extrabold text-ink-soft">WhatsApp Support Phone</span>
              <input value={form.phone} onChange={set("phone")} className={field} placeholder="03708203561" />
            </label>
            <label className="block">
              <span className="mb-1 block text-[12.5px] font-extrabold text-ink-soft">Dispatch Hub Location</span>
              <input value={form.location} onChange={set("location")} className={field} placeholder="Quetta, Balochistan" />
            </label>
          </div>

          <label className="block pt-2">
            <span className="mb-1 block text-[12.5px] font-extrabold text-clay uppercase">
              🚀 Delivery Timeline (Used by AI Chatbot &amp; Checkout)
            </span>
            <input
              value={form.deliveryTimeline || ""}
              onChange={set("deliveryTimeline")}
              className={field}
              placeholder="e.g. 3 to 5 business days nationwide in Pakistan"
            />
            <span className="mt-1 block text-xs text-ink-soft">
              This value is automatically used by the AI Chatbot when telling customers when their parcel will arrive.
            </span>
          </label>
        </div>

        {/* EasyPaisa Payment Account Settings */}
        <div className="rounded-2xl bg-cream p-5 border border-ink/8 space-y-4">
          <h4 className="font-display text-lg font-semibold text-clay flex items-center gap-2">
            EasyPaisa Account Settings
          </h4>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-[12.5px] font-extrabold text-ink-soft">EasyPaisa Account Title</span>
              <input
                value={form.easypaisaTitle || ""}
                onChange={set("easypaisaTitle")}
                className={field}
                placeholder="e.g. Rahib Ali Rind Baloch"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[12.5px] font-extrabold text-ink-soft">EasyPaisa Mobile Account Number</span>
              <input
                value={form.easypaisaNumber || ""}
                onChange={set("easypaisaNumber")}
                className={field}
                placeholder="03708203561"
              />
            </label>
          </div>
        </div>

        {/* Bank Account Settings */}
        <div className="rounded-2xl bg-cream p-5 border border-ink/8 space-y-4">
          <h4 className="font-display text-lg font-semibold text-clay flex items-center gap-2">
            Bank Account Transfer Settings
          </h4>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block">
              <span className="mb-1 block text-[12.5px] font-extrabold text-ink-soft">Bank Name</span>
              <input
                value={form.bankName || ""}
                onChange={set("bankName")}
                className={field}
                placeholder="e.g. Meezan Bank / HBL"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[12.5px] font-extrabold text-ink-soft">Bank Account Title</span>
              <input
                value={form.bankTitle || ""}
                onChange={set("bankTitle")}
                className={field}
                placeholder="Account Title"
              />
            </label>
            <label className="block sm:col-span-1">
              <span className="mb-1 block text-[12.5px] font-extrabold text-ink-soft">Bank Account # / IBAN</span>
              <input
                value={form.bankIban || ""}
                onChange={set("bankIban")}
                className={field}
                placeholder="PK36MEZN..."
              />
            </label>
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center gap-4">
        <button
          disabled={pending}
          className="flex h-13 items-center gap-2 rounded-full bg-clay px-8 text-[15px] font-bold text-cream transition-colors hover:bg-clay-deep disabled:opacity-60"
        >
          {pending && <Loader2 size={16} className="animate-spin" />}
          Save Changes
        </button>
        {saved && (
          <span className="flex items-center gap-1.5 text-[14px] font-extrabold text-sage-deep">
            <Package size={15} /> Settings Updated Live!
          </span>
        )}
      </div>
    </form>
  );
}
