import { Express, Request, Response, NextFunction } from "express";
import { db } from "./db";
import { users, merchantDeliverers, User } from "@shared/schema";
import { eq, and } from "drizzle-orm";
import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

interface AuthenticatedRequest extends Request {
  user?: User;
}

export function registerDeliveryMerchantRoutes(app: Express) {
  // Middleware d'authentification
  function requireAuth(req: any, res: any, next: any) {
    if (!req.isAuthenticated()) {
      return res.sendStatus(401);
    }
    next();
  }
  
  // Middleware pour vérifier que l'utilisateur est un marchand
  const requireMerchant = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user || req.user.role !== "merchant") {
      return res.status(403).json({ error: "Accès refusé" });
    }
    next();
  };

  // Créer un livreur pour un marchand
  app.post("/api/merchant/deliverers", requireAuth, requireMerchant, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { username, email, password, firstName, lastName, phoneNumber } = req.body;
      
      // Vérifier si l'utilisateur existe déjà
      const existingUser = await db.select().from(users).where(eq(users.email, email)).limit(1);
      if (existingUser.length > 0) {
        return res.status(400).json({ error: "Un utilisateur avec cet email existe déjà" });
      }

      // Créer le livreur avec le bon hashage
      const passwordHash = await hashPassword(password);

      const [deliverer] = await db.insert(users).values({
        username,
        email,
        password: passwordHash,
        role: "delivery",
        firstName,
        lastName,
        phoneNumber,
        status: "approved",
      }).returning();

      // Lier le livreur au marchand
      await db.insert(merchantDeliverers).values({
        merchantId: req.user!.id,
        delivererId: deliverer.id,
        isActive: true,
      });

      res.json({ message: "Livreur créé avec succès", deliverer });
    } catch (error) {
      console.error("Erreur lors de la création du livreur:", error);
      res.status(500).json({ error: "Erreur serveur" });
    }
  });

  // Récupérer les livreurs d'un marchand
  app.get("/api/merchant/deliverers", requireAuth, requireMerchant, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const deliverers = await db
        .select({
          id: users.id,
          username: users.username,
          email: users.email,
          firstName: users.firstName,
          lastName: users.lastName,
          phoneNumber: users.phoneNumber,
          isActive: merchantDeliverers.isActive,
          createdAt: users.createdAt,
        })
        .from(merchantDeliverers)
        .innerJoin(users, eq(merchantDeliverers.delivererId, users.id))
        .where(eq(merchantDeliverers.merchantId, req.user!.id));

      res.json(deliverers);
    } catch (error) {
      console.error("Erreur lors de la récupération des livreurs:", error);
      res.status(500).json({ error: "Erreur serveur" });
    }
  });

  // Activer/désactiver un livreur
  app.patch("/api/merchant/deliverers/:id", requireAuth, requireMerchant, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { isActive } = req.body;

      // Vérifier que le livreur appartient au marchand
      const [delivererLink] = await db
        .select()
        .from(merchantDeliverers)
        .where(and(
          eq(merchantDeliverers.delivererId, id),
          eq(merchantDeliverers.merchantId, req.user!.id)
        ));

      if (!delivererLink) {
        return res.status(404).json({ error: "Livreur non trouvé" });
      }

      await db
        .update(merchantDeliverers)
        .set({ isActive })
        .where(and(
          eq(merchantDeliverers.delivererId, id),
          eq(merchantDeliverers.merchantId, req.user!.id)
        ));

      res.json({ message: "Statut du livreur mis à jour" });
    } catch (error) {
      console.error("Erreur lors de la mise à jour du livreur:", error);
      res.status(500).json({ error: "Erreur serveur" });
    }
  });
}