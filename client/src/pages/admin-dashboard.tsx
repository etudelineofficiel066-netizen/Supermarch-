import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { User } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Store, DollarSign, ShoppingCart, AlertTriangle, LogOut, Check, X, Trash2, UserPlus, Settings, Truck } from "lucide-react";
import { AdminDeliveryManagement } from "@/components/admin-delivery-management";
import { useLocation } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import type { InsertUser } from "@shared/schema";

// Schema pour la création d'administrateur
const createAdminSchema = z.object({
  username: z.string().min(3, "Le nom d'utilisateur doit contenir au moins 3 caractères"),
  email: z.string().email("Email invalide"),
  password: z.string().min(6, "Le mot de passe doit contenir au moins 6 caractères"),
  firstName: z.string().min(1, "Le prénom est requis"),
  lastName: z.string().min(1, "Le nom est requis"),
});

type CreateAdminForm = z.infer<typeof createAdminSchema>;

// Component for displaying merchant details
function MerchantCard({ 
  merchant, 
  showActions = false, 
  showDeleteButton = false,
  updateMerchantStatusMutation,
  deleteMerchantMutation 
}: { 
  merchant: User; 
  showActions?: boolean; 
  showDeleteButton?: boolean;
  updateMerchantStatusMutation?: any; 
  deleteMerchantMutation?: any;
}) {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return <Badge className="bg-green-500">Approuvé</Badge>;
      case "pending":
        return <Badge variant="destructive">En attente</Badge>;
      case "rejected":
        return <Badge variant="secondary">Rejeté</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
      <div className="flex justify-between items-start mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold text-gray-900">
              {merchant.storeName || merchant.username}
            </h3>
            {getStatusBadge(merchant.status!)}
          </div>
          <p className="text-sm text-gray-600">{merchant.email}</p>
          <p className="text-xs text-gray-500">
            Inscrit le {new Date(merchant.createdAt!).toLocaleDateString('fr-FR')}
          </p>
        </div>
        <div className="flex items-center space-x-2">
          {showActions && updateMerchantStatusMutation && (
            <>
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
            </>
          )}
          {showDeleteButton && deleteMerchantMutation && (
            <Button
              size="sm"
              variant="destructive"
              onClick={() => {
                if (confirm(`Êtes-vous sûr de vouloir supprimer le marchand "${merchant.storeName || merchant.username}" ?`)) {
                  deleteMerchantMutation.mutate(merchant.id);
                }
              }}
              disabled={deleteMerchantMutation.isPending}
            >
              <Trash2 className="w-4 h-4 mr-1" />
              Supprimer
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Informations de la Boutique */}
        <div className="bg-blue-50 rounded-lg p-4">
          <h4 className="font-medium text-gray-900 mb-2">Boutique</h4>
          <div className="space-y-1">
            <p className="text-sm text-gray-600">
              <span className="font-medium">Nom:</span> {merchant.storeName || "Non renseigné"}
            </p>
            <p className="text-sm text-gray-600">
              <span className="font-medium">Catégorie:</span> {merchant.storeCategory || "Non spécifiée"}
            </p>
            {merchant.storeDescription && (
              <p className="text-sm text-gray-600">
                <span className="font-medium">Description:</span> {merchant.storeDescription}
              </p>
            )}
          </div>
        </div>

        {/* Informations Personnelles */}
        <div className="bg-green-50 rounded-lg p-4">
          <h4 className="font-medium text-gray-900 mb-2">Informations Personnelles</h4>
          <div className="space-y-1">
            <p className="text-sm text-gray-600">
              <span className="font-medium">Nom:</span> {merchant.firstName || "Non renseigné"} {merchant.lastName || ""}
            </p>
            <p className="text-sm text-gray-600">
              <span className="font-medium">Téléphone:</span> {merchant.phoneNumber || "Non renseigné"}
            </p>
            <p className="text-sm text-gray-600">
              <span className="font-medium">ID:</span> {merchant.idNumber || "Non renseigné"}
            </p>
            <p className="text-sm text-gray-600">
              <span className="font-medium">Type ID:</span> {merchant.idType || "Non renseigné"}
            </p>
          </div>
        </div>

        {/* Informations de Localisation */}
        <div className="bg-orange-50 rounded-lg p-4">
          <h4 className="font-medium text-gray-900 mb-2">Localisation</h4>
          <div className="space-y-1">
            <p className="text-sm text-gray-600">
              <span className="font-medium">Ville:</span> {merchant.city || "Non renseignée"}
            </p>
            <p className="text-sm text-gray-600">
              <span className="font-medium">Région:</span> {merchant.region || "Non renseignée"}
            </p>
            <p className="text-sm text-gray-600">
              <span className="font-medium">Pays:</span> {merchant.country || "Senegal"}
            </p>
            {merchant.postalCode && (
              <p className="text-sm text-gray-600">
                <span className="font-medium">Code postal:</span> {merchant.postalCode}
              </p>
            )}
          </div>
        </div>

        {/* Adresse d'Affaires */}
        {merchant.businessAddress && (
          <div className="bg-purple-50 rounded-lg p-4 md:col-span-2 lg:col-span-3">
            <h4 className="font-medium text-gray-900 mb-2">Adresse d'Affaires</h4>
            <p className="text-sm text-gray-600">{merchant.businessAddress}</p>
            {merchant.businessPhone && (
              <p className="text-sm text-gray-600 mt-1">
                <span className="font-medium">Téléphone professionnel:</span> {merchant.businessPhone}
              </p>
            )}
          </div>
        )}

        {/* Documents de Vérification */}
        {(merchant.idDocumentUrl || merchant.businessLicenseUrl) && (
          <div className="bg-gray-50 rounded-lg p-4 md:col-span-2 lg:col-span-3">
            <h4 className="font-medium text-gray-900 mb-2">Documents de Vérification</h4>
            <div className="flex space-x-4">
              {merchant.idDocumentUrl && (
                <a 
                  href={merchant.idDocumentUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-800 underline text-sm"
                >
                  Voir document d'identité
                </a>
              )}
              {merchant.businessLicenseUrl && (
                <a 
                  href={merchant.businessLicenseUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-800 underline text-sm"
                >
                  Voir licence commerciale
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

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

  const { data: approvedMerchants = [] } = useQuery<User[]>({
    queryKey: ["/api/admin/merchants/approved"],
  });

  const { data: allMerchants = [] } = useQuery<User[]>({
    queryKey: ["/api/admin/merchants/all"],
  });

  const { data: admins = [] } = useQuery<User[]>({
    queryKey: ["/api/admin/admins"],
  });

  const { data: stats } = useQuery<{
    totalMerchants: number;
    totalProducts: number;
    totalOrders: number;
    monthlyCommissions: number;
  }>({
    queryKey: ["/api/admin/stats"],
  });

  // Mutations
  const updateMerchantStatusMutation = useMutation({
    mutationFn: async ({ merchantId, status }: { merchantId: string; status: string }) => {
      await apiRequest("PUT", `/api/admin/merchants/${merchantId}/status`, { status });
    },
    onSuccess: (_, { status }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/merchants/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/merchants/approved"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/merchants/all"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({ 
        title: status === "approved" ? "Marchand approuvé" : "Marchand rejeté",
        description: "Le statut du marchand a été mis à jour avec succès."
      });
    },
  });

  const deleteMerchantMutation = useMutation({
    mutationFn: async (merchantId: string) => {
      await apiRequest("DELETE", `/api/admin/merchants/${merchantId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/merchants/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/merchants/approved"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/merchants/all"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({ 
        title: "Marchand supprimé",
        description: "Le marchand a été supprimé avec succès."
      });
    },
  });

  const createAdminMutation = useMutation({
    mutationFn: async (adminData: CreateAdminForm) => {
      await apiRequest("POST", "/api/admin/create-admin", adminData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/admins"] });
      toast({ 
        title: "Administrateur créé",
        description: "Le nouvel administrateur a été créé avec succès."
      });
    },
  });

  // Component pour créer un administrateur
  function CreateAdminDialog() {
    const [isOpen, setIsOpen] = useState(false);
    
    const form = useForm<CreateAdminForm>({
      resolver: zodResolver(createAdminSchema),
      defaultValues: {
        username: "",
        email: "",
        password: "",
        firstName: "",
        lastName: "",
      },
    });

    const onSubmit = async (data: CreateAdminForm) => {
      try {
        await createAdminMutation.mutateAsync(data);
        form.reset();
        setIsOpen(false);
      } catch (error: any) {
        toast({
          title: "Erreur",
          description: error.message || "Une erreur est survenue lors de la création de l'administrateur.",
          variant: "destructive"
        });
      }
    };

    return (
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button className="bg-blue-600 hover:bg-blue-700">
            <UserPlus className="w-4 h-4 mr-2" />
            Créer un Administrateur
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Créer un Nouvel Administrateur</DialogTitle>
            <DialogDescription>
              Ajoutez un nouvel administrateur à la plateforme.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nom d'utilisateur</FormLabel>
                    <FormControl>
                      <Input placeholder="nom_utilisateur" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="admin@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Prénom</FormLabel>
                    <FormControl>
                      <Input placeholder="Prénom" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nom</FormLabel>
                    <FormControl>
                      <Input placeholder="Nom" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mot de passe</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="Mot de passe" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex justify-end space-x-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsOpen(false)}
                >
                  Annuler
                </Button>
                <Button 
                  type="submit"
                  disabled={createAdminMutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {createAdminMutation.isPending ? "Création..." : "Créer"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    );
  }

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
                    <DollarSign className="text-green-600 w-6 h-6" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Commissions ce Mois</p>
                    <p className="text-2xl font-bold text-gray-900">{(stats.monthlyCommissions || 0).toFixed(0)} F CFA</p>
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
                <div className="flex items-center space-x-2">
                  <Badge variant={pendingMerchants.length > 0 ? "destructive" : "secondary"}>
                    {pendingMerchants.length} en attente
                  </Badge>
                  <Badge variant="outline">
                    {approvedMerchants.length} approuvés
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="pending" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="pending">
                    En Attente ({pendingMerchants.length})
                  </TabsTrigger>
                  <TabsTrigger value="approved">
                    Approuvés ({approvedMerchants.length})
                  </TabsTrigger>
                  <TabsTrigger value="all">
                    Tous ({allMerchants.length})
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="pending">
                  {pendingMerchants.length === 0 ? (
                    <div className="text-center py-8">
                      <Check className="w-12 h-12 text-green-500 mx-auto mb-4" />
                      <p className="text-gray-500">Aucun marchand en attente de validation</p>
                    </div>
                  ) : (
                    <div className="space-y-6 mt-4">
                      {pendingMerchants.map((merchant) => (
                        <MerchantCard 
                          key={merchant.id} 
                          merchant={merchant} 
                          showActions={true}
                          updateMerchantStatusMutation={updateMerchantStatusMutation}
                        />
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="approved">
                  {approvedMerchants.length === 0 ? (
                    <div className="text-center py-8">
                      <Store className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">Aucun marchand approuvé</p>
                    </div>
                  ) : (
                    <div className="space-y-6 mt-4">
                      {approvedMerchants.map((merchant) => (
                        <MerchantCard 
                          key={merchant.id} 
                          merchant={merchant} 
                          showActions={false}
                          showDeleteButton={true}
                          deleteMerchantMutation={deleteMerchantMutation}
                        />
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="all">
                  {allMerchants.length === 0 ? (
                    <div className="text-center py-8">
                      <Store className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">Aucun marchand enregistré</p>
                    </div>
                  ) : (
                    <div className="space-y-6 mt-4">
                      {allMerchants.map((merchant) => (
                        <MerchantCard 
                          key={merchant.id} 
                          merchant={merchant} 
                          showActions={merchant.status === "pending"}
                          showDeleteButton={merchant.status === "approved"}
                          updateMerchantStatusMutation={updateMerchantStatusMutation}
                          deleteMerchantMutation={deleteMerchantMutation}
                        />
                      ))}
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {/* Admin Management */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  Gestion des Administrateurs
                </CardTitle>
                <div className="flex items-center space-x-4">
                  <Badge variant="outline">
                    {admins.length} administrateur{admins.length > 1 ? 's' : ''}
                  </Badge>
                  <CreateAdminDialog />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {admins.length === 0 ? (
                <div className="text-center py-8">
                  <Settings className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">Aucun administrateur trouvé</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {admins.map((admin) => (
                    <div key={admin.id} className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-lg font-semibold text-gray-900">
                              {admin.firstName && admin.lastName 
                                ? `${admin.firstName} ${admin.lastName}` 
                                : admin.username}
                            </h3>
                            <Badge className="bg-purple-500">Administrateur</Badge>
                          </div>
                          <p className="text-sm text-gray-600">{admin.email}</p>
                          <p className="text-xs text-gray-500">
                            Créé le {new Date(admin.createdAt!).toLocaleDateString('fr-FR')}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-gray-900">@{admin.username}</p>
                          {admin.id === user.id && (
                            <p className="text-xs text-blue-600 font-medium">Vous</p>
                          )}
                        </div>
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
                      <p className="text-2xl font-bold text-blue-600">{(stats.monthlyCommissions || 0).toFixed(0)} F CFA</p>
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

          {/* Delivery Management */}
          <Card>
            <CardContent className="p-6">
              <AdminDeliveryManagement />
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
