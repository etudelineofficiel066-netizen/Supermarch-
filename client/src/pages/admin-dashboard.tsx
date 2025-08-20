import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { User } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Store, Euro, ShoppingCart, AlertTriangle, LogOut, Check, X } from "lucide-react";
import { useLocation } from "wouter";

export default function AdminDashboard() {
  const { user, logoutMutation } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();

  // Redirect if not admin
  if (!user || user.role !== "admin") {
    navigate("/auth");
    return null;
  }

  // Queries
  const { data: pendingMerchants = [] } = useQuery<User[]>({
    queryKey: ["/api/admin/merchants/pending"],
  });

  const { data: stats } = useQuery({
    queryKey: ["/api/admin/stats"],
  });

  // Mutations
  const updateMerchantStatusMutation = useMutation({
    mutationFn: async ({ merchantId, status }: { merchantId: string; status: string }) => {
      await apiRequest("PUT", `/api/admin/merchants/${merchantId}/status`, { status });
    },
    onSuccess: (_, { status }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/merchants/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({ 
        title: status === "approved" ? "Marchand approuvé" : "Marchand rejeté",
        description: "Le statut du marchand a été mis à jour avec succès."
      });
    },
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div>
              <h1 className="text-2xl font-bold text-primary">SUPERMARCHE</h1>
              <span className="text-sm text-gray-500">Administration</span>
            </div>
            <Button onClick={() => logoutMutation.mutate()} variant="ghost">
              <LogOut className="w-4 h-4 mr-2" />
              Déconnexion
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Administration SUPERMARCHE</h2>
          <p className="text-gray-600">Supervision globale de la plateforme</p>
        </div>

        {/* Admin Stats */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="bg-indigo-100 rounded-lg p-3">
                    <Store className="text-indigo-600 w-6 h-6" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Marchands Actifs</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.totalMerchants || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="bg-green-100 rounded-lg p-3">
                    <Euro className="text-green-600 w-6 h-6" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Commissions ce Mois</p>
                    <p className="text-2xl font-bold text-gray-900">€{(stats.monthlyCommissions || 0).toFixed(2)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="bg-blue-100 rounded-lg p-3">
                    <ShoppingCart className="text-blue-600 w-6 h-6" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Commandes Totales</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.totalOrders || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="bg-red-100 rounded-lg p-3">
                    <AlertTriangle className="text-red-600 w-6 h-6" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Marchands en Attente</p>
                    <p className="text-2xl font-bold text-gray-900">{pendingMerchants.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Admin Management Sections */}
        <div className="grid grid-cols-1 gap-8">
          {/* Merchant Management */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Gestion des Marchands</CardTitle>
                <Badge variant={pendingMerchants.length > 0 ? "destructive" : "secondary"}>
                  {pendingMerchants.length} en attente
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {pendingMerchants.length === 0 ? (
                <div className="text-center py-8">
                  <Check className="w-12 h-12 text-green-500 mx-auto mb-4" />
                  <p className="text-gray-500">Aucun marchand en attente de validation</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingMerchants.map((merchant) => (
                    <div key={merchant.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">{merchant.storeName || merchant.username}</p>
                        <p className="text-sm text-gray-600">{merchant.email}</p>
                        <p className="text-sm text-gray-500">
                          Catégorie: {merchant.storeCategory || "Non spécifiée"}
                        </p>
                        {merchant.storeDescription && (
                          <p className="text-sm text-gray-500 mt-1">{merchant.storeDescription}</p>
                        )}
                        <p className="text-xs text-gray-400 mt-1">
                          Inscrit le {new Date(merchant.createdAt!).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button
                          size="sm"
                          onClick={() => 
                            updateMerchantStatusMutation.mutate({ 
                              merchantId: merchant.id, 
                              status: "approved" 
                            })
                          }
                          disabled={updateMerchantStatusMutation.isPending}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <Check className="w-4 h-4 mr-1" />
                          Approuver
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => 
                            updateMerchantStatusMutation.mutate({ 
                              merchantId: merchant.id, 
                              status: "rejected" 
                            })
                          }
                          disabled={updateMerchantStatusMutation.isPending}
                        >
                          <X className="w-4 h-4 mr-1" />
                          Rejeter
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Financial Overview */}
          {stats && (
            <Card>
              <CardHeader>
                <CardTitle>Aperçu Financier</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-green-50 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">Produits Totaux</p>
                        <p className="text-sm text-gray-600">Sur la plateforme</p>
                      </div>
                      <p className="text-2xl font-bold text-green-600">{stats.totalProducts || 0}</p>
                    </div>
                  </div>
                  
                  <div className="bg-blue-50 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">Commissions Collectées</p>
                        <p className="text-sm text-gray-600">Taux moyen: 3.5%</p>
                      </div>
                      <p className="text-2xl font-bold text-blue-600">€{(stats.monthlyCommissions || 0).toFixed(2)}</p>
                    </div>
                  </div>
                  
                  <div className="bg-orange-50 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">Commandes Traitées</p>
                        <p className="text-sm text-gray-600">Ce mois-ci</p>
                      </div>
                      <p className="text-2xl font-bold text-orange-600">{stats.totalOrders || 0}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
