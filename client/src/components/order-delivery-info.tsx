import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Truck, MapPin, Clock, Package } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

interface DeliveryInfo {
  type: string;
  cost: number;
  estimatedDays: number;
  zoneId?: string;
  zoneName?: string;
  carrierId?: string;
  carrierName?: string;
  trackingNumber?: string;
}

interface OrderDeliveryInfoProps {
  deliveryInfo: DeliveryInfo;
  orderNumber?: string;
  status?: string;
  estimatedDelivery?: Date;
}

const statusConfig = {
  pending: { label: "En attente", color: "gray", icon: Clock },
  confirmed: { label: "Confirmée", color: "blue", icon: Package },
  preparing: { label: "En préparation", color: "orange", icon: Package },
  shipped: { label: "Expédiée", color: "purple", icon: Truck },
  in_transit: { label: "En transit", color: "blue", icon: Truck },
  out_for_delivery: { label: "En cours de livraison", color: "orange", icon: Truck },
  delivered: { label: "Livrée", color: "green", icon: Package },
  cancelled: { label: "Annulée", color: "red", icon: Package }
};

export function OrderDeliveryInfo({ 
  deliveryInfo, 
  orderNumber, 
  status = "pending",
  estimatedDelivery 
}: OrderDeliveryInfoProps) {
  const statusInfo = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
  const StatusIcon = statusInfo.icon;

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price).replace('XOF', 'F CFA');
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Truck className="h-5 w-5 text-blue-600" />
          Informations de Livraison
          {orderNumber && (
            <Badge variant="outline" className="ml-auto">
              #{orderNumber}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Statut de la commande */}
        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-2">
            <StatusIcon className="h-5 w-5" />
            <span className="font-medium">Statut:</span>
          </div>
          <Badge 
            variant="outline"
            className={
              status === "delivered" ? "border-green-500 text-green-600" :
              status === "out_for_delivery" ? "border-orange-500 text-orange-600" :
              status === "shipped" || status === "in_transit" ? "border-blue-500 text-blue-600" :
              "border-gray-500 text-gray-600"
            }
          >
            {statusInfo.label}
          </Badge>
        </div>

        {/* Informations de livraison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium">Type de livraison:</span>
              <Badge variant="secondary">{deliveryInfo.type}</Badge>
            </div>

            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium">Zone:</span>
              <span className="text-sm">{deliveryInfo.zoneName || "Zone standard"}</span>
            </div>

            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-purple-600" />
              <span className="text-sm font-medium">Transporteur:</span>
              <span className="text-sm">{deliveryInfo.carrierName || "À assigner"}</span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Coût de livraison:</span>
              <span className="text-sm font-bold text-blue-600">
                {deliveryInfo.cost === 0 ? "GRATUIT" : formatPrice(deliveryInfo.cost)}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Délai estimé:</span>
              <span className="text-sm">{deliveryInfo.estimatedDays} jour{deliveryInfo.estimatedDays > 1 ? 's' : ''}</span>
            </div>

            {estimatedDelivery && (
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Livraison prévue:</span>
                <span className="text-sm font-medium text-orange-600">
                  {format(estimatedDelivery, "dd MMM yyyy", { locale: fr })}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Numéro de suivi */}
        {deliveryInfo.trackingNumber && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-800">Numéro de suivi:</span>
              </div>
              <Badge variant="outline" className="text-blue-600 border-blue-300">
                {deliveryInfo.trackingNumber}
              </Badge>
            </div>
            <p className="text-xs text-blue-600 mt-1">
              Utilisez ce numéro pour suivre votre commande en temps réel
            </p>
          </div>
        )}

        {/* Informations supplémentaires selon le statut */}
        {status === "delivered" && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium text-green-800">Commande livrée avec succès!</span>
            </div>
            <p className="text-xs text-green-600 mt-1">
              Merci pour votre confiance. N'hésitez pas à laisser un avis.
            </p>
          </div>
        )}

        {status === "out_for_delivery" && (
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-orange-600" />
              <span className="text-sm font-medium text-orange-800">En cours de livraison</span>
            </div>
            <p className="text-xs text-orange-600 mt-1">
              Votre commande est en route et arrivera bientôt!
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}