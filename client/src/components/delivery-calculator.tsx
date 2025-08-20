import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Truck, Clock, MapPin, Star } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

interface DeliveryZone {
  id: string;
  name: string;
  zone: string;
  standardCost: string;
  expressCost: string;
  standardDuration: string;
  expressDuration: string;
}

interface DeliveryCalculatorProps {
  cartTotal: number;
  onDeliveryChange: (delivery: {
    zone: string;
    type: "standard" | "express";
    cost: number;
    duration: string;
  } | null) => void;
}

export function DeliveryCalculator({ cartTotal, onDeliveryChange }: DeliveryCalculatorProps) {
  const [selectedZone, setSelectedZone] = useState<string>("");
  const [selectedType, setSelectedType] = useState<"standard" | "express">("standard");

  // Récupérer les zones de livraison
  const { data: zones = [], isLoading: zonesLoading } = useQuery<DeliveryZone[]>({
    queryKey: ["/api/delivery/zones"],
    enabled: true,
  });

  // Calculer les frais de livraison
  const { data: deliveryData, isLoading: calculationLoading } = useQuery({
    queryKey: ["/api/delivery/calculate", selectedZone, selectedType, cartTotal],
    enabled: !!selectedZone,
    queryFn: async () => {
      const response = await fetch("/api/delivery/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          zone: selectedZone,
          deliveryType: selectedType,
          orderAmount: cartTotal
        })
      });
      return response.json();
    }
  });

  useEffect(() => {
    if (deliveryData && selectedZone) {
      onDeliveryChange({
        zone: selectedZone,
        type: selectedType,
        cost: deliveryData.cost,
        duration: deliveryData.duration
      });
    } else {
      onDeliveryChange(null);
    }
  }, [deliveryData, selectedZone, selectedType, onDeliveryChange]);

  const selectedZoneData = zones.find(z => z.zone === selectedZone);
  const isEligibleForFreeDelivery = cartTotal >= 50000;

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Truck className="h-5 w-5 text-blue-600" />
          Options de Livraison
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Sélection de la zone */}
        <div className="space-y-2">
          <label className="text-sm font-medium flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            Zone de livraison
          </label>
          <Select value={selectedZone} onValueChange={setSelectedZone}>
            <SelectTrigger>
              <SelectValue placeholder="Sélectionnez votre zone" />
            </SelectTrigger>
            <SelectContent>
              {zones.map((zone) => (
                <SelectItem key={zone.id} value={zone.zone}>
                  {zone.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Sélection du type de livraison */}
        {selectedZoneData && (
          <div className="space-y-3">
            <label className="text-sm font-medium flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Type de livraison
            </label>
            
            <div className="grid grid-cols-1 gap-3">
              {/* Option Standard */}
              <div 
                className={`p-4 border rounded-lg cursor-pointer transition-all ${
                  selectedType === "standard" 
                    ? "border-blue-500 bg-blue-50 dark:bg-blue-950" 
                    : "border-gray-200 hover:border-gray-300"
                }`}
                onClick={() => setSelectedType("standard")}
              >
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <div className="font-medium">Livraison Standard</div>
                      <Badge variant="secondary">Populaire</Badge>
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      {selectedZoneData.standardDuration}
                    </div>
                  </div>
                  <div className="text-right">
                    {isEligibleForFreeDelivery ? (
                      <div className="text-green-600 font-medium">GRATUIT</div>
                    ) : (
                      <div className="font-medium">{parseInt(selectedZoneData.standardCost).toLocaleString()} F CFA</div>
                    )}
                  </div>
                </div>
              </div>

              {/* Option Express */}
              <div 
                className={`p-4 border rounded-lg cursor-pointer transition-all ${
                  selectedType === "express" 
                    ? "border-blue-500 bg-blue-50 dark:bg-blue-950" 
                    : "border-gray-200 hover:border-gray-300"
                }`}
                onClick={() => setSelectedType("express")}
              >
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <div className="font-medium">Livraison Express</div>
                      <Badge variant="outline" className="border-orange-500 text-orange-600">
                        Rapide
                      </Badge>
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      {selectedZoneData.expressDuration}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{parseInt(selectedZoneData.expressCost).toLocaleString()} F CFA</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Résumé des frais */}
        {deliveryData && selectedZone && (
          <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm">Frais de livraison:</span>
              <span className="font-medium">
                {deliveryData.isFree ? (
                  <span className="text-green-600">GRATUIT</span>
                ) : (
                  `${deliveryData.cost.toLocaleString()} F CFA`
                )}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Délai estimé:</span>
              <span className="font-medium">{deliveryData.duration}</span>
            </div>
            {isEligibleForFreeDelivery && !deliveryData.isFree && (
              <div className="text-sm text-green-600 flex items-center gap-1">
                <Star className="h-4 w-4" />
                Livraison gratuite pour cette commande !
              </div>
            )}
          </div>
        )}

        {/* Message livraison gratuite */}
        {!isEligibleForFreeDelivery && (
          <div className="text-sm text-gray-600 dark:text-gray-400 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
            💡 Livraison gratuite à partir de 50 000 F CFA
            (encore {(50000 - cartTotal).toLocaleString()} F CFA)
          </div>
        )}

        {zonesLoading && (
          <div className="text-center py-4 text-gray-500">
            Chargement des zones de livraison...
          </div>
        )}
      </CardContent>
    </Card>
  );
}