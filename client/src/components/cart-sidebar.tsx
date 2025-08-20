import { useState, useEffect } from 'react';
import { X, Plus, Minus, ShoppingCart, Trash2, Heart, Save, RotateCcw, Copy, Calculator, Truck, Clock, Star, Settings, TrendingUp } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useLocation } from 'wouter';
import { formatPrice } from '@/lib/currency';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { useCart } from '@/hooks/use-cart';
import { DeliveryCalculator } from './delivery-calculator';

interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  merchantId: string;
  merchantName: string;
  image?: string;
  addedAt?: string;
  lastModified?: string;
}

interface CartSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
}

export default function CartSidebar({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartSidebarProps) {
  const [deliveryInfo, setDeliveryInfo] = useState<{
    zone: string;
    type: "standard" | "express";
    cost: number;
    duration: string;
  } | null>(null);
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState("cart");
  const [showAdvancedFeatures, setShowAdvancedFeatures] = useState(false);

  const {
    saveCart,
    restoreCart,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
    wishlistItems,
    cartHistory,
    getCartStats,
    duplicateItem,
    getTaxAmount,
    getShippingCost,
    estimateDeliveryTime,
    cartValue,
    autoSaveEnabled,
    toggleAutoSave,
  } = useCart();

  const totalAmount = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const taxAmount = getTaxAmount();
  const shippingCost = getShippingCost();
  const finalAmount = totalAmount + taxAmount + shippingCost;
  const cartStats = getCartStats();

  // Group items by merchant
  const itemsByMerchant = cartItems.reduce((acc, item) => {
    if (!acc[item.merchantId]) {
      acc[item.merchantId] = {
        merchantName: item.merchantName,
        items: [],
        total: 0,
      };
    }
    acc[item.merchantId].items.push(item);
    acc[item.merchantId].total += item.price * item.quantity;
    return acc;
  }, {} as Record<string, { merchantName: string; items: CartItem[]; total: number }>);

  const handleCheckout = () => {
    if (cartItems.length === 0) return;

    // For multi-merchant cart, we'll checkout the first merchant for now
    // In a real app, you'd handle multiple checkout flows
    const firstMerchant = Object.keys(itemsByMerchant)[0];
    const checkoutData = {
      customerName: '',
      customerEmail: '',
      deliveryAddress: '',
      cartItems,
      merchantId: firstMerchant,
      totalAmount,
    };

    localStorage.setItem('checkoutData', JSON.stringify(checkoutData));
    navigate('/checkout');
    onClose();
  };

  // Progress vers la livraison gratuite
  const freeShippingThreshold = 50000;
  const progressToFreeShipping = Math.min((totalAmount / freeShippingThreshold) * 100, 100);

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
        <SheetHeader>
          <div className="flex items-center justify-between">
            <SheetTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              Mon Panier ({totalItems} articles)
              <Badge variant={cartValue === "large" ? "default" : cartValue === "medium" ? "secondary" : "outline"}>
                {cartValue === "large" ? "Premium" : cartValue === "medium" ? "Standard" : "Basique"}
              </Badge>
            </SheetTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAdvancedFeatures(!showAdvancedFeatures)}
              >
                <Settings className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <SheetDescription>
            Gérez vos produits et procédez au paiement
          </SheetDescription>
          
          {/* Progress vers la livraison gratuite */}
          {totalAmount > 0 && totalAmount < freeShippingThreshold && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Livraison gratuite à {formatPrice(freeShippingThreshold)}</span>
                <span className="text-muted-foreground">
                  {formatPrice(freeShippingThreshold - totalAmount)} restants
                </span>
              </div>
              <Progress value={progressToFreeShipping} className="h-2" />
            </div>
          )}
        </SheetHeader>

        <div className="mt-6 flex-1">
          {/* Fonctionnalités avancées */}
          {showAdvancedFeatures && cartItems.length > 0 && (
            <Card className="mb-4">
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  Fonctions Avancées
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span>Auto-sauvegarde</span>
                  <Switch
                    checked={autoSaveEnabled}
                    onCheckedChange={toggleAutoSave}
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={saveCart}
                    className="flex-1"
                  >
                    <Save className="h-4 w-4 mr-1" />
                    Sauvegarder
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={restoreCart}
                    className="flex-1"
                    disabled={cartHistory.length === 0}
                  >
                    <RotateCcw className="h-4 w-4 mr-1" />
                    Restaurer
                  </Button>
                </div>
                <div className="text-xs text-muted-foreground">
                  {cartHistory.length} sauvegardes disponibles
                </div>
              </CardContent>
            </Card>
          )}

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="cart">Panier ({totalItems})</TabsTrigger>
              <TabsTrigger value="summary">Résumé</TabsTrigger>
            </TabsList>
            
            <TabsContent value="cart" className="mt-4">
              {cartItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                  <ShoppingCart className="w-12 h-12 mb-4" />
                  <p>Votre panier est vide</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {Object.entries(itemsByMerchant).map(([merchantId, merchantData]) => (
                    <Card key={merchantId}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-3">
                          <Badge variant="secondary">{merchantData.merchantName}</Badge>
                          <span className="text-sm font-medium">{formatPrice(merchantData.total)}</span>
                        </div>
                        
                        <div className="space-y-3">
                          {merchantData.items.map((item) => (
                            <div key={item.productId} className="flex items-center space-x-3">
                              {item.image && (
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="w-12 h-12 object-cover rounded"
                                />
                              )}
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
                                <p className="text-sm text-gray-500">{formatPrice(item.price)}</p>
                              </div>
                              
                              <div className="flex items-center space-x-1">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => onUpdateQuantity(item.productId, Math.max(0, item.quantity - 1))}
                                  className="h-8 w-8 p-0"
                                >
                                  <Minus className="h-3 w-3" />
                                </Button>
                                <span className="w-8 text-center text-sm">{item.quantity}</span>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => onUpdateQuantity(item.productId, item.quantity + 1)}
                                  className="h-8 w-8 p-0"
                                >
                                  <Plus className="h-3 w-3" />
                                </Button>
                                
                                {/* Nouvelles actions avancées */}
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => duplicateItem(item.productId)}
                                  title="Doubler la quantité"
                                  className="h-8 w-8 p-0"
                                >
                                  <Copy className="h-3 w-3" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => isInWishlist(item.productId) ? 
                                    removeFromWishlist(item.productId) : 
                                    addToWishlist(item.productId)}
                                  title={isInWishlist(item.productId) ? "Retirer des favoris" : "Ajouter aux favoris"}
                                  className="h-8 w-8 p-0"
                                >
                                  <Heart className={`h-3 w-3 ${isInWishlist(item.productId) ? 'fill-current text-red-500' : ''}`} />
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => onRemoveItem(item.productId)}
                                  className="h-8 w-8 p-0 ml-2"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="summary" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Calculator className="h-5 w-5" />
                    Récapitulatif de commande
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Sous-total</span>
                      <span>{formatPrice(totalAmount)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>TVA (18%)</span>
                      <span>{formatPrice(taxAmount)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="flex items-center gap-1">
                        <Truck className="h-3 w-3" />
                        Livraison
                      </span>
                      <span className={shippingCost === 0 ? "text-green-600 font-medium" : ""}>
                        {shippingCost === 0 ? "Gratuite" : formatPrice(shippingCost)}
                      </span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-semibold">
                      <span>Total</span>
                      <span>{formatPrice(finalAmount)}</span>
                    </div>
                  </div>

                  {/* Informations de livraison */}
                  <div className="bg-blue-50 p-3 rounded-md">
                    <div className="flex items-center gap-2 text-sm text-blue-800 mb-1">
                      <Clock className="h-4 w-4" />
                      Estimation de livraison
                    </div>
                    <p className="text-sm font-medium text-blue-900">
                      {estimateDeliveryTime()}
                    </p>
                  </div>

                  {/* Économies potentielles */}
                  {totalAmount < freeShippingThreshold && shippingCost > 0 && (
                    <div className="bg-orange-50 p-3 rounded-md">
                      <p className="text-sm text-orange-800">
                        💡 Ajoutez {formatPrice(freeShippingThreshold - totalAmount)} pour la livraison gratuite !
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {cartItems.length > 0 && (
          <div className="border-t pt-4 mt-4 space-y-3">
            {/* Calculateur de livraison */}
            <DeliveryCalculator 
              cartTotal={totalAmount}
              onDeliveryChange={setDeliveryInfo}
            />

            <Separator />

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span>Sous-total</span>
                <span>{formatPrice(totalAmount)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>TVA (18%)</span>
                <span>{formatPrice(taxAmount)}</span>
              </div>
              {deliveryInfo && (
                <div className="flex items-center justify-between">
                  <span>Livraison ({deliveryInfo.type})</span>
                  <span>{deliveryInfo.cost === 0 ? "GRATUIT" : formatPrice(deliveryInfo.cost)}</span>
                </div>
              )}
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <span className="text-lg font-semibold">Total</span>
              <span className="text-lg font-bold text-primary">
                {formatPrice(finalAmount + (deliveryInfo?.cost || 0))}
              </span>
            </div>
            
            <div className="space-y-2">
              <Button onClick={handleCheckout} className="w-full" size="lg">
                <ShoppingCart className="h-4 w-4 mr-2" />
                Passer commande ({formatPrice(finalAmount)})
              </Button>
              <Button 
                onClick={onClearCart} 
                variant="outline" 
                className="w-full"
                size="sm"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Vider le panier
              </Button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}