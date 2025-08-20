import { Express, Request, Response } from "express";
import { db } from "./db";
import { delivererNotifications, merchantDeliverers, orders, users } from "@shared/schema";
import { eq, and, desc } from "drizzle-orm";

// Interface pour les données client dans les notifications
interface CustomerData {
  name: string;
  email: string;
  phone?: string;
  address: string;
}

// Fonction pour créer une notification pour les livreurs d'un marchand
export async function createNotificationForMerchantDeliverers(
  orderId: string,
  merchantId: string,
  customerData: CustomerData,
  orderNumber: string,
  totalAmount: string
) {
  try {
    // Récupérer tous les livreurs actifs de ce marchand
    const merchantDeliverersList = await db
      .select({
        delivererId: merchantDeliverers.delivererId
      })
      .from(merchantDeliverers)
      .where(
        and(
          eq(merchantDeliverers.merchantId, merchantId),
          eq(merchantDeliverers.isActive, true)
        )
      );

    if (merchantDeliverersList.length === 0) {
      console.log(`Aucun livreur actif trouvé pour le marchand ${merchantId}`);
      return;
    }

    // Créer une notification pour chaque livreur
    const notificationPromises = merchantDeliverersList.map(async (delivererInfo) => {
      return db.insert(delivererNotifications).values({
        delivererId: delivererInfo.delivererId,
        orderId: orderId,
        type: "new_order",
        title: `Nouvelle commande: ${orderNumber}`,
        message: `Une nouvelle commande de ${totalAmount} F CFA doit être livrée à ${customerData.name}`,
        customerData: JSON.stringify(customerData),
        isRead: false,
      });
    });

    await Promise.all(notificationPromises);
    console.log(`${merchantDeliverersList.length} notifications créées pour la commande ${orderNumber}`);
  } catch (error) {
    console.error("Erreur lors de la création des notifications:", error);
  }
}

// Middleware d'authentification
function requireAuth(req: any, res: any, next: any) {
  if (!req.isAuthenticated()) {
    return res.sendStatus(401);
  }
  next();
}

// Middleware pour vérifier que l'utilisateur est un livreur
function requireDeliverer(req: any, res: any, next: any) {
  if (!req.user || req.user.role !== "delivery") {
    return res.status(403).json({ error: "Accès refusé - Livreur uniquement" });
  }
  next();
}

export function registerNotificationRoutes(app: Express) {
  // Récupérer toutes les notifications d'un livreur
  app.get("/api/deliverer/notifications", requireAuth, requireDeliverer, async (req: any, res: Response) => {
    try {
      const notifications = await db
        .select({
          id: delivererNotifications.id,
          orderId: delivererNotifications.orderId,
          type: delivererNotifications.type,
          title: delivererNotifications.title,
          message: delivererNotifications.message,
          customerData: delivererNotifications.customerData,
          isRead: delivererNotifications.isRead,
          createdAt: delivererNotifications.createdAt,
        })
        .from(delivererNotifications)
        .where(eq(delivererNotifications.delivererId, req.user.id))
        .orderBy(desc(delivererNotifications.createdAt));

      res.json(notifications);
    } catch (error: any) {
      console.error("Erreur lors de la récupération des notifications:", error);
      res.status(500).json({ error: "Erreur serveur" });
    }
  });

  // Marquer une notification comme lue
  app.patch("/api/deliverer/notifications/:id/read", requireAuth, requireDeliverer, async (req: any, res: Response) => {
    try {
      const { id } = req.params;

      // Vérifier que la notification appartient bien au livreur connecté
      const [notification] = await db
        .select()
        .from(delivererNotifications)
        .where(
          and(
            eq(delivererNotifications.id, id),
            eq(delivererNotifications.delivererId, req.user.id)
          )
        )
        .limit(1);

      if (!notification) {
        return res.status(404).json({ error: "Notification non trouvée" });
      }

      await db
        .update(delivererNotifications)
        .set({ isRead: true })
        .where(eq(delivererNotifications.id, id));

      res.json({ message: "Notification marquée comme lue" });
    } catch (error: any) {
      console.error("Erreur lors de la mise à jour de la notification:", error);
      res.status(500).json({ error: "Erreur serveur" });
    }
  });

  // Marquer toutes les notifications comme lues
  app.patch("/api/deliverer/notifications/mark-all-read", requireAuth, requireDeliverer, async (req: any, res: Response) => {
    try {
      await db
        .update(delivererNotifications)
        .set({ isRead: true })
        .where(eq(delivererNotifications.delivererId, req.user.id));

      res.json({ message: "Toutes les notifications marquées comme lues" });
    } catch (error: any) {
      console.error("Erreur lors de la mise à jour des notifications:", error);
      res.status(500).json({ error: "Erreur serveur" });
    }
  });

  // Récupérer le nombre de notifications non lues
  app.get("/api/deliverer/notifications/unread-count", requireAuth, requireDeliverer, async (req: any, res: Response) => {
    try {
      const result = await db
        .select({ count: delivererNotifications.id })
        .from(delivererNotifications)
        .where(
          and(
            eq(delivererNotifications.delivererId, req.user.id),
            eq(delivererNotifications.isRead, false)
          )
        );

      const count = result.length;
      res.json({ count });
    } catch (error: any) {
      console.error("Erreur lors du comptage des notifications:", error);
      res.status(500).json({ error: "Erreur serveur" });
    }
  });
}