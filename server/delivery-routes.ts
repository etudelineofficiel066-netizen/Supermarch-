import type { Express } from "express";
import { z } from "zod";
import { DeliveryService } from "./delivery";
import { db } from "./db";
import { orders, deliveryZones, carriers } from "@shared/schema";
import { eq } from "drizzle-orm";

const calculateDeliverySchema = z.object({
  zone: z.string(),
  deliveryType: z.enum(["standard", "express"]).default("standard"),
  orderAmount: z.number().default(0)
});

const updateTrackingSchema = z.object({
  orderId: z.string(),
  status: z.string(),
  location: z.string().optional(),
  notes: z.string().optional()
});

export function registerDeliveryRoutes(app: Express) {
  // Obtenir toutes les zones de livraison
  app.get("/api/delivery/zones", async (req, res) => {
    try {
      const zones = await DeliveryService.getActiveDeliveryZones();
      res.json(zones);
    } catch (error) {
      console.error("Error fetching delivery zones:", error);
      res.status(500).json({ message: "Erreur lors de la récupération des zones" });
    }
  });

  // Calculer les frais de livraison
  app.post("/api/delivery/calculate", async (req, res) => {
    try {
      const { zone, deliveryType, orderAmount } = calculateDeliverySchema.parse(req.body);
      
      const cost = await DeliveryService.calculateDeliveryCost(zone, deliveryType, orderAmount);
      const duration = await DeliveryService.getEstimatedDelivery(zone, deliveryType);
      
      res.json({
        cost,
        duration,
        isFree: cost === 0
      });
    } catch (error) {
      console.error("Error calculating delivery cost:", error);
      res.status(500).json({ message: "Erreur lors du calcul des frais de livraison" });
    }
  });

  // Obtenir les transporteurs disponibles
  app.get("/api/delivery/carriers", async (req, res) => {
    try {
      const carriers = await DeliveryService.getActiveCarriers();
      res.json(carriers);
    } catch (error) {
      console.error("Error fetching carriers:", error);
      res.status(500).json({ message: "Erreur lors de la récupération des transporteurs" });
    }
  });

  // Suivre une commande
  app.get("/api/delivery/track/:trackingNumber", async (req, res) => {
    try {
      const { trackingNumber } = req.params;
      
      // Trouver la commande par numéro de suivi
      const order = await db.select()
        .from(orders)
        .where(eq(orders.trackingNumber, trackingNumber))
        .limit(1);

      if (order.length === 0) {
        return res.status(404).json({ message: "Numéro de suivi introuvable" });
      }

      // Obtenir l'historique de suivi
      const tracking = await DeliveryService.getTrackingHistory(order[0].id);
      
      res.json({
        order: order[0],
        tracking
      });
    } catch (error) {
      console.error("Error tracking order:", error);
      res.status(500).json({ message: "Erreur lors du suivi de la commande" });
    }
  });

  // Mettre à jour le statut de livraison (pour les administrateurs/transporteurs)
  app.post("/api/delivery/update-status", async (req, res) => {
    try {
      const { orderId, status, location, notes } = updateTrackingSchema.parse(req.body);
      
      await DeliveryService.updateDeliveryStatus(orderId, status, location, notes);
      
      res.json({ message: "Statut de livraison mis à jour avec succès" });
    } catch (error) {
      console.error("Error updating delivery status:", error);
      res.status(500).json({ message: "Erreur lors de la mise à jour du statut" });
    }
  });

  // Assigner un transporteur à une commande
  app.post("/api/delivery/assign-carrier/:orderId", async (req, res) => {
    try {
      const { orderId } = req.params;
      const { carrierId } = req.body;

      // Mettre à jour la commande avec le transporteur
      await db.update(orders)
        .set({ 
          carrierId,
          trackingNumber: DeliveryService.generateTrackingNumber()
        })
        .where(eq(orders.id, orderId));

      // Ajouter une entrée de suivi
      await DeliveryService.addTrackingEntry(orderId, "confirmed", "Centre de tri", "Commande assignée au transporteur");

      res.json({ message: "Transporteur assigné avec succès" });
    } catch (error) {
      console.error("Error assigning carrier:", error);
      res.status(500).json({ message: "Erreur lors de l'assignation du transporteur" });
    }
  });

  // Obtenir le statut de livraison d'une commande
  app.get("/api/delivery/status/:orderId", async (req, res) => {
    try {
      const { orderId } = req.params;
      
      const order = await db.select()
        .from(orders)
        .where(eq(orders.id, orderId))
        .limit(1);

      if (order.length === 0) {
        return res.status(404).json({ message: "Commande introuvable" });
      }

      const tracking = await DeliveryService.getTrackingHistory(orderId);
      
      res.json({
        currentStatus: order[0].status,
        trackingNumber: order[0].trackingNumber,
        estimatedDelivery: order[0].estimatedDelivery,
        actualDelivery: order[0].actualDelivery,
        deliveryType: order[0].deliveryType,
        deliveryCost: order[0].deliveryCost,
        tracking
      });
    } catch (error) {
      console.error("Error fetching delivery status:", error);
      res.status(500).json({ message: "Erreur lors de la récupération du statut" });
    }
  });

  // Auto-assigner un transporteur selon la zone (pour automatisation)
  app.post("/api/delivery/auto-assign/:orderId", async (req, res) => {
    try {
      const { orderId } = req.params;
      
      const order = await db.select()
        .from(orders)
        .where(eq(orders.id, orderId))
        .limit(1);

      if (order.length === 0) {
        return res.status(404).json({ message: "Commande introuvable" });
      }

      const deliveryType = order[0].deliveryType === "pickup" ? "standard" : (order[0].deliveryType || "standard");
      
      const carrier = await DeliveryService.assignCarrier(
        order[0].deliveryZone || "dakar_centre", 
        deliveryType as "standard" | "express"
      );

      if (!carrier) {
        return res.status(404).json({ message: "Aucun transporteur disponible" });
      }

      // Assigner le transporteur
      const trackingNumber = DeliveryService.generateTrackingNumber();
      
      await db.update(orders)
        .set({ 
          carrierId: carrier.id,
          trackingNumber,
          status: "confirmed"
        })
        .where(eq(orders.id, orderId));

      // Ajouter une entrée de suivi
      await DeliveryService.addTrackingEntry(
        orderId, 
        "confirmed", 
        "Centre de tri", 
        `Assigné automatiquement à ${carrier.name}`
      );

      res.json({ 
        message: "Transporteur assigné automatiquement",
        carrier,
        trackingNumber
      });
    } catch (error) {
      console.error("Error auto-assigning carrier:", error);
      res.status(500).json({ message: "Erreur lors de l'assignation automatique" });
    }
  });
}