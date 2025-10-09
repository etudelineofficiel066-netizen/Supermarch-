import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { insertProductSchema, insertOrderSchema } from "@shared/schema";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";
import { createNotificationForMerchantDeliverers } from "./notification-system";
// Stripe will be configured when keys are provided
let stripe: any = null;

if (process.env.STRIPE_SECRET_KEY) {
  const Stripe = require('stripe');
  stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: "2024-12-18",
  });
}

// Middleware to check authentication
function requireAuth(req: any, res: any, next: any) {
  if (!req.isAuthenticated()) {
    return res.sendStatus(401);
  }
  next();
}

// Middleware to check merchant role and approval
function requireApprovedMerchant(req: any, res: any, next: any) {
  if (!req.isAuthenticated() || req.user.role !== "merchant" || req.user.status !== "approved") {
    return res.sendStatus(403);
  }
  next();
}

// Middleware to check admin role
function requireAdmin(req: any, res: any, next: any) {
  if (!req.isAuthenticated() || req.user.role !== "admin") {
    return res.sendStatus(403);
  }
  next();
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication
  setupAuth(app);

  // Public routes
  
  // Health check endpoint for Render
  app.get("/api/health", (req, res) => {
    res.status(200).json({ 
      status: "ok", 
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || "development"
    });
  });
  
  // Get all products (public)
  app.get("/api/products", async (req, res) => {
    try {
      const products = await storage.getProducts();
      res.json(products);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get single product (public)
  app.get("/api/products/:id", async (req, res) => {
    try {
      const product = await storage.getProductById(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Merchant routes
  
  // Get merchant's products
  app.get("/api/merchant/products", requireApprovedMerchant, async (req, res) => {
    try {
      const products = await storage.getProductsByMerchant(req.user!.id);
      res.json(products);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Create product
  app.post("/api/merchant/products", requireApprovedMerchant, async (req, res) => {
    try {
      console.log("Received product data:", req.body);
      const validatedData = insertProductSchema.parse(req.body);
      console.log("Validated data:", validatedData);
      const product = await storage.createProduct({
        ...validatedData,
        merchantId: req.user!.id,
      });
      res.status(201).json(product);
    } catch (error: any) {
      console.error("Product creation error:", error);
      if (error.errors) {
        console.error("Validation errors:", error.errors);
        res.status(400).json({ 
          message: "Validation failed", 
          errors: error.errors,
          received: req.body 
        });
      } else {
        res.status(400).json({ message: error.message });
      }
    }
  });

  // Update product
  app.put("/api/merchant/products/:id", requireApprovedMerchant, async (req, res) => {
    try {
      const product = await storage.getProductById(req.params.id);
      if (!product || product.merchantId !== req.user!.id) {
        return res.status(404).json({ message: "Product not found" });
      }

      const validatedData = insertProductSchema.partial().parse(req.body);
      await storage.updateProduct(req.params.id, validatedData);
      res.json({ message: "Product updated successfully" });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Delete product
  app.delete("/api/merchant/products/:id", requireApprovedMerchant, async (req, res) => {
    try {
      const product = await storage.getProductById(req.params.id);
      if (!product || product.merchantId !== req.user!.id) {
        return res.status(404).json({ message: "Product not found" });
      }

      await storage.deleteProduct(req.params.id);
      res.json({ message: "Product deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get merchant's orders
  app.get("/api/merchant/orders", requireApprovedMerchant, async (req, res) => {
    try {
      const orders = await storage.getOrdersByMerchant(req.user!.id);
      res.json(orders);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Update order status
  app.put("/api/merchant/orders/:id/status", requireApprovedMerchant, async (req, res) => {
    try {
      const { status } = req.body;
      const order = await storage.getOrderById(req.params.id);
      
      if (!order || order.merchantId !== req.user!.id) {
        return res.status(404).json({ message: "Order not found" });
      }

      await storage.updateOrderStatus(req.params.id, status);
      res.json({ message: "Order status updated successfully" });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Admin routes
  
  // Get pending merchants
  app.get("/api/admin/merchants/pending", requireAdmin, async (req, res) => {
    try {
      const merchants = await storage.getPendingMerchants();
      res.json(merchants);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get approved merchants
  app.get("/api/admin/merchants/approved", requireAdmin, async (req, res) => {
    try {
      const merchants = await storage.getApprovedMerchants();
      res.json(merchants);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get all merchants
  app.get("/api/admin/merchants/all", requireAdmin, async (req, res) => {
    try {
      const merchants = await storage.getAllMerchants();
      res.json(merchants);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Approve/reject merchant
  app.put("/api/admin/merchants/:id/status", requireAdmin, async (req, res) => {
    try {
      const { status } = req.body;
      await storage.updateUserStatus(req.params.id, status);
      res.json({ message: `Merchant ${status} successfully` });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Delete merchant
  app.delete("/api/admin/merchants/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteMerchant(req.params.id);
      res.json({ message: "Merchant deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Create new admin
  app.post("/api/admin/create-admin", requireAdmin, async (req, res) => {
    try {
      const adminData = req.body;
      
      // Check if email already exists
      const existingUser = await storage.getUserByEmail(adminData.email);
      if (existingUser) {
        return res.status(400).json({ message: "Un utilisateur avec cet email existe déjà" });
      }

      // Check if username already exists
      const existingUsername = await storage.getUserByUsername(adminData.username);
      if (existingUsername) {
        return res.status(400).json({ message: "Ce nom d'utilisateur est déjà pris" });
      }

      const newAdmin = await storage.createAdmin(adminData);
      res.json({ message: "Administrateur créé avec succès", admin: newAdmin });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get all admins
  app.get("/api/admin/admins", requireAdmin, async (req, res) => {
    try {
      const admins = await storage.getAllAdmins();
      res.json(admins);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get admin stats
  app.get("/api/admin/stats", requireAdmin, async (req, res) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Object storage routes for product images
  app.post("/api/objects/upload", async (req, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error: any) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.put("/api/product-images", async (req, res) => {
    if (!req.body.imageURL) {
      return res.status(400).json({ error: "imageURL is required" });
    }

    try {
      const objectStorageService = new ObjectStorageService();
      const objectPath = objectStorageService.normalizeObjectEntityPath(
        req.body.imageURL,
      );

      res.status(200).json({
        objectPath: objectPath,
      });
    } catch (error: any) {
      console.error("Error setting product image:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Serve product images from object storage (public access for product images)
  app.get("/objects/:objectPath(*)", async (req, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const objectFile = await objectStorageService.getObjectEntityFile(
        req.path,
      );
      objectStorageService.downloadObject(objectFile, res);
    } catch (error: any) {
      console.error("Error serving object:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  // Payment routes
  
  // Create payment intent
  app.post("/api/create-payment-intent", async (req, res) => {
    if (!stripe) {
      return res.status(501).json({ message: "Stripe not configured. Please add your Stripe keys." });
    }

    try {
      const { amount, merchantId, customerEmail, customerName, cartItems, deliveryAddress } = req.body;

      // Calculate commission (3.5% default)
      const commissionRate = 0.035;
      const commissionAmount = amount * commissionRate;

      // Generate unique order number
      const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      
      // Create order first
      const order = await storage.createOrder({
        orderNumber,
        customerEmail,
        customerName,
        merchantId,
        totalAmount: amount.toString(),
        commissionAmount: commissionAmount.toString(),
        deliveryAddress,
      });

      // Create order items
      for (const item of cartItems) {
        await storage.createOrderItem({
          orderId: order.id,
          productId: item.productId,
          quantity: item.quantity,
          price: item.price,
        });
      }

      // Create payment intent
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: "xof",
        metadata: {
          orderId: order.id,
          merchantId,
          commissionAmount: commissionAmount.toString(),
        },
      });

      // Update order with payment intent ID
      await storage.updateOrderPaymentIntent(order.id, paymentIntent.id);

      // Créer des notifications pour tous les livreurs du marchand
      const customerData = {
        name: customerName,
        email: customerEmail,
        phone: req.body.customerPhone || "",
        address: deliveryAddress
      };
      
      await createNotificationForMerchantDeliverers(
        order.id,
        merchantId,
        customerData,
        orderNumber,
        amount.toString()
      );

      res.json({ 
        clientSecret: paymentIntent.client_secret,
        orderId: order.id 
      });
    } catch (error: any) {
      res.status(500).json({ message: "Error creating payment intent: " + error.message });
    }
  });

  // Webhook to handle payment success
  app.post("/api/stripe-webhook", async (req, res) => {
    if (!stripe) {
      return res.status(501).json({ message: "Stripe not configured" });
    }

    const sig = req.headers['stripe-signature'];
    let event;

    try {
      event = stripe.webhooks.constructEvent(req.body, sig!, process.env.STRIPE_WEBHOOK_SECRET!);
    } catch (err: any) {
      console.log(`Webhook signature verification failed.`, err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    if (event.type === 'payment_intent.succeeded') {
      const paymentIntent = event.data.object;
      const orderId = paymentIntent.metadata.orderId;
      
      if (orderId) {
        await storage.updateOrderStatus(orderId, "confirmed");
      }
    }

    res.json({ received: true });
  });

  // Register notification routes
  const { registerNotificationRoutes } = await import("./notification-system");
  registerNotificationRoutes(app);

  // Register delivery routes
  const { registerDeliveryRoutes } = await import("./delivery-routes");
  registerDeliveryRoutes(app);

  // Register delivery merchant routes
  const { registerDeliveryMerchantRoutes } = await import("./delivery-merchant-routes");
  registerDeliveryMerchantRoutes(app);

  const httpServer = createServer(app);

  return httpServer;
}
