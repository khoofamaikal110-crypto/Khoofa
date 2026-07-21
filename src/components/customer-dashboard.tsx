"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  User,
  Package,
  Heart,
  LogOut,
  Loader2,
  ShoppingBag,
  MapPin,
  Mail,
  Phone,
  Calendar,
  Edit,
  Save,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";

interface Customer {
  id: number;
  name: string;
  email: string;
  phone?: string;
  createdAt: string;
}

interface Order {
  id: string;
  createdAt: string;
  status: string;
  totalCents: number;
  items: Array<{
    slug: string;
    name: string;
    priceCents: number;
    qty: number;
    image: string;
  }>;
}

interface WishlistItem {
  id: number;
  productId: number;
  product: {
    id: number;
    slug: string;
    name: string;
    priceCents: number;
    images: string[];
  };
}

export function CustomerDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"profile" | "orders" | "wishlist">("profile");
  const [loading, setLoading] = useState(true);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);

  // Profile editing
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editPassword, setEditPassword] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [profileRes, ordersRes, wishlistRes] = await Promise.all([
        fetch("/api/customer/profile"),
        fetch("/api/customer/orders"),
        fetch("/api/customer/wishlist"),
      ]);

      if (!profileRes.ok) {
        router.push("/");
        return;
      }

      const profileData = await profileRes.json();
      const ordersData = await ordersRes.json();
      const wishlistData = await wishlistRes.json();

      setCustomer(profileData.customer);
      setOrders(ordersData.orders || []);
      setWishlist(wishlistData.wishlist || []);

      setEditName(profileData.customer.name);
      setEditPhone(profileData.customer.phone || "");
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/customer/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/customer/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName,
          phone: editPhone,
          password: editPassword || undefined,
        }),
      });

      if (!res.ok) throw new Error("Failed to update profile");

      setEditing(false);
      setEditPassword("");
      fetchData();
    } catch (error) {
      console.error("Failed to update profile:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveFromWishlist = async (productId: number) => {
    try {
      await fetch("/api/customer/wishlist", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      setWishlist(wishlist.filter((item) => item.productId !== productId));
    } catch (error) {
      console.error("Failed to remove from wishlist:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 size={40} className="animate-spin text-clay" />
      </div>
    );
  }

  if (!customer) {
    return null;
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 md:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl bg-paper p-8 shadow-soft"
      >
        {/* Header */}
        <div className="mb-8 flex items-center justify-between border-b border-ink/10 pb-6">
          <div>
            <h1 className="font-display text-3xl font-bold text-ink">
              Welcome, {customer.name}!
            </h1>
            <p className="mt-1 text-ink-soft">
              Manage your account, orders, and wishlist
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-xl bg-rose/10 px-4 py-2 text-sm font-bold text-rose-deep transition-colors hover:bg-rose/20"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>

        {/* Tabs */}
        <div className="mb-8 flex gap-2 border-b border-ink/10">
          {[
            { id: "profile", label: "Profile", icon: User },
            { id: "orders", label: "My Orders", icon: Package },
            { id: "wishlist", label: "Wishlist", icon: Heart },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 border-b-2 px-4 py-3 font-bold transition-colors ${
                activeTab === tab.id
                  ? "border-clay text-clay"
                  : "border-transparent text-ink-soft hover:text-ink"
              }`}
            >
              <tab.icon size={18} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Profile Tab */}
        {activeTab === "profile" && (
          <div className="space-y-6">
            {!editing ? (
              <>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl bg-cream p-4">
                    <div className="mb-2 flex items-center gap-2 text-sm font-bold text-ink-soft">
                      <User size={16} />
                      Full Name
                    </div>
                    <p className="text-lg font-semibold text-ink">{customer.name}</p>
                  </div>

                  <div className="rounded-2xl bg-cream p-4">
                    <div className="mb-2 flex items-center gap-2 text-sm font-bold text-ink-soft">
                      <Mail size={16} />
                      Email
                    </div>
                    <p className="text-lg font-semibold text-ink">{customer.email}</p>
                  </div>

                  <div className="rounded-2xl bg-cream p-4">
                    <div className="mb-2 flex items-center gap-2 text-sm font-bold text-ink-soft">
                      <Phone size={16} />
                      Phone
                    </div>
                    <p className="text-lg font-semibold text-ink">
                      {customer.phone || "Not provided"}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-cream p-4">
                    <div className="mb-2 flex items-center gap-2 text-sm font-bold text-ink-soft">
                      <Calendar size={16} />
                      Member Since
                    </div>
                    <p className="text-lg font-semibold text-ink">
                      {new Date(customer.createdAt).toLocaleDateString("en-PK", {
                        year: "numeric",
                        month: "long",
                      })}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setEditing(true)}
                  className="flex items-center gap-2 rounded-xl bg-clay px-6 py-3 font-bold text-cream transition-colors hover:bg-clay-deep"
                >
                  <Edit size={18} />
                  Edit Profile
                </button>
              </>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-bold text-ink-soft">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full rounded-xl border border-ink/10 bg-cream px-4 py-3 focus:border-clay focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold text-ink-soft">
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    placeholder="03XX-XXXXXXX"
                    className="w-full rounded-xl border border-ink/10 bg-cream px-4 py-3 focus:border-clay focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold text-ink-soft">
                    New Password (leave blank to keep current)
                  </label>
                  <input
                    type="password"
                    value={editPassword}
                    onChange={(e) => setEditPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-ink/10 bg-cream px-4 py-3 focus:border-clay focus:outline-none"
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={handleSaveProfile}
                    disabled={saving}
                    className="flex items-center gap-2 rounded-xl bg-clay px-6 py-3 font-bold text-cream transition-colors hover:bg-clay-deep disabled:opacity-50"
                  >
                    {saving ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <Save size={18} />
                    )}
                    Save Changes
                  </button>
                  <button
                    onClick={() => {
                      setEditing(false);
                      setEditName(customer.name);
                      setEditPhone(customer.phone || "");
                      setEditPassword("");
                    }}
                    className="flex items-center gap-2 rounded-xl border border-ink/10 px-6 py-3 font-bold text-ink transition-colors hover:bg-cream"
                  >
                    <X size={18} />
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === "orders" && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <ShoppingBag size={48} className="mb-4 text-ink-soft" />
                <h3 className="text-xl font-bold text-ink">No orders yet</h3>
                <p className="mt-2 text-ink-soft">
                  Start shopping to see your orders here
                </p>
                <Link
                  href="/shop"
                  className="mt-4 rounded-xl bg-clay px-6 py-3 font-bold text-cream transition-colors hover:bg-clay-deep"
                >
                  Browse Products
                </Link>
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl border border-ink/10 bg-cream p-4"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-ink">
                        Order #{order.id.slice(0, 8).toUpperCase()}
                      </p>
                      <p className="text-sm text-ink-soft">
                        {new Date(order.createdAt).toLocaleDateString("en-PK", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-ink">
                        Rs. {(order.totalCents / 100).toLocaleString()}
                      </p>
                      <p className="text-xs font-bold uppercase text-sage-deep">
                        {order.status}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 overflow-x-auto">
                    {order.items.slice(0, 3).map((item, idx) => (
                      <div
                        key={idx}
                        className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-paper"
                      >
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                    ))}
                    {order.items.length > 3 && (
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-ink/5 text-sm font-bold text-ink-soft">
                        +{order.items.length - 3}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Wishlist Tab */}
        {activeTab === "wishlist" && (
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {wishlist.length === 0 ? (
              <div className="col-span-full flex flex-col items-center justify-center py-12 text-center">
                <Heart size={48} className="mb-4 text-ink-soft" />
                <h3 className="text-xl font-bold text-ink">Your wishlist is empty</h3>
                <p className="mt-2 text-ink-soft">
                  Save products you love to your wishlist
                </p>
                <Link
                  href="/shop"
                  className="mt-4 rounded-xl bg-clay px-6 py-3 font-bold text-cream transition-colors hover:bg-clay-deep"
                >
                  Browse Products
                </Link>
              </div>
            ) : (
              wishlist.map((item) => (
                <div
                  key={item.id}
                  className="group relative overflow-hidden rounded-2xl border border-ink/10 bg-paper"
                >
                  <Link href={`/product/${item.product.slug}`}>
                    <div className="relative aspect-square overflow-hidden">
                      <Image
                        src={item.product.images[0]}
                        alt={item.product.name}
                        fill
                        className="object-cover transition-transform group-hover:scale-105"
                      />
                    </div>
                    <div className="p-3">
                      <h3 className="font-bold text-ink line-clamp-2">
                        {item.product.name}
                      </h3>
                      <p className="mt-1 font-bold text-clay">
                        Rs. {(item.product.priceCents / 100).toLocaleString()}
                      </p>
                    </div>
                  </Link>
                  <button
                    onClick={() => handleRemoveFromWishlist(item.productId)}
                    className="absolute right-2 top-2 rounded-full bg-paper p-2 text-rose shadow-soft transition-colors hover:bg-rose hover:text-cream"
                  >
                    <X size={16} />
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}
