import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Truck, MapPin, Clock, Package, CheckCircle2, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  status: string;
  trackingNumber?: string;
  deliveryZone?: string;
  deliveryType?: string;
  carrierId?: string;
  estimatedDelivery?: string;
  createdAt: string;
}

interface Carrier {
  id: string;
  name: string;
  vehicleType: string;
  rating: string;
  isActive: boolean;
}

const statusConfig = {
  pending: { label: "En attente", color: "gray" },
  confirmed: { label: "Confirmée", color: "blue" },
  preparing: { label: "En préparation", color: "orange" },
  shipped: { label: "Expédiée", color: "purple" },
  in_transit: { label: "En transit", color: "blue" },
  out_for_delivery: { label: "En cours de livraison", color: "orange" },
  delivered: { label: "Livrée", color: "green" },
  cancelled: { label: "Annulée", color: "red" }
};

export function AdminDeliveryManagement() {
  const [selectedOrder, setSelectedOrder] = useState<string>("");
  const [updateData, setUpdateData] = useState({
    status: "",
    location: "",
    notes: ""
  });
  const { toast } = useToast();

  // Récupérer les commandes en cours
  const { data: orders = [], isLoading: ordersLoading } = useQuery<Order[]>({
    queryKey: ["/api/admin/orders/delivery"],
    queryFn: async () => {
      const response = await fetch("/api/admin/orders");
      return response.json();
    }
  });

  // Récupérer les transporteurs
  const { data: carriers = [] } = useQuery<Carrier[]>({
    queryKey: ["/api/delivery/carriers"]
  });

  // Mutation pour mettre à jour le statut
  const updateStatusMutation = useMutation({
    mutationFn: async (data: { orderId: string; status: string; location?: string; notes?: string }) => {
      const response = await fetch("/api/delivery/update-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error("Erreur lors de la mise à jour");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/orders/delivery"] });
      toast({ title: "Statut mis à jour avec succès" });
      setUpdateData({ status: "", location: "", notes: "" });
    },
    onError: (error: any) => {
      toast({ title: "Erreur", description: error.message, variant: "destructive" });
    }
  });

  // Mutation pour assigner un transporteur
  const assignCarrierMutation = useMutation({
    mutationFn: async ({ orderId, carrierId }: { orderId: string; carrierId: string }) => {
      const response = await fetch(`/api/delivery/assign-carrier/${orderId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ carrierId })
      });
      if (!response.ok) throw new Error("Erreur lors de l'assignation");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/orders/delivery"] });
      toast({ title: "Transporteur assigné avec succès" });
    },
    onError: (error: any) => {
      toast({ title: "Erreur", description: error.message, variant: "destructive" });
    }
  });

  const handleUpdateStatus = () => {
    if (!selectedOrder || !updateData.status) return;
    
    updateStatusMutation.mutate({
      orderId: selectedOrder,
      status: updateData.status,
      location: updateData.location || undefined,
      notes: updateData.notes || undefined
    });
  };

  const handleAssignCarrier = (orderId: string, carrierId: string) => {
    assignCarrierMutation.mutate({ orderId, carrierId });
  };

  const pendingOrders = orders.filter(order => ["pending", "confirmed", "preparing"].includes(order.status));
  const activeDeliveries = orders.filter(order => ["shipped", "in_transit", "out_for_delivery"].includes(order.status));

  if (ordersLoading) {
    return <div className="text-center py-8">Chargement des commandes...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Truck className="h-6 w-6 text-blue-600" />
        <h2 className="text-2xl font-bold">Gestion des Livraisons</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Commandes en attente d'assignation */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Commandes en attente ({pendingOrders.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {pendingOrders.map((order) => (
              <div key={order.id} className="border rounded-lg p-4 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-medium">#{order.orderNumber}</h4>
                    <p className="text-sm text-gray-600">{order.customerName}</p>
                    <p className="text-xs text-gray-500">
                      {format(new Date(order.createdAt), "dd/MM/yyyy à HH:mm", { locale: fr })}
                    </p>
                  </div>
                  <Badge variant="outline">
                    {statusConfig[order.status as keyof typeof statusConfig]?.label}
                  </Badge>
                </div>

                {!order.carrierId && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Assigner un transporteur:</label>
                    <Select onValueChange={(carrierId) => handleAssignCarrier(order.id, carrierId)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner un transporteur" />
                      </SelectTrigger>
                      <SelectContent>
                        {carriers.filter(c => c.isActive).map((carrier) => (
                          <SelectItem key={carrier.id} value={carrier.id}>
                            {carrier.name} - {carrier.vehicleType} (⭐ {carrier.rating})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {order.trackingNumber && (
                  <div className="text-sm text-green-600 flex items-center gap-1">
                    <CheckCircle2 className="h-4 w-4" />
                    Numéro de suivi: {order.trackingNumber}
                  </div>
                )}
              </div>
            ))}

            {pendingOrders.length === 0 && (
              <p className="text-center text-gray-500 py-4">Aucune commande en attente</p>
            )}
          </CardContent>
        </Card>

        {/* Livraisons actives */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Truck className="h-5 w-5" />
              Livraisons actives ({activeDeliveries.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {activeDeliveries.map((order) => (
              <div key={order.id} className="border rounded-lg p-4 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-medium">#{order.orderNumber}</h4>
                    <p className="text-sm text-gray-600">{order.customerName}</p>
                    <p className="text-xs text-gray-500">{order.trackingNumber}</p>
                  </div>
                  <Badge 
                    variant="outline"
                    className={
                      order.status === "delivered" ? "border-green-500 text-green-600" :
                      order.status === "out_for_delivery" ? "border-orange-500 text-orange-600" :
                      "border-blue-500 text-blue-600"
                    }
                  >
                    {statusConfig[order.status as keyof typeof statusConfig]?.label}
                  </Badge>
                </div>

                {order.estimatedDelivery && (
                  <div className="text-sm text-gray-600 flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    Livraison prévue: {format(new Date(order.estimatedDelivery), "dd/MM à HH:mm", { locale: fr })}
                  </div>
                )}

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedOrder(order.id)}
                  className="w-full"
                >
                  Mettre à jour le statut
                </Button>
              </div>
            ))}

            {activeDeliveries.length === 0 && (
              <p className="text-center text-gray-500 py-4">Aucune livraison active</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Modal de mise à jour de statut */}
      {selectedOrder && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Mettre à jour le statut de livraison</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Nouveau statut:</label>
              <Select value={updateData.status} onValueChange={(value) => setUpdateData(prev => ({ ...prev, status: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="confirmed">Confirmée</SelectItem>
                  <SelectItem value="preparing">En préparation</SelectItem>
                  <SelectItem value="shipped">Expédiée</SelectItem>
                  <SelectItem value="in_transit">En transit</SelectItem>
                  <SelectItem value="out_for_delivery">En cours de livraison</SelectItem>
                  <SelectItem value="delivered">Livrée</SelectItem>
                  <SelectItem value="cancelled">Annulée</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Localisation (optionnel):</label>
              <Input
                placeholder="Ex: Centre de tri Dakar"
                value={updateData.location}
                onChange={(e) => setUpdateData(prev => ({ ...prev, location: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Notes (optionnel):</label>
              <Textarea
                placeholder="Ex: Colis en attente de collecte par le client"
                value={updateData.notes}
                onChange={(e) => setUpdateData(prev => ({ ...prev, notes: e.target.value }))}
              />
            </div>

            <div className="flex gap-2">
              <Button 
                onClick={handleUpdateStatus}
                disabled={!updateData.status || updateStatusMutation.isPending}
              >
                {updateStatusMutation.isPending ? "Mise à jour..." : "Mettre à jour"}
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  setSelectedOrder("");
                  setUpdateData({ status: "", location: "", notes: "" });
                }}
              >
                Annuler
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}