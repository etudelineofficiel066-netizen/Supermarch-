import { users, products, orders, orderItems, type User, type InsertUser, type Product, type InsertProduct, type Order, type InsertOrder, type OrderItem, type InsertOrderItem, type ProductWithMerchant, type OrderWithDetails } from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql, count } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserStatus(id: string, status: "pending" | "approved" | "rejected"): Promise<void>;
  updateUserStripeInfo(id: string, customerId?: string, accountId?: string): Promise<void>;
  updateMerchantVerificationInfo(id: string, verificationData: Partial<InsertUser>): Promise<void>;
  
  // Product methods
  getProducts(): Promise<ProductWithMerchant[]>;
  getProductById(id: string): Promise<Product | undefined>;
  getProductsByMerchant(merchantId: string): Promise<Product[]>;
  createProduct(product: InsertProduct & { merchantId: string }): Promise<Product>;
  updateProduct(id: string, product: Partial<Product>): Promise<void>;
  deleteProduct(id: string): Promise<void>;
  
  // Order methods
  createOrder(order: InsertOrder): Promise<Order>;
  createOrderItem(orderItem: InsertOrderItem): Promise<OrderItem>;
  getOrderById(id: string): Promise<OrderWithDetails | undefined>;
  getOrdersByMerchant(merchantId: string): Promise<OrderWithDetails[]>;
  updateOrderStatus(id: string, status: "pending" | "confirmed" | "preparing" | "shipped" | "delivered" | "cancelled"): Promise<void>;
  updateOrderPaymentIntent(id: string, paymentIntentId: string): Promise<void>;
  
  // Admin methods
  getPendingMerchants(): Promise<User[]>;
  getApprovedMerchants(): Promise<User[]>;
  getAllMerchants(): Promise<User[]>;
  deleteMerchant(id: string): Promise<void>;
  createAdmin(admin: InsertUser): Promise<User>;
  getAllAdmins(): Promise<User[]>;
  getStats(): Promise<{
    totalMerchants: number;
    totalProducts: number;
    totalOrders: number;
    monthlyCommissions: number;
  }>;

  sessionStore: any;
}

export class DatabaseStorage implements IStorage {
  sessionStore: any;

  constructor() {
    this.sessionStore = new PostgresSessionStore({ 
      pool, 
      createTableIfMissing: true 
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUserStatus(id: string, status: "pending" | "approved" | "rejected"): Promise<void> {
    await db
      .update(users)
      .set({ status })
      .where(eq(users.id, id));
  }

  async updateUserStripeInfo(id: string, customerId?: string, accountId?: string): Promise<void> {
    const updates: { stripeCustomerId?: string; stripeAccountId?: string } = {};
    if (customerId) updates.stripeCustomerId = customerId;
    if (accountId) updates.stripeAccountId = accountId;
    
    await db
      .update(users)
      .set(updates)
      .where(eq(users.id, id));
  }

  async updateMerchantVerificationInfo(id: string, verificationData: Partial<InsertUser>): Promise<void> {
    await db
      .update(users)
      .set(verificationData)
      .where(eq(users.id, id));
  }

  async getProducts(): Promise<ProductWithMerchant[]> {
    return await db
      .select({
        id: products.id,
        merchantId: products.merchantId,
        name: products.name,
        description: products.description,
        price: products.price,
        category: products.category,
        imageUrl: products.imageUrl,
        stock: products.stock,
        isActive: products.isActive,
        createdAt: products.createdAt,
        merchant: {
          id: users.id,
          storeName: users.storeName,
          username: users.username,
          firstName: users.firstName,
          lastName: users.lastName,
          city: users.city,
          region: users.region,
          idNumber: users.idNumber,
          status: users.status,
          role: users.role,
        },
      })
      .from(products)
      .innerJoin(users, eq(products.merchantId, users.id))
      .where(and(eq(products.isActive, true), eq(users.status, "approved")))
      .orderBy(desc(products.createdAt));
  }

  async getProductById(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product || undefined;
  }

  async getProductsByMerchant(merchantId: string): Promise<Product[]> {
    return await db
      .select()
      .from(products)
      .where(eq(products.merchantId, merchantId))
      .orderBy(desc(products.createdAt));
  }

  async createProduct(product: InsertProduct & { merchantId: string }): Promise<Product> {
    const [newProduct] = await db
      .insert(products)
      .values(product)
      .returning();
    return newProduct;
  }

  async updateProduct(id: string, product: Partial<Product>): Promise<void> {
    await db
      .update(products)
      .set(product)
      .where(eq(products.id, id));
  }

  async deleteProduct(id: string): Promise<void> {
    await db.delete(products).where(eq(products.id, id));
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const [newOrder] = await db
      .insert(orders)
      .values(order)
      .returning();
    return newOrder;
  }

  async createOrderItem(orderItem: InsertOrderItem): Promise<OrderItem> {
    const [newOrderItem] = await db
      .insert(orderItems)
      .values(orderItem)
      .returning();
    return newOrderItem;
  }

  async getOrderById(id: string): Promise<OrderWithDetails | undefined> {
    const result = await db
      .select({
        id: orders.id,
        customerEmail: orders.customerEmail,
        customerName: orders.customerName,
        merchantId: orders.merchantId,
        status: orders.status,
        totalAmount: orders.totalAmount,
        commissionAmount: orders.commissionAmount,
        stripePaymentIntentId: orders.stripePaymentIntentId,
        deliveryAddress: orders.deliveryAddress,
        notes: orders.notes,
        createdAt: orders.createdAt,
        merchant: {
          id: users.id,
          storeName: users.storeName,
          username: users.username,
        },
      })
      .from(orders)
      .innerJoin(users, eq(orders.merchantId, users.id))
      .where(eq(orders.id, id));

    if (result.length === 0) return undefined;

    const order = result[0];
    
    const items = await db
      .select({
        id: orderItems.id,
        orderId: orderItems.orderId,
        productId: orderItems.productId,
        quantity: orderItems.quantity,
        price: orderItems.price,
        product: {
          id: products.id,
          name: products.name,
          imageUrl: products.imageUrl,
        },
      })
      .from(orderItems)
      .innerJoin(products, eq(orderItems.productId, products.id))
      .where(eq(orderItems.orderId, id));

    return {
      ...order,
      orderItems: items,
    };
  }

  async getOrdersByMerchant(merchantId: string): Promise<OrderWithDetails[]> {
    const merchantOrders = await db
      .select({
        id: orders.id,
        customerEmail: orders.customerEmail,
        customerName: orders.customerName,
        merchantId: orders.merchantId,
        status: orders.status,
        totalAmount: orders.totalAmount,
        commissionAmount: orders.commissionAmount,
        stripePaymentIntentId: orders.stripePaymentIntentId,
        deliveryAddress: orders.deliveryAddress,
        notes: orders.notes,
        createdAt: orders.createdAt,
        merchant: {
          id: users.id,
          storeName: users.storeName,
          username: users.username,
        },
      })
      .from(orders)
      .innerJoin(users, eq(orders.merchantId, users.id))
      .where(eq(orders.merchantId, merchantId))
      .orderBy(desc(orders.createdAt));

    const ordersWithItems = await Promise.all(
      merchantOrders.map(async (order) => {
        const items = await db
          .select({
            id: orderItems.id,
            orderId: orderItems.orderId,
            productId: orderItems.productId,
            quantity: orderItems.quantity,
            price: orderItems.price,
            product: {
              id: products.id,
              name: products.name,
              imageUrl: products.imageUrl,
            },
          })
          .from(orderItems)
          .innerJoin(products, eq(orderItems.productId, products.id))
          .where(eq(orderItems.orderId, order.id));

        return {
          ...order,
          orderItems: items,
        };
      })
    );

    return ordersWithItems;
  }

  async updateOrderStatus(id: string, status: "pending" | "confirmed" | "preparing" | "shipped" | "delivered" | "cancelled"): Promise<void> {
    await db
      .update(orders)
      .set({ status })
      .where(eq(orders.id, id));
  }

  async updateOrderPaymentIntent(id: string, paymentIntentId: string): Promise<void> {
    await db
      .update(orders)
      .set({ stripePaymentIntentId: paymentIntentId })
      .where(eq(orders.id, id));
  }

  async getPendingMerchants(): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .where(and(eq(users.role, "merchant"), eq(users.status, "pending")))
      .orderBy(desc(users.createdAt));
  }

  async getApprovedMerchants(): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .where(and(eq(users.role, "merchant"), eq(users.status, "approved")))
      .orderBy(desc(users.createdAt));
  }

  async getAllMerchants(): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .where(eq(users.role, "merchant"))
      .orderBy(desc(users.createdAt));
  }

  async deleteMerchant(id: string): Promise<void> {
    // Supprimer d'abord les produits du marchand (cascade)
    await db
      .delete(products)
      .where(eq(products.merchantId, id));
    
    // Supprimer le marchand
    await db
      .delete(users)
      .where(eq(users.id, id));
  }

  async createAdmin(insertAdmin: InsertUser): Promise<User> {
    const [admin] = await db
      .insert(users)
      .values({ ...insertAdmin, role: "admin", status: "approved" })
      .returning();
    return admin;
  }

  async getAllAdmins(): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .where(eq(users.role, "admin"))
      .orderBy(desc(users.createdAt));
  }

  async getStats(): Promise<{
    totalMerchants: number;
    totalProducts: number;
    totalOrders: number;
    monthlyCommissions: number;
  }> {
    const [merchantCount] = await db
      .select({ count: count() })
      .from(users)
      .where(and(eq(users.role, "merchant"), eq(users.status, "approved")));

    const [productCount] = await db
      .select({ count: count() })
      .from(products)
      .where(eq(products.isActive, true));

    const [orderCount] = await db
      .select({ count: count() })
      .from(orders);

    const [commissionSum] = await db
      .select({ 
        total: sql<number>`COALESCE(SUM(${orders.commissionAmount}), 0)` 
      })
      .from(orders)
      .where(sql`${orders.createdAt} >= date_trunc('month', current_date)`);

    return {
      totalMerchants: merchantCount.count,
      totalProducts: productCount.count,
      totalOrders: orderCount.count,
      monthlyCommissions: Number(commissionSum.total) || 0,
    };
  }

  // Initialize default admin account
  async initializeDefaultAdmin(): Promise<void> {
    try {
      // Check if admin already exists
      const existingAdmin = await db
        .select()
        .from(users)
        .where(eq(users.role, 'admin'))
        .limit(1);

      if (existingAdmin.length === 0) {
        // Create default admin account
        const { scrypt, randomBytes } = await import('crypto');
        const { promisify } = await import('util');
        const scryptAsync = promisify(scrypt);
        
        const salt = randomBytes(16).toString("hex");
        const buf = (await scryptAsync('admin123', salt, 64)) as Buffer;
        const hashedPassword = `${buf.toString("hex")}.${salt}`;
        
        await db.insert(users).values({
          username: 'admin',
          email: 'admin@supermarche.com',
          password: hashedPassword,
          role: 'admin',
          status: 'approved',
          storeName: null,
          storeDescription: null,
          storeCategory: null,
        });
        
        console.log('✓ Compte administrateur par défaut créé - Email: admin@supermarche.com, Mot de passe: admin123');
      }
    } catch (error) {
      console.error('Erreur lors de la création du compte admin par défaut:', error);
    }
  }
}

export const storage = new DatabaseStorage();
