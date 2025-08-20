import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, integer, timestamp, boolean, pgEnum, index } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const userRoleEnum = pgEnum("user_role", ["merchant", "admin", "delivery"]);
export const orderStatusEnum = pgEnum("order_status", ["pending", "confirmed", "preparing", "shipped", "in_transit", "out_for_delivery", "delivered", "cancelled"]);
export const deliveryTypeEnum = pgEnum("delivery_type", ["standard", "express", "pickup"]);
export const deliveryZoneEnum = pgEnum("delivery_zone", ["dakar_centre", "dakar_banlieue", "thies", "saint_louis", "kaolack", "ziguinchor", "autres_regions"]);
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
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  category: text("category"),
  imageUrl: text("image_url"),
  stock: integer("stock").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Table des zones de livraison
export const deliveryZones = pgTable("delivery_zones", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  zone: deliveryZoneEnum("zone").notNull(),
  standardCost: decimal("standard_cost", { precision: 12, scale: 2 }).notNull(),
  expressCost: decimal("express_cost", { precision: 12, scale: 2 }).notNull(),
  standardDuration: text("standard_duration").notNull(), // "2-3 jours"
  expressDuration: text("express_duration").notNull(), // "24-48h"
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Table des transporteurs
export const carriers = pgTable("carriers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  phone: text("phone"),
  email: text("email"),
  vehicleType: text("vehicle_type"), // "moto", "voiture", "camion"
  isActive: boolean("is_active").default(true),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("5.00"),
  totalDeliveries: integer("total_deliveries").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// Table des livreurs attachés aux marchands
export const merchantDeliverers = pgTable("merchant_deliverers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  merchantId: varchar("merchant_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  delivererId: varchar("deliverer_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Table des notifications pour les livreurs
export const delivererNotifications = pgTable("deliverer_notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  delivererId: varchar("deliverer_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  orderId: varchar("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  type: text("type").notNull().default("new_order"), // "new_order", "order_update", etc.
  title: text("title").notNull(),
  message: text("message").notNull(),
  customerData: text("customer_data").notNull(), // JSON string: {name, email, phone, address}
  isRead: boolean("is_read").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderNumber: text("order_number").notNull().unique(),
  customerEmail: text("customer_email").notNull(),
  customerName: text("customer_name").notNull(),
  merchantId: varchar("merchant_id").notNull().references(() => users.id),
  status: orderStatusEnum("status").default("pending"),
  totalAmount: decimal("total_amount", { precision: 12, scale: 2 }).notNull(),
  commissionAmount: decimal("commission_amount", { precision: 12, scale: 2 }).notNull(),
  stripePaymentIntentId: text("stripe_payment_intent_id"),
  deliveryAddress: text("delivery_address"),
  customerPhone: text("customer_phone"),
  notes: text("notes"),
  
  // Informations de livraison
  deliveryType: deliveryTypeEnum("delivery_type").default("standard"),
  deliveryZone: deliveryZoneEnum("delivery_zone"),
  deliveryCost: decimal("delivery_cost", { precision: 12, scale: 2 }).default("0"),
  estimatedDelivery: timestamp("estimated_delivery"),
  actualDelivery: timestamp("actual_delivery"),
  carrierId: varchar("carrier_id").references(() => carriers.id),
  trackingNumber: text("tracking_number"),
  deliveryNotes: text("delivery_notes"),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Table de suivi des livraisons
export const deliveryTracking = pgTable("delivery_tracking", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderId: varchar("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  status: orderStatusEnum("status").notNull(),
  location: text("location"),
  notes: text("notes"),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const orderItems = pgTable("order_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderId: varchar("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  productId: varchar("product_id").notNull().references(() => products.id),
  quantity: integer("quantity").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  products: many(products),
  orders: many(orders),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  merchant: one(users, {
    fields: [products.merchantId],
    references: [users.id],
  }),
  orderItems: many(orderItems),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  merchant: one(users, {
    fields: [orders.merchantId],
    references: [users.id],
  }),
  orderItems: many(orderItems),
  carrier: one(carriers, {
    fields: [orders.carrierId],
    references: [carriers.id],
  }),
  deliveryTracking: many(deliveryTracking),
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

export const deliveryZonesRelations = relations(deliveryZones, ({ many }) => ({
  orders: many(orders),
}));

export const carriersRelations = relations(carriers, ({ many }) => ({
  orders: many(orders),
  deliveryTracking: many(deliveryTracking),
}));

export const merchantDeliverersRelations = relations(merchantDeliverers, ({ one }) => ({
  merchant: one(users, {
    fields: [merchantDeliverers.merchantId],
    references: [users.id],
  }),
  deliverer: one(users, {
    fields: [merchantDeliverers.delivererId],
    references: [users.id],
  }),
}));

export const deliveryTrackingRelations = relations(deliveryTracking, ({ one }) => ({
  order: one(orders, {
    fields: [deliveryTracking.orderId],
    references: [orders.id],
  }),
}));

export const delivererNotificationsRelations = relations(delivererNotifications, ({ one }) => ({
  deliverer: one(users, {
    fields: [delivererNotifications.delivererId],
    references: [users.id],
  }),
  order: one(orders, {
    fields: [delivererNotifications.orderId],
    references: [orders.id],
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

export const insertDelivererNotificationSchema = createInsertSchema(delivererNotifications);

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Product = typeof products.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type OrderItem = typeof orderItems.$inferSelect;
export type InsertOrderItem = z.infer<typeof insertOrderItemSchema>;
export type DelivererNotification = typeof delivererNotifications.$inferSelect;
export type InsertDelivererNotification = z.infer<typeof insertDelivererNotificationSchema>;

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
