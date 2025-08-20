import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Search, Package, Truck, MapPin, Clock, CheckCircle2, AlertCircle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

interface TrackingData {
  order: {
    id: string;
    orderNumber: string;
    status: string;
    customerName: string;
    deliveryAddress: string;
    trackingNumber: string;
    deliveryType: string;
    estimatedDelivery: string;
    actualDelivery?: string;
    totalAmount: string;
  };
  tracking: Array<{
    id: string;
    status: string;
    location?: string;
    notes?: string;
    timestamp: string;
  }>;
}

const statusConfig = {
  pending: { label: "En attente", icon: Clock, color: "gray" },
  confirmed: { label: "Confirmée", icon: CheckCircle2, color: "blue" },
  preparing: { label: "En préparation", icon: Package, color: "orange" },
  shipped: { label: "Expédiée", icon: Truck, color: "purple" },
  in_transit: { label: "En transit", icon: Truck, color: "blue" },
  out_for_delivery: { label: "En cours de livraison", icon: MapPin, color: "orange" },
  delivered: { label: "Livrée", icon: CheckCircle2, color: "green" },
  cancelled: { label: "Annulée", icon: AlertCircle, color: "red" }
};

export function OrderTracking() {
  const [trackingNumber, setTrackingNumber] = useState("");
  const [searchTriggered, setSearchTriggered] = useState(false);

  const { data: trackingData, isLoading, error } = useQuery<TrackingData>({
    queryKey: ["/api/delivery/track", trackingNumber],
    enabled: searchTriggered && !!trackingNumber,
    queryFn: async () => {
      const response = await fetch(`/api/delivery/track/${trackingNumber}`);
      if (!response.ok) {
        throw new Error("Numéro de suivi introuvable");
      }
      return response.json();
    }
  });

  const handleSearch = () => {
    if (trackingNumber.trim()) {
      setSearchTriggered(true);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Formulaire de recherche */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5 text-blue-600" />
            Suivre votre commande
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            <Input
              placeholder="Entrez votre numéro de suivi (ex: SMG123456ABC)"
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
              onKeyPress={handleKeyPress}
              className="flex-1"
            />
            <Button 
              onClick={handleSearch}
              disabled={!trackingNumber.trim() || isLoading}
            >
              {isLoading ? "Recherche..." : "Suivre"}
            </Button>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            Vous pouvez trouver votre numéro de suivi dans l'email de confirmation de commande.
          </p>
        </CardContent>
      </Card>

      {/* Résultats du suivi */}
      {error && (
        <Card className="border-red-200 bg-red-50 dark:bg-red-950">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-red-600">
              <AlertCircle className="h-5 w-5" />
              <span>Numéro de suivi introuvable. Vérifiez le numéro et réessayez.</span>
            </div>
          </CardContent>
        </Card>
      )}

      {trackingData && (
        <div className="space-y-6">
          {/* Informations de la commande */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Commande #{trackingData.order.orderNumber}</span>
                <Badge 
                  variant="outline" 
                  className={`${
                    statusConfig[trackingData.order.status as keyof typeof statusConfig]?.color === "green" 
                      ? "border-green-500 text-green-600" 
                      : statusConfig[trackingData.order.status as keyof typeof statusConfig]?.color === "blue"
                      ? "border-blue-500 text-blue-600"
                      : statusConfig[trackingData.order.status as keyof typeof statusConfig]?.color === "orange"
                      ? "border-orange-500 text-orange-600"
                      : "border-gray-500 text-gray-600"
                  }`}
                >
                  {statusConfig[trackingData.order.status as keyof typeof statusConfig]?.label || trackingData.order.status}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-2">Informations client</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{trackingData.order.customerName}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{trackingData.order.deliveryAddress}</p>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Détails de livraison</h4>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Type:</span>
                      <span className="capitalize">{trackingData.order.deliveryType}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Montant:</span>
                      <span>{parseFloat(trackingData.order.totalAmount).toLocaleString()} F CFA</span>
                    </div>
                    {trackingData.order.estimatedDelivery && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Livraison estimée:</span>
                        <span>
                          {format(new Date(trackingData.order.estimatedDelivery), "dd/MM/yyyy à HH:mm", { locale: fr })}
                        </span>
                      </div>
                    )}
                    {trackingData.order.actualDelivery && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Livrée le:</span>
                        <span className="text-green-600 font-medium">
                          {format(new Date(trackingData.order.actualDelivery), "dd/MM/yyyy à HH:mm", { locale: fr })}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Historique de suivi */}
          <Card>
            <CardHeader>
              <CardTitle>Historique de livraison</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {trackingData.tracking.map((event, index) => {
                  const config = statusConfig[event.status as keyof typeof statusConfig];
                  const Icon = config?.icon || Package;
                  const isLatest = index === 0;
                  
                  return (
                    <div key={event.id} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div 
                          className={`p-2 rounded-full ${
                            isLatest 
                              ? "bg-blue-100 dark:bg-blue-900" 
                              : "bg-gray-100 dark:bg-gray-800"
                          }`}
                        >
                          <Icon 
                            className={`h-4 w-4 ${
                              isLatest 
                                ? "text-blue-600" 
                                : "text-gray-500"
                            }`} 
                          />
                        </div>
                        {index < trackingData.tracking.length - 1 && (
                          <div className="w-px h-8 bg-gray-200 dark:bg-gray-700 mt-2" />
                        )}
                      </div>
                      
                      <div className="flex-1 pb-4">
                        <div className="flex justify-between items-start mb-1">
                          <h4 className={`font-medium ${isLatest ? "text-blue-600" : ""}`}>
                            {config?.label || event.status}
                          </h4>
                          <span className="text-sm text-gray-500">
                            {format(new Date(event.timestamp), "dd/MM à HH:mm", { locale: fr })}
                          </span>
                        </div>
                        
                        {event.location && (
                          <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {event.location}
                          </p>
                        )}
                        
                        {event.notes && (
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                            {event.notes}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}