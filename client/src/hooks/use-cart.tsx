import { createContext, useContext, ReactNode, useEffect, useState, useCallback } from "react";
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
  addedAt: string; // Date d'ajout pour historique
  lastModified: string; // Dernière modification
}

interface CartSaveState {
  items: CartItem[];
  savedAt: string;
  version: number;
}

interface CartStats {
  totalSessions: number;
  totalSpent: number;
  favoriteCategories: Record<string, number>;
  abandonedCarts: number;
}

interface CartContextType {
  items: CartItem[];
  addItem: (product: ProductWithMerchant, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getTotalPrice: () => number;
  getTotalItems: () => number;
  canAddProduct: (merchantId: string) => boolean;
  
  // Nouvelles fonctionnalités avancées
  saveCart: () => void;
  restoreCart: () => boolean;
  addToWishlist: (productId: string) => void;
  removeFromWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  wishlistItems: string[];
  cartHistory: CartSaveState[];
  getCartStats: () => CartStats;
  duplicateItem: (productId: string) => void;
  bulkUpdateQuantities: (updates: Record<string, number>) => void;
  getTaxAmount: () => number;
  getShippingCost: () => number;
  estimateDeliveryTime: () => string;
  cartValue: "empty" | "small" | "medium" | "large";
  lastActivity: string;
  autoSaveEnabled: boolean;
  toggleAutoSave: () => void;
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useLocalStorage<CartItem[]>("marketplace-cart", []);
  const [wishlistItems, setWishlistItems] = useLocalStorage<string[]>("marketplace-wishlist", []);
  const [cartHistory, setCartHistory] = useLocalStorage<CartSaveState[]>("marketplace-cart-history", []);
  const [cartStats, setCartStats] = useLocalStorage<CartStats>("marketplace-cart-stats", {
    totalSessions: 0,
    totalSpent: 0,
    favoriteCategories: {},
    abandonedCarts: 0
  });
  const [autoSaveEnabled, setAutoSaveEnabled] = useLocalStorage<boolean>("marketplace-autosave", true);
  const [lastActivity, setLastActivity] = useState<string>(new Date().toISOString());
  
  const { toast } = useToast();

  // Déclaration anticipée pour éviter les erreurs de référence
  const saveCartRef = useCallback(() => {
    if (items.length === 0) return;
    
    const saveState: CartSaveState = {
      items: [...items],
      savedAt: new Date().toISOString(),
      version: cartHistory.length + 1
    };

    setCartHistory(prev => {
      const newHistory = [...prev, saveState];
      // Garder seulement les 10 dernières sauvegardes
      return newHistory.slice(-10);
    });

    toast({
      title: "Panier sauvegardé",
      description: "Votre panier a été sauvegardé avec succès.",
    });
  }, [items, cartHistory.length, toast]);

  // Auto-save du panier toutes les 30 secondes si activé
  useEffect(() => {
    if (!autoSaveEnabled || items.length === 0) return;
    
    const autoSaveInterval = setInterval(() => {
      saveCartRef();
    }, 30000);

    return () => clearInterval(autoSaveInterval);
  }, [items, autoSaveEnabled, saveCartRef]);

  // Détection d'inactivité pour éviter les paniers abandonnés
  useEffect(() => {
    const handleActivity = () => {
      setLastActivity(new Date().toISOString());
    };

    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    events.forEach(event => {
      document.addEventListener(event, handleActivity, true);
    });

    return () => {
      events.forEach(event => {
        document.removeEventListener(event, handleActivity, true);
      });
    };
  }, []);

  const canAddProduct = (merchantId: string): boolean => {
    if (items.length === 0) return true;
    return items[0].merchantId === merchantId;
  };

  const addItem = useCallback((product: ProductWithMerchant, quantity: number = 1) => {
    if (!canAddProduct(product.merchantId)) {
      toast({
        title: "Panier multi-marchand non autorisé",
        description: "Vous ne pouvez commander que des produits d'un seul marchand à la fois.",
        variant: "destructive",
      });
      return;
    }

    const now = new Date().toISOString();
    setLastActivity(now);

    setItems(currentItems => {
      const existingItem = currentItems.find(item => item.productId === product.id);
      
      if (existingItem) {
        return currentItems.map(item =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + quantity, lastModified: now }
            : item
        );
      }

      const newItem: CartItem = {
        productId: product.id,
        name: product.name,
        price: parseFloat(product.price),
        quantity,
        merchantId: product.merchantId,
        merchantName: product.merchant.storeName || product.merchant.username,
        imageUrl: product.imageUrl || undefined,
        addedAt: now,
        lastModified: now,
      };

      return [...currentItems, newItem];
    });

    // Mise à jour des statistiques
    setCartStats(prev => ({
      ...prev,
      favoriteCategories: {
        ...prev.favoriteCategories,
        [product.category || "autres"]: (prev.favoriteCategories[product.category || "autres"] || 0) + 1
      }
    }));

    toast({
      title: "Produit ajouté",
      description: `${product.name} a été ajouté au panier.`,
    });
  }, []);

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

  // Nouvelles fonctionnalités avancées
  const saveCart = saveCartRef;

  const restoreCart = useCallback((): boolean => {
    if (cartHistory.length === 0) return false;
    
    const lastSave = cartHistory[cartHistory.length - 1];
    setItems(lastSave.items);
    
    toast({
      title: "Panier restauré",
      description: `Panier restauré du ${new Date(lastSave.savedAt).toLocaleDateString()}.`,
    });
    
    return true;
  }, [cartHistory]);

  const addToWishlist = useCallback((productId: string) => {
    setWishlistItems(prev => {
      if (prev.includes(productId)) return prev;
      return [...prev, productId];
    });
    
    toast({
      title: "Ajouté aux favoris",
      description: "Le produit a été ajouté à votre liste de souhaits.",
    });
  }, []);

  const removeFromWishlist = useCallback((productId: string) => {
    setWishlistItems(prev => prev.filter(id => id !== productId));
    
    toast({
      title: "Retiré des favoris",
      description: "Le produit a été retiré de votre liste de souhaits.",
    });
  }, []);

  const isInWishlist = useCallback((productId: string): boolean => {
    return wishlistItems.includes(productId);
  }, [wishlistItems]);

  const getCartStats = useCallback((): CartStats => {
    return cartStats;
  }, [cartStats]);

  const duplicateItem = useCallback((productId: string) => {
    const item = items.find(item => item.productId === productId);
    if (!item) return;

    updateQuantity(productId, item.quantity * 2);
    
    toast({
      title: "Quantité doublée",
      description: `La quantité de ${item.name} a été doublée.`,
    });
  }, [items]);

  const bulkUpdateQuantities = useCallback((updates: Record<string, number>) => {
    setItems(currentItems => 
      currentItems.map(item => {
        const newQuantity = updates[item.productId];
        if (newQuantity !== undefined) {
          return { ...item, quantity: newQuantity, lastModified: new Date().toISOString() };
        }
        return item;
      }).filter(item => item.quantity > 0)
    );
    
    toast({
      title: "Quantités mises à jour",
      description: "Les quantités ont été mises à jour en bloc.",
    });
  }, []);

  const getTaxAmount = useCallback((): number => {
    // TVA de 18% (taux standard en Afrique de l'Ouest)
    return getTotalPrice() * 0.18;
  }, [items]);

  const getShippingCost = useCallback((): number => {
    const total = getTotalPrice();
    // Livraison gratuite au-dessus de 50000 F CFA
    if (total >= 50000) return 0;
    // Frais de livraison basés sur le montant
    if (total >= 25000) return 2500;
    if (total >= 10000) return 5000;
    return 7500;
  }, [items]);

  const estimateDeliveryTime = useCallback((): string => {
    const totalItems = getTotalItems();
    if (totalItems === 0) return "N/A";
    if (totalItems <= 3) return "24-48h";
    if (totalItems <= 10) return "2-3 jours";
    return "3-5 jours";
  }, [items]);

  const cartValue = items.length === 0 ? "empty" : 
                   getTotalPrice() < 10000 ? "small" :
                   getTotalPrice() < 50000 ? "medium" : "large";

  const toggleAutoSave = useCallback(() => {
    setAutoSaveEnabled(prev => !prev);
    toast({
      title: autoSaveEnabled ? "Auto-sauvegarde désactivée" : "Auto-sauvegarde activée",
      description: autoSaveEnabled ? 
        "La sauvegarde automatique a été désactivée." : 
        "Votre panier sera maintenant sauvegardé automatiquement.",
    });
  }, [autoSaveEnabled]);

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
      
      // Nouvelles fonctionnalités
      saveCart,
      restoreCart,
      addToWishlist,
      removeFromWishlist,
      isInWishlist,
      wishlistItems,
      cartHistory,
      getCartStats,
      duplicateItem,
      bulkUpdateQuantities,
      getTaxAmount,
      getShippingCost,
      estimateDeliveryTime,
      cartValue,
      lastActivity,
      autoSaveEnabled,
      toggleAutoSave,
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