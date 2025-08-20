import { useState } from 'react';
import { X, Plus, Minus, ShoppingCart, Trash2 } from 'lucide-react';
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
import { Card, CardContent } from '@/components/ui/card';
import { useLocation } from 'wouter';
import { formatPrice } from '@/lib/currency';

interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  merchantId: string;
  merchantName: string;
  image?: string;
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
  const [, navigate] = useLocation();

  const totalAmount = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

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

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="flex items-center">
            <ShoppingCart className="w-5 h-5 mr-2" />
            Panier ({totalItems})
          </SheetTitle>
          <SheetDescription>
            Vérifiez vos articles avant de passer commande
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 flex-1 overflow-y-auto">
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
        </div>

        {cartItems.length > 0 && (
          <div className="border-t pt-4 mt-4">
            <div className="flex items-center justify-between mb-4">
              <span className="text-lg font-semibold">Total</span>
              <span className="text-lg font-bold text-primary">{formatPrice(totalAmount)}</span>
            </div>
            
            <div className="space-y-2">
              <Button onClick={handleCheckout} className="w-full" size="lg">
                Passer commande
              </Button>
              <Button 
                onClick={onClearCart} 
                variant="outline" 
                className="w-full"
                size="sm"
              >
                Vider le panier
              </Button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}