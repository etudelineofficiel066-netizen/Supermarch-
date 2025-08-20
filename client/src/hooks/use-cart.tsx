import { createContext, useContext, ReactNode } from "react";
import { useLocalStorage } from "./use-local-storage";
import { ProductWithMerchant } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  merchantId: string;
  merchantName: string;
  imageUrl?: string;
}

interface CartContextType {
  items: CartItem[];
  addItem: (product: ProductWithMerchant) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getTotalPrice: () => number;
  getTotalItems: () => number;
  canAddProduct: (merchantId: string) => boolean;
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useLocalStorage<CartItem[]>("marketplace-cart", []);
  const { toast } = useToast();

  const canAddProduct = (merchantId: string): boolean => {
    if (items.length === 0) return true;
    return items[0].merchantId === merchantId;
  };

  const addItem = (product: ProductWithMerchant) => {
    if (!canAddProduct(product.merchantId)) {
      toast({
        title: "Panier multi-marchand non autorisé",
        description: "Vous ne pouvez commander que des produits d'un seul marchand à la fois.",
        variant: "destructive",
      });
      return;
    }

    setItems(currentItems => {
      const existingItem = currentItems.find(item => item.productId === product.id);
      
      if (existingItem) {
        return currentItems.map(item =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      const newItem: CartItem = {
        productId: product.id,
        name: product.name,
        price: parseFloat(product.price),
        quantity: 1,
        merchantId: product.merchantId,
        merchantName: product.merchant.storeName || product.merchant.username,
        imageUrl: product.imageUrl || undefined,
      };

      return [...currentItems, newItem];
    });

    toast({
      title: "Produit ajouté",
      description: `${product.name} a été ajouté au panier.`,
    });
  };

  const removeItem = (productId: string) => {
    setItems(currentItems => currentItems.filter(item => item.productId !== productId));
    toast({
      title: "Produit retiré",
      description: "Le produit a été retiré du panier.",
    });
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId);
      return;
    }

    setItems(currentItems =>
      currentItems.map(item =>
        item.productId === productId
          ? { ...item, quantity }
          : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);
    toast({
      title: "Panier vidé",
      description: "Tous les produits ont été retirés du panier.",
    });
  };

  const getTotalPrice = (): number => {
    return items.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const getTotalItems = (): number => {
    return items.reduce((total, item) => total + item.quantity, 0);
  };

  return (
    <CartContext.Provider value={{
      items,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      getTotalPrice,
      getTotalItems,
      canAddProduct,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}