import {
  pgTable,
  serial,
  integer,
  varchar,
  text,
  boolean,
  jsonb,
  timestamp,
  uuid,
  index,
} from "drizzle-orm/pg-core";

// Product categories are fully data-driven: add a row here (any slug/name)
// and it appears in the nav, shop filters, footer and home page automatically.
export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 80 }).notNull().unique(),
  name: varchar("name", { length: 120 }).notNull(),
  blurb: varchar("blurb", { length: 280 }).notNull().default(""),
  image: text("image").notNull(),
  accent: varchar("accent", { length: 20 }).notNull().default("clay"),
  featured: boolean("featured").notNull().default(false),
  position: integer("position").notNull().default(0),
});

export const products = pgTable(
  "products",
  {
    id: serial("id").primaryKey(),
    slug: varchar("slug", { length: 160 }).notNull().unique(),
    name: varchar("name", { length: 200 }).notNull(),
    tagline: varchar("tagline", { length: 240 }).notNull(),
    description: text("description").notNull(),
    details: jsonb("details").$type<string[]>().notNull().default([]),
    priceCents: integer("price_cents").notNull(),
    compareAtCents: integer("compare_at_cents"),
    // slug of a row in `categories`
    collection: varchar("collection", { length: 80 }).notNull(),
    // free-form product type label, e.g. "Audio", "Skincare"
    category: varchar("category", { length: 60 }).notNull(),
    images: jsonb("images").$type<string[]>().notNull().default([]),
    videoUrl: text("video_url"),
    badge: varchar("badge", { length: 40 }),
    ages: varchar("ages", { length: 20 }),
    stock: integer("stock").notNull().default(25),
    deliveryTime: varchar("delivery_time", { length: 60 }).notNull().default("3-5 days"),
    featured: boolean("featured").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("products_collection_idx").on(t.collection),
    index("products_featured_idx").on(t.featured),
  ]
);

export const reviews = pgTable(
  "reviews",
  {
    id: serial("id").primaryKey(),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    author: varchar("author", { length: 120 }).notNull(),
    rating: integer("rating").notNull(),
    title: varchar("title", { length: 160 }),
    body: text("body").notNull(),
    verified: boolean("verified").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("reviews_product_idx").on(t.productId)]
);

export const orders = pgTable("orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  customerName: varchar("customer_name", { length: 160 }).notNull(),
  email: varchar("email", { length: 200 }).notNull(),
  phone: varchar("phone", { length: 40 }),
  address: varchar("address", { length: 240 }).notNull(),
  city: varchar("city", { length: 120 }).notNull(),
  postcode: varchar("postcode", { length: 20 }).notNull().default("00000"),
  country: varchar("country", { length: 80 }).notNull().default("Pakistan"),
  items:
    jsonb("items").$type<
      {
        slug: string;
        name: string;
        priceCents: number;
        qty: number;
        image: string;
        deliveryTime?: string;
      }[]
    >().notNull(),
  subtotalCents: integer("subtotal_cents").notNull(),
  shippingCents: integer("shipping_cents").notNull(),
  totalCents: integer("total_cents").notNull(),
  paymentMethod: varchar("payment_method", { length: 40 }).notNull().default("cod"),
  transactionId: varchar("transaction_id", { length: 120 }),
  paymentStatus: varchar("payment_status", { length: 30 }).notNull().default("pending"),
  orderSource: varchar("order_source", { length: 40 }).notNull().default("website"),
  status: varchar("status", { length: 30 }).notNull().default("new"), // new | sent_to_supplier | shipped | delivered | cancelled
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const settings = pgTable("settings", {
  key: varchar("key", { length: 80 }).primaryKey(),
  value: text("value").notNull(),
});

// ————— Customer Authentication (Separate from Admin) —————
export const customers = pgTable(
  "customers",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 160 }).notNull(),
    email: varchar("email", { length: 200 }).notNull().unique(),
    phone: varchar("phone", { length: 40 }),
    passwordHash: varchar("password_hash", { length: 255 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("customers_email_idx").on(t.email),
  ]
);

export const customerSessions = pgTable(
  "customer_sessions",
  {
    id: serial("id").primaryKey(),
    customerId: integer("customer_id")
      .notNull()
      .references(() => customers.id, { onDelete: "cascade" }),
    token: varchar("token", { length: 255 }).notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("customer_sessions_token_idx").on(t.token),
    index("customer_sessions_customer_idx").on(t.customerId),
  ]
);

export const wishlists = pgTable(
  "wishlists",
  {
    id: serial("id").primaryKey(),
    customerId: integer("customer_id")
      .notNull()
      .references(() => customers.id, { onDelete: "cascade" }),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("wishlists_customer_idx").on(t.customerId),
    index("wishlists_product_idx").on(t.productId),
  ]
);

export type Category = typeof categories.$inferSelect;
export type Product = typeof products.$inferSelect;
export type Review = typeof reviews.$inferSelect;
export type Order = typeof orders.$inferSelect;
