import { db } from "./db";
import { deliveryZones, carriers, deliveryTracking, orders } from "@shared/schema";
import { eq, and, desc } from "drizzle-orm";

// Service de livraison avec calculs intelligents
export class DeliveryService {
  // Initialiser les zones de livraison par défaut
  static async initializeDeliveryZones() {
    const existingZones = await db.select().from(deliveryZones).limit(1);
    
    if (existingZones.length === 0) {
      const defaultZones = [
        {
          name: "Dakar Centre",
          zone: "dakar_centre" as const,
          standardCost: "2500",
          expressCost: "5000",
          standardDuration: "24-48h",
          expressDuration: "4-8h"
        },
        {
          name: "Dakar Banlieue",
          zone: "dakar_banlieue" as const,
          standardCost: "3500",
          expressCost: "6500",
          standardDuration: "1-2 jours",
          expressDuration: "8-24h"
        },
        {
          name: "Thiès",
          zone: "thies" as const,
          standardCost: "5000",
          expressCost: "8500",
          standardDuration: "2-3 jours",
          expressDuration: "24-48h"
        },
        {
          name: "Saint-Louis",
          zone: "saint_louis" as const,
          standardCost: "7500",
          expressCost: "12000",
          standardDuration: "3-4 jours",
          expressDuration: "2-3 jours"
        },
        {
          name: "Kaolack",
          zone: "kaolack" as const,
          standardCost: "6000",
          expressCost: "10000",
          standardDuration: "2-4 jours",
          expressDuration: "24-48h"
        },
        {
          name: "Ziguinchor",
          zone: "ziguinchor" as const,
          standardCost: "10000",
          expressCost: "15000",
          standardDuration: "4-6 jours",
          expressDuration: "3-4 jours"
        },
        {
          name: "Autres Régions",
          zone: "autres_regions" as const,
          standardCost: "8000",
          expressCost: "13500",
          standardDuration: "3-7 jours",
          expressDuration: "2-4 jours"
        }
      ];

      await db.insert(deliveryZones).values(defaultZones);
      console.log("🚚 Zones de livraison initialisées");
    }
  }

  // Initialiser des transporteurs par défaut
  static async initializeCarriers() {
    const existingCarriers = await db.select().from(carriers).limit(1);
    
    if (existingCarriers.length === 0) {
      const defaultCarriers = [
        {
          name: "Express Dakar",
          phone: "+221 77 123 4567",
          email: "contact@expressdarkar.sn",
          vehicleType: "moto",
          rating: "4.8"
        },
        {
          name: "Livraison Rapide SN",
          phone: "+221 78 234 5678",
          email: "info@livraisonrapide.sn",
          vehicleType: "voiture",
          rating: "4.6"
        },
        {
          name: "Transport Sénégal",
          phone: "+221 70 345 6789",
          email: "service@transportsenegal.com",
          vehicleType: "camion",
          rating: "4.5"
        }
      ];

      await db.insert(carriers).values(defaultCarriers);
      console.log("🚛 Transporteurs initialisés");
    }
  }

  // Calculer les frais de livraison selon la zone et le type
  static async calculateDeliveryCost(zone: string, deliveryType: "standard" | "express" = "standard", orderAmount: number = 0) {
    const zoneData = await db.select()
      .from(deliveryZones)
      .where(and(
        eq(deliveryZones.zone, zone as any),
        eq(deliveryZones.isActive, true)
      ))
      .limit(1);

    if (zoneData.length === 0) {
      // Zone par défaut si non trouvée
      return deliveryType === "express" ? 8000 : 5000;
    }

    const cost = deliveryType === "express" 
      ? parseFloat(zoneData[0].expressCost)
      : parseFloat(zoneData[0].standardCost);

    // Livraison gratuite pour commandes > 50000 F CFA
    if (orderAmount >= 50000) return 0;

    return cost;
  }

  // Estimer le délai de livraison
  static async getEstimatedDelivery(zone: string, deliveryType: "standard" | "express" = "standard") {
    const zoneData = await db.select()
      .from(deliveryZones)
      .where(and(
        eq(deliveryZones.zone, zone as any),
        eq(deliveryZones.isActive, true)
      ))
      .limit(1);

    if (zoneData.length === 0) {
      return deliveryType === "express" ? "2-3 jours" : "3-5 jours";
    }

    return deliveryType === "express" 
      ? zoneData[0].expressDuration
      : zoneData[0].standardDuration;
  }

  // Assigner automatiquement un transporteur
  static async assignCarrier(zone: string, deliveryType: "standard" | "express") {
    // Logique d'assignation basée sur la zone et le type de véhicule
    const appropriateVehicle = zone.includes("dakar") ? "moto" : 
                              deliveryType === "express" ? "voiture" : "camion";

    const availableCarriers = await db.select()
      .from(carriers)
      .where(and(
        eq(carriers.isActive, true),
        eq(carriers.vehicleType, appropriateVehicle)
      ))
      .orderBy(desc(carriers.rating))
      .limit(1);

    return availableCarriers.length > 0 ? availableCarriers[0] : null;
  }

  // Générer un numéro de suivi
  static generateTrackingNumber() {
    const prefix = "SMG"; // SuperMarché Global
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.random().toString(36).substring(2, 5).toUpperCase();
    return `${prefix}${timestamp}${random}`;
  }

  // Ajouter une entrée de suivi
  static async addTrackingEntry(orderId: string, status: string, location?: string, notes?: string) {
    await db.insert(deliveryTracking).values({
      orderId,
      status: status as any,
      location,
      notes,
    });
  }

  // Obtenir l'historique de suivi d'une commande
  static async getTrackingHistory(orderId: string) {
    return await db.select()
      .from(deliveryTracking)
      .where(eq(deliveryTracking.orderId, orderId))
      .orderBy(desc(deliveryTracking.timestamp));
  }

  // Mettre à jour le statut de livraison
  static async updateDeliveryStatus(orderId: string, newStatus: string, location?: string, notes?: string) {
    // Mettre à jour le statut de la commande
    await db.update(orders)
      .set({ 
        status: newStatus as any,
        ...(newStatus === "delivered" && { actualDelivery: new Date() })
      })
      .where(eq(orders.id, orderId));

    // Ajouter une entrée de suivi
    await this.addTrackingEntry(orderId, newStatus, location, notes);
  }

  // Obtenir toutes les zones de livraison actives
  static async getActiveDeliveryZones() {
    return await db.select()
      .from(deliveryZones)
      .where(eq(deliveryZones.isActive, true))
      .orderBy(deliveryZones.standardCost);
  }

  // Obtenir les transporteurs actifs
  static async getActiveCarriers() {
    return await db.select()
      .from(carriers)
      .where(eq(carriers.isActive, true))
      .orderBy(desc(carriers.rating));
  }
}