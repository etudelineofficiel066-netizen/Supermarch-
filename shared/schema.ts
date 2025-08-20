import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, integer, timestamp, boolean, pgEnum, index } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const userRoleEnum = pgEnum("user_role", ["merchant", "admin"]);
export const orderStatusEnum = pgEnum("order_status", ["pending", "confirmed", "preparing", "shipped", "delivered", "cancelled"]);
export const merchantStatusEnum = pgEnum("merchant_status", ["pending", "approved", "rejected"]);

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: userRoleEnum("role").notNull(),
  status: merchantStatusEnum("status").default("pending"),
  storeName: text("store_name"),
  storeDescription: text("store_description"),
  storeCategory: text("store_category"),
  
  // Informations d'identité du marchand
  firstName: text("first_name"),
  lastName: text("last_name"),
  phoneNumber: text("phone_number"),
  idNumber: text("id_number"), // Numéro de pièce d'identité
  idType: text("id_type"), // Type de pièce (CNI, Passeport, etc.)
  
  // Informations de localisation
  businessAddress: text("business_address"),
  city: text("city"),
  region: text("region"),
  country: text("country").default("Senegal"),
  postalCode: text("postal_code"),
  businessPhone: text("business_phone"),
  
  // Documents de vérification
  idDocumentUrl: text("id_document_url"), // URL du document d'identité scanné
  businessLicenseUrl: text("business_license_url"), // Licence commerciale si applicable
  
  stripeCustomerId: text("stripe_customer_id"),
  stripeAccountId: text("stripe_account_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Indexes pour optimiser les performances sur de gros volumes de données

export const products = pgTable("products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  merchantId: varchar("merchant_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  price: decimal("price", { precision: 12, scale: 2 }).notNull(), // Augmenté pour de gros montants
  category: text("category"),
  imageUrl: text("image_url"),
  stock: integer("stock").default(0),
  isActive: boolean("is_active").default(true),
  sku: text("sku"), // SKU pour gestion d'inventaire avancée
  tags: text("tags").array(), // Tags pour recherche avancée
  weight: decimal("weight", { precision: 8, scale: 2 }), // Poids pour livraison
  dimensions: text("dimensions"), // Dimensions pour livraison
  salePrice: decimal("sale_price", { precision: 12, scale: 2 }), // Prix de promotion
  saleStartDate: timestamp("sale_start_date"),
  saleEndDate: timestamp("sale_end_date"),
  lowStockThreshold: integer("low_stock_threshold").default(10), // Seuil stock faible
  totalSales: integer("total_sales").default(0), // Compteur de ventes
  viewCount: integer("view_count").default(0), // Compteur de vues
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0"), // Note moyenne
  reviewCount: integer("review_count").default(0), // Nombre d'avis
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderNumber: text("order_number").notNull().unique(), // Numéro de commande unique
  customerEmail: text("customer_email").notNull(),
  customerName: text("customer_name").notNull(),
  customerPhone: text("customer_phone"),
  merchantId: varchar("merchant_id").notNull().references(() => users.id),
  status: orderStatusEnum("status").default("pending"),
  totalAmount: decimal("total_amount", { precision: 12, scale: 2 }).notNull(),
  commissionAmount: decimal("commission_amount", { precision: 12, scale: 2 }).notNull(),
  taxAmount: decimal("tax_amount", { precision: 12, scale: 2 }).default("0"),
  shippingAmount: decimal("shipping_amount", { precision: 12, scale: 2 }).default("0"),
  discountAmount: decimal("discount_amount", { precision: 12, scale: 2 }).default("0"),
  stripePaymentIntentId: text("stripe_payment_intent_id"),
  paymentMethod: text("payment_method"), // Méthode de paiement
  paymentStatus: text("payment_status").default("pending"), // Statut du paiement
  deliveryAddress: text("delivery_address"),
  deliveryMethod: text("delivery_method"), // Méthode de livraison
  trackingNumber: text("tracking_number"), // Numéro de suivi
  estimatedDelivery: timestamp("estimated_delivery"),
  actualDelivery: timestamp("actual_delivery"),
  notes: text("notes"),
  customerNotes: text("customer_notes"), // Notes du client
  internalNotes: text("internal_notes"), // Notes internes
  cancelReason: text("cancel_reason"), // Raison d'annulation
  refundAmount: decimal("refund_amount", { precision: 12, scale: 2 }),
  refundReason: text("refund_reason"),
  metadata: text("metadata"), // Données supplémentaires en JSON
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Indexes pour optimiser les requêtes sur les produits (définitions supprimées temporairement pour éviter les erreurs)

export const orderItems = pgTable("order_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderId: varchar("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  productId: varchar("product_id").notNull().references(() => products.id),
  quantity: integer("quantity").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
});

// Indexes optimisés supprimés temporairement pour éviter les erreurs de compilation

// Tables supplémentaires pour une plateforme e-commerce complète

// Table des catégories de produits
export const categories = pgTable("categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  parentId: varchar("parent_id").references(() => categories.id), // Catégories hiérarchiques
  imageUrl: text("image_url"),
  isActive: boolean("is_active").default(true),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// Table des avis clients
export const reviews = pgTable("reviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  orderId: varchar("order_id").references(() => orders.id),
  customerEmail: text("customer_email").notNull(),
  customerName: text("customer_name").notNull(),
  rating: integer("rating").notNull(), // 1-5 étoiles
  title: text("title"),
  comment: text("comment"),
  isVerified: boolean("is_verified").default(false), // Achat vérifié
  isPublished: boolean("is_published").default(true),
  helpfulVotes: integer("helpful_votes").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// Table des images de produits
export const productImages = pgTable("product_images", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  imageUrl: text("image_url").notNull(),
  altText: text("alt_text"),
  sortOrder: integer("sort_order").default(0),
  isPrimary: boolean("is_primary").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Table des variantes de produits (taille, couleur, etc.)
export const productVariants = pgTable("product_variants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  sku: text("sku").notNull().unique(),
  name: text("name").notNull(), // Ex: "Taille L, Couleur Rouge"
  attributes: text("attributes"), // JSON des attributs {size: "L", color: "red"}
  price: decimal("price", { precision: 12, scale: 2 }),
  salePrice: decimal("sale_price", { precision: 12, scale: 2 }),
  stock: integer("stock").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Table des coupons de réduction
export const coupons = pgTable("coupons", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  discountType: text("discount_type").notNull(), // "percentage" ou "fixed"
  discountValue: decimal("discount_value", { precision: 12, scale: 2 }).notNull(),
  minimumOrder: decimal("minimum_order", { precision: 12, scale: 2 }),
  maxDiscountAmount: decimal("max_discount_amount", { precision: 12, scale: 2 }),
  usageLimit: integer("usage_limit"), // Limite d'utilisation globale
  usageLimitPerUser: integer("usage_limit_per_user"), // Limite par utilisateur
  usedCount: integer("used_count").default(0),
  isActive: boolean("is_active").default(true),
  startsAt: timestamp("starts_at"),
  expiresAt: timestamp("expires_at"),
  merchantId: varchar("merchant_id").references(() => users.id), // null = coupon global
  createdAt: timestamp("created_at").defaultNow(),
});

// Table des utilisations de coupons
export const couponUsages = pgTable("coupon_usages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  couponId: varchar("coupon_id").notNull().references(() => coupons.id),
  orderId: varchar("order_id").notNull().references(() => orders.id),
  customerEmail: text("customer_email").notNull(),
  discountAmount: decimal("discount_amount", { precision: 12, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Table des notifications
export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  customerEmail: text("customer_email"), // Pour notifications aux clients
  type: text("type").notNull(), // "order", "product", "system", etc.
  title: text("title").notNull(),
  message: text("message").notNull(),
  data: text("data"), // JSON avec données supplémentaires
  isRead: boolean("is_read").default(false),
  priority: text("priority").default("normal"), // "low", "normal", "high", "urgent"
  createdAt: timestamp("created_at").defaultNow(),
});

// Table des logs d'activité pour audit
export const activityLogs = pgTable("activity_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  action: text("action").notNull(), // "create", "update", "delete", "login", etc.
  entityType: text("entity_type").notNull(), // "product", "order", "user", etc.
  entityId: varchar("entity_id"),
  oldValues: text("old_values"), // JSON des anciennes valeurs
  newValues: text("new_values"), // JSON des nouvelles valeurs
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Table des configurations système
export const systemSettings = pgTable("system_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  key: text("key").notNull().unique(),
  value: text("value"),
  description: text("description"),
  category: text("category").default("general"),
  isPublic: boolean("is_public").default(false), // Visible côté client
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Index PostgreSQL seront ajoutés directement via SQL une fois la base stabilisée

// Relations complètes
export const usersRelations = relations(users, ({ many }) => ({
  products: many(products),
  orders: many(orders),
  notifications: many(notifications),
  activityLogs: many(activityLogs),
  coupons: many(coupons),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  merchant: one(users, {
    fields: [products.merchantId],
    references: [users.id],
  }),
  orderItems: many(orderItems),
  reviews: many(reviews),
  images: many(productImages),
  variants: many(productVariants),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  merchant: one(users, {
    fields: [orders.merchantId],
    references: [users.id],
  }),
  orderItems: many(orderItems),
  couponUsages: many(couponUsages),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id],
  }),
}));

export const categoriesRelations = relations(categories, ({ one, many }) => ({
  parent: one(categories, {
    fields: [categories.parentId],
    references: [categories.id],
  }),
  children: many(categories),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  product: one(products, {
    fields: [reviews.productId],
    references: [products.id],
  }),
  order: one(orders, {
    fields: [reviews.orderId],
    references: [orders.id],
  }),
}));

export const productImagesRelations = relations(productImages, ({ one }) => ({
  product: one(products, {
    fields: [productImages.productId],
    references: [products.id],
  }),
}));

export const productVariantsRelations = relations(productVariants, ({ one }) => ({
  product: one(products, {
    fields: [productVariants.productId],
    references: [products.id],
  }),
}));

export const couponsRelations = relations(coupons, ({ one, many }) => ({
  merchant: one(users, {
    fields: [coupons.merchantId],
    references: [users.id],
  }),
  usages: many(couponUsages),
}));

export const couponUsagesRelations = relations(couponUsages, ({ one }) => ({
  coupon: one(coupons, {
    fields: [couponUsages.couponId],
    references: [coupons.id],
  }),
  order: one(orders, {
    fields: [couponUsages.orderId],
    references: [orders.id],
  }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
}));

export const activityLogsRelations = relations(activityLogs, ({ one }) => ({
  user: one(users, {
    fields: [activityLogs.userId],
    references: [users.id],
  }),
}));

// Schemas for validation
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  status: true,
  stripeCustomerId: true,
  stripeAccountId: true,
});

export const insertProductSchema = createInsertSchema(products).omit({
  id: true,
  createdAt: true,
  merchantId: true,
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  createdAt: true,
  stripePaymentIntentId: true,
});

export const insertOrderItemSchema = createInsertSchema(orderItems).omit({
  id: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Product = typeof products.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type OrderItem = typeof orderItems.$inferSelect;
export type InsertOrderItem = z.infer<typeof insertOrderItemSchema>;

// Extended types with relations
export type ProductWithMerchant = Product & {
  merchant: Pick<User, 'id' | 'storeName' | 'username'>;
};

export type OrderWithDetails = Order & {
  merchant: Pick<User, 'id' | 'storeName' | 'username'>;
  orderItems: (OrderItem & {
    product: Pick<Product, 'id' | 'name' | 'imageUrl'>;
  })[];
};
