import { OrderTracking } from "@/components/order-tracking";

export function TrackingPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Suivi de Commande
          </h1>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Suivez l'état de votre commande en temps réel avec notre système de suivi avancé.
            Entrez votre numéro de suivi pour voir tous les détails de livraison.
          </p>
        </div>

        <OrderTracking />
      </div>
    </div>
  );
}