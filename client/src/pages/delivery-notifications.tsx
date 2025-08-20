import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, Phone, Mail, User, CheckCircle, MapPin } from "lucide-react";
import { useState } from "react";

interface CustomerData {
  name: string;
  email: string;
  phone?: string;
  address: string;
}

interface Notification {
  id: string;
  orderId: string;
  type: string;
  title: string;
  message: string;
  customerData: CustomerData;
  isRead: boolean;
  createdAt: string;
}

export default function DeliveryNotifications() {
  const { user } = useAuth();
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);

  // Récupérer les notifications
  const { data: notifications = [], refetch } = useQuery<Notification[]>({
    queryKey: ["/api/deliverer/notifications"],
    enabled: user?.role === "delivery",
    refetchInterval: 30000, // Actualiser toutes les 30 secondes
  });

  // Récupérer le nombre de notifications non lues
  const { data: unreadCount = { count: 0 } } = useQuery<{ count: number }>({
    queryKey: ["/api/deliverer/notifications/unread-count"],
    enabled: user?.role === "delivery",
    refetchInterval: 10000, // Actualiser toutes les 10 secondes
  });

  if (!user || user.role !== "delivery") {
    return <div className="p-4">Accès refusé - Livreur uniquement</div>;
  }

  const markAsRead = async (notificationId: string) => {
    try {
      const response = await fetch(`/api/deliverer/notifications/${notificationId}/read`, {
        method: "PATCH",
        credentials: "include",
      });
      if (response.ok) {
        refetch();
      }
    } catch (error) {
      console.error("Erreur lors du marquage:", error);
    }
  };

  const markAllAsRead = async () => {
    try {
      const response = await fetch("/api/deliverer/notifications/mark-all-read", {
        method: "PATCH",
        credentials: "include",
      });
      if (response.ok) {
        refetch();
      }
    } catch (error) {
      console.error("Erreur lors du marquage global:", error);
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Notifications de Livraison
        </h1>
        <p className="text-gray-600 dark:text-gray-300 mt-2">
          Nouvelles commandes à livrer pour {user.firstName} {user.lastName}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Nouvelles Notifications
            </CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{unreadCount.count}</div>
            <p className="text-xs text-muted-foreground">
              Non lues
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Notifications
            </CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{notifications.length}</div>
            <p className="text-xs text-muted-foreground">
              Toutes notifications
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Statut
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">Actif</div>
            <p className="text-xs text-muted-foreground">
              Prêt pour livraisons
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Notifications de Livraison</CardTitle>
                <CardDescription>
                  Nouvelles commandes à livrer
                </CardDescription>
              </div>
              {unreadCount.count > 0 && (
                <Button variant="outline" size="sm" onClick={markAllAsRead}>
                  Marquer tout comme lu
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {notifications.length === 0 ? (
                <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                  Aucune notification pour le moment.
                </p>
              ) : (
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`p-4 border rounded-lg cursor-pointer transition-all ${
                        !notification.isRead 
                          ? "border-blue-200 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-800" 
                          : "border-gray-200 dark:border-gray-700"
                      } ${selectedNotification?.id === notification.id ? "ring-2 ring-blue-500" : ""}`}
                      onClick={() => {
                        setSelectedNotification(notification);
                        if (!notification.isRead) {
                          markAsRead(notification.id);
                        }
                      }}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-medium text-sm">{notification.title}</h3>
                        <div className="flex items-center gap-2">
                          {!notification.isRead && (
                            <Badge variant="secondary" className="text-xs">Nouveau</Badge>
                          )}
                          <span className="text-xs text-gray-500">
                            {new Date(notification.createdAt).toLocaleDateString("fr-FR")}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                        {notification.message}
                      </p>
                      <div className="flex items-center text-xs text-gray-500">
                        <User className="h-3 w-3 mr-1" />
                        Client: {typeof notification.customerData === 'string' 
                          ? JSON.parse(notification.customerData).name 
                          : notification.customerData.name}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div>
          {selectedNotification && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Détails de la Commande</CardTitle>
                <CardDescription>
                  Informations client et livraison
                </CardDescription>
              </CardHeader>
              <CardContent>
                {(() => {
                  const customerData = typeof selectedNotification.customerData === 'string' 
                    ? JSON.parse(selectedNotification.customerData) 
                    : selectedNotification.customerData;
                  
                  return (
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium text-sm mb-2 flex items-center">
                          <User className="h-4 w-4 mr-2" />
                          Informations Client
                        </h4>
                        <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg space-y-2 text-sm">
                          <p><strong>Nom:</strong> {customerData.name}</p>
                          <p className="flex items-center">
                            <Mail className="h-3 w-3 mr-1" />
                            {customerData.email}
                          </p>
                          {customerData.phone && (
                            <p className="flex items-center">
                              <Phone className="h-3 w-3 mr-1" />
                              {customerData.phone}
                            </p>
                          )}
                        </div>
                      </div>

                      <div>
                        <h4 className="font-medium text-sm mb-2 flex items-center">
                          <MapPin className="h-4 w-4 mr-2" />
                          Adresse de Livraison
                        </h4>
                        <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg text-sm">
                          <p>{customerData.address}</p>
                        </div>
                      </div>

                      <div className="pt-4 space-y-2">
                        <Button className="w-full" variant="default">
                          <Phone className="h-4 w-4 mr-2" />
                          Contacter le Client
                        </Button>
                        <Button className="w-full" variant="outline">
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Marquer comme livré
                        </Button>
                      </div>
                    </div>
                  );
                })()}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}