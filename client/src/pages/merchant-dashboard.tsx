import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Product, OrderWithDetails } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { ShoppingBag, TrendingUp, Clock, Star, Plus, Edit2, Trash2, Package, LogOut, Upload, Camera } from "lucide-react";
import { ObjectUploader } from "@/components/ObjectUploader";
import { useLocation } from "wouter";
import { formatPrice } from "@/lib/currency";
import { DeliveryManagement } from "@/components/delivery-management";

export default function MerchantDashboard() {
  const { user, logoutMutation } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [productDialogOpen, setProductDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [productForm, setProductForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    imageUrl: "",
    stock: "",
  });
  
  const [uploadedImageUrl, setUploadedImageUrl] = useState("");

  // Redirect if not merchant or not approved
  if (!user || user.role !== "merchant") {
    navigate("/auth");
    return null;
  }

  if (user.status !== "approved") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <Clock className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Compte en Attente</h2>
            <p className="text-gray-600 mb-4">
              Votre compte marchand est en cours de validation par nos équipes.
            </p>
            <Button onClick={() => logoutMutation.mutate()} variant="outline">
              Se déconnecter
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Queries
  const { data: products = [], error: productsError, isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: ["/api/merchant/products"],
  });



  const { data: orders = [] } = useQuery<OrderWithDetails[]>({
    queryKey: ["/api/merchant/orders"],
  });

  // Mutations
  const createProductMutation = useMutation({
    mutationFn: async (product: any) => {
      const res = await apiRequest("POST", "/api/merchant/products", product);
      if (!res.ok) {
        const errorData = await res.json();
        console.error("Product creation failed:", errorData);
        throw new Error(errorData.message || "Failed to create product");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/merchant/products"] });
      setProductDialogOpen(false);
      resetForm();
      toast({ title: "Produit créé avec succès" });
    },
    onError: (error: any) => {
      console.error("Create product error:", error);
      toast({
        title: "Erreur",
        description: error.message || "Erreur lors de la création du produit",
        variant: "destructive",
      });
    },
  });

  const updateProductMutation = useMutation({
    mutationFn: async ({ id, ...product }: any) => {
      const res = await apiRequest("PUT", `/api/merchant/products/${id}`, product);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/merchant/products"] });
      setProductDialogOpen(false);
      resetForm();
      toast({ title: "Produit modifié avec succès" });
    },
  });

  const deleteProductMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/merchant/products/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/merchant/products"] });
      toast({ title: "Produit supprimé avec succès" });
    },
  });

  const updateOrderStatusMutation = useMutation({
    mutationFn: async ({ orderId, status }: { orderId: string; status: string }) => {
      await apiRequest("PUT", `/api/merchant/orders/${orderId}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/merchant/orders"] });
      toast({ title: "Statut de commande mis à jour" });
    },
  });

  // Stats calculation
  const stats = {
    totalProducts: products.length,
    monthlyOrders: orders.filter(order => {
      const orderDate = new Date(order.createdAt!);
      const currentMonth = new Date();
      return orderDate.getMonth() === currentMonth.getMonth() && 
             orderDate.getFullYear() === currentMonth.getFullYear();
    }).length,
    monthlySales: orders
      .filter(order => {
        const orderDate = new Date(order.createdAt!);
        const currentMonth = new Date();
        return orderDate.getMonth() === currentMonth.getMonth() && 
               orderDate.getFullYear() === currentMonth.getFullYear();
      })
      .reduce((sum, order) => sum + Number(order.totalAmount), 0),
    pendingOrders: orders.filter(order => order.status === "pending" || order.status === "confirmed").length,
  };



  const resetForm = () => {
    setProductForm({
      name: "",
      description: "",
      price: "",
      category: "",
      imageUrl: "",
      stock: "",
    });
    setEditingProduct(null);
    setUploadedImageUrl("");
  };

  const handleGetUploadParameters = async () => {
    const response = await apiRequest("POST", "/api/objects/upload");
    const data = await response.json();
    return {
      method: "PUT" as const,
      url: data.uploadURL,
    };
  };

  const handleUploadComplete = async (result: any) => {
    if (result.successful && result.successful.length > 0) {
      const uploadedFile = result.successful[0];
      const imageUrl = uploadedFile.uploadURL;
      
      try {
        // Update server with image information
        const response = await apiRequest("PUT", "/api/product-images", {
          imageURL: imageUrl,
        });
        const data = await response.json();
        
        setUploadedImageUrl(`/objects/${data.objectPath.split('/objects/')[1]}`);
        toast({
          title: "Image uploadée",
          description: "L'image du produit a été uploadée avec succès",
        });
      } catch (error) {
        console.error("Error setting product image:", error);
        toast({
          title: "Erreur",
          description: "Erreur lors de l'enregistrement de l'image",
          variant: "destructive",
        });
      }
    }
  };

  const handleProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const productData = {
      name: productForm.name,
      description: productForm.description || null,
      price: productForm.price,
      category: productForm.category || null,
      imageUrl: uploadedImageUrl || productForm.imageUrl || null,
      stock: parseInt(productForm.stock) || 0,
      isActive: true,
    };
    
    console.log("Frontend sending product data:", productData);

    if (editingProduct) {
      updateProductMutation.mutate({ id: editingProduct.id, ...productData });
    } else {
      createProductMutation.mutate(productData);
    }
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      description: product.description || "",
      price: product.price,
      category: product.category || "",
      imageUrl: product.imageUrl || "",
      stock: product.stock?.toString() || "",
    });
    setUploadedImageUrl(product.imageUrl || "");
    setProductDialogOpen(true);
  };

  const getStatusBadge = (status: string) => {
    const statusMap = {
      pending: { label: "En attente", variant: "secondary" as const },
      confirmed: { label: "Confirmée", variant: "default" as const },
      preparing: { label: "En préparation", variant: "secondary" as const },
      shipped: { label: "Expédiée", variant: "default" as const },
      delivered: { label: "Livrée", variant: "default" as const },
      cancelled: { label: "Annulée", variant: "destructive" as const },
    };
    return statusMap[status as keyof typeof statusMap] || { label: status, variant: "secondary" as const };
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div>
              <h1 className="text-2xl font-bold text-primary">SUPERMARCHE</h1>
              <span className="text-sm text-gray-500">Espace Marchand - {user.storeName}</span>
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
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Tableau de Bord</h2>
          <p className="text-gray-600">Gérez vos produits, commandes et statistiques</p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="bg-blue-100 rounded-lg p-3">
                  <ShoppingBag className="text-blue-600 w-6 h-6" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Produits Total</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalProducts}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="bg-green-100 rounded-lg p-3">
                  <TrendingUp className="text-green-600 w-6 h-6" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Ventes ce Mois</p>
                  <p className="text-2xl font-bold text-gray-900">{formatPrice(stats.monthlySales)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="bg-yellow-100 rounded-lg p-3">
                  <Clock className="text-yellow-600 w-6 h-6" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Commandes en Attente</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.pendingOrders}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="bg-purple-100 rounded-lg p-3">
                  <Star className="text-purple-600 w-6 h-6" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Commandes ce Mois</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.monthlyOrders}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="products" className="space-y-6">
          <TabsList>
            <TabsTrigger value="products">Produits</TabsTrigger>
            <TabsTrigger value="orders">Commandes</TabsTrigger>
            <TabsTrigger value="deliverers">Livreurs</TabsTrigger>
          </TabsList>

          <TabsContent value="products">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Gestion des Produits</CardTitle>
                  <Dialog open={productDialogOpen} onOpenChange={setProductDialogOpen}>
                    <DialogTrigger asChild>
                      <Button onClick={resetForm}>
                        <Plus className="w-4 h-4 mr-2" />
                        Ajouter Produit
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md">
                      <DialogHeader>
                        <DialogTitle>
                          {editingProduct ? "Modifier le produit" : "Ajouter un produit"}
                        </DialogTitle>
                      </DialogHeader>
                      <form onSubmit={handleProductSubmit} className="space-y-4">
                        <div>
                          <Label htmlFor="name">Nom du produit</Label>
                          <Input
                            id="name"
                            required
                            value={productForm.name}
                            onChange={(e) => setProductForm(prev => ({ ...prev, name: e.target.value }))}
                          />
                        </div>
                        
                        <div>
                          <Label htmlFor="description">Description</Label>
                          <Textarea
                            id="description"
                            value={productForm.description}
                            onChange={(e) => setProductForm(prev => ({ ...prev, description: e.target.value }))}
                          />
                        </div>

                        <div>
                          <Label htmlFor="price">Prix (F CFA)</Label>
                          <Input
                            id="price"
                            type="number"
                            step="0.01"
                            required
                            value={productForm.price}
                            onChange={(e) => setProductForm(prev => ({ ...prev, price: e.target.value }))}
                          />
                        </div>

                        <div>
                          <Label htmlFor="category">Catégorie</Label>
                          <Select
                            value={productForm.category}
                            onValueChange={(value) => setProductForm(prev => ({ ...prev, category: value }))}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Choisir une catégorie" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="bio">Bio</SelectItem>
                              <SelectItem value="tech">Tech</SelectItem>
                              <SelectItem value="mode">Mode</SelectItem>
                              <SelectItem value="maison">Maison</SelectItem>
                              <SelectItem value="jeux">Jeux</SelectItem>
                              <SelectItem value="livres">Livres</SelectItem>
                              <SelectItem value="alimentation">Alimentation</SelectItem>
                              <SelectItem value="beaute">Beauté</SelectItem>
                              <SelectItem value="auto">Auto</SelectItem>
                              <SelectItem value="sante">Santé</SelectItem>
                              <SelectItem value="art">Art</SelectItem>
                              <SelectItem value="bijoux">Bijoux</SelectItem>
                              <SelectItem value="agriculture">Agriculture</SelectItem>
                              <SelectItem value="textile">Textile traditionnel</SelectItem>
                              <SelectItem value="artisanat">Artisanat local</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label htmlFor="stock">Stock</Label>
                          <Input
                            id="stock"
                            type="number"
                            value={productForm.stock}
                            onChange={(e) => setProductForm(prev => ({ ...prev, stock: e.target.value }))}
                          />
                        </div>

                        <div className="space-y-3">
                          <Label>Image du produit</Label>
                          {(uploadedImageUrl || productForm.imageUrl) && (
                            <div className="border rounded-lg p-3 bg-gray-50">
                              <img 
                                src={uploadedImageUrl || productForm.imageUrl} 
                                alt="Aperçu du produit" 
                                className="w-32 h-32 object-cover rounded-lg mx-auto"
                              />
                              <p className="text-sm text-green-600 text-center mt-2">Image sélectionnée</p>
                            </div>
                          )}
                          <ObjectUploader
                            onGetUploadParameters={handleGetUploadParameters}
                            onComplete={handleUploadComplete}
                            maxFileSize={5242880} // 5MB
                            buttonClassName="w-full"
                          >
                            <Camera className="mr-2 h-4 w-4" />
                            {uploadedImageUrl || productForm.imageUrl ? "Changer l'image" : "Ajouter une image"}
                          </ObjectUploader>
                          <p className="text-xs text-gray-500">
                            Formats acceptés: JPG, PNG, GIF (max 5MB)
                          </p>
                        </div>

                        <div className="flex gap-2">
                          <Button type="submit" disabled={createProductMutation.isPending || updateProductMutation.isPending}>
                            {editingProduct ? "Modifier" : "Créer"}
                          </Button>
                          <Button 
                            type="button" 
                            variant="outline" 
                            onClick={() => {
                              setProductDialogOpen(false);
                              resetForm();
                            }}
                          >
                            Annuler
                          </Button>
                        </div>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                {products.length === 0 ? (
                  <div className="text-center py-8">
                    <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">Aucun produit ajouté pour le moment</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {products.map((product) => (
                      <div key={product.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center">
                          {product.imageUrl ? (
                            <img src={product.imageUrl} alt={product.name} className="w-12 h-12 object-cover rounded-lg mr-3" />
                          ) : (
                            <div className="w-12 h-12 bg-gray-300 rounded-lg mr-3" />
                          )}
                          <div>
                            <p className="font-medium text-gray-900">{product.name}</p>
                            <p className="text-sm text-gray-600">{formatPrice(product.price)}</p>
                            <p className="text-xs text-gray-500">Stock: {product.stock || 0}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant={product.isActive ? "default" : "secondary"}>
                            {product.isActive ? "Actif" : "Inactif"}
                          </Badge>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleEditProduct(product)}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => deleteProductMutation.mutate(product.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="orders">
            <Card>
              <CardHeader>
                <CardTitle>Commandes Récentes</CardTitle>
              </CardHeader>
              <CardContent>
                {orders.length === 0 ? (
                  <div className="text-center py-8">
                    <ShoppingBag className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">Aucune commande pour le moment</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <div key={order.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <p className="font-medium text-gray-900">#{order.id.slice(0, 8)}</p>
                            <p className="text-sm text-gray-600">{order.customerName} - {order.customerEmail}</p>
                            <p className="text-sm text-gray-500">
                              {new Date(order.createdAt!).toLocaleDateString('fr-FR')}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-gray-900">{formatPrice(order.totalAmount)}</p>
                            <Badge variant={getStatusBadge(order.status!).variant}>
                              {getStatusBadge(order.status!).label}
                            </Badge>
                          </div>
                        </div>

                        <div className="mb-4">
                          <h4 className="text-sm font-medium text-gray-900 mb-2">Articles:</h4>
                          <div className="space-y-1">
                            {order.orderItems.map((item) => (
                              <div key={item.id} className="text-sm text-gray-600">
                                {item.product.name} x{item.quantity} - {formatPrice(item.price)}
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Select
                            value={order.status!}
                            onValueChange={(status) => 
                              updateOrderStatusMutation.mutate({ orderId: order.id, status })
                            }
                          >
                            <SelectTrigger className="w-40">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">En attente</SelectItem>
                              <SelectItem value="confirmed">Confirmée</SelectItem>
                              <SelectItem value="preparing">En préparation</SelectItem>
                              <SelectItem value="shipped">Expédiée</SelectItem>
                              <SelectItem value="delivered">Livrée</SelectItem>
                              <SelectItem value="cancelled">Annulée</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="deliverers">
            <DeliveryManagement />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
