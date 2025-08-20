import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { ProductWithMerchant } from "@shared/schema";
import Navbar from "@/components/navbar";
import ProductCard from "@/components/product-card";
import MerchantCard from "@/components/merchant-card";
import CartSidebar from "@/components/cart-sidebar";
import SearchFilters from "@/components/search-filters";
import { ProductGridSkeleton } from "@/components/product-skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Leaf, Laptop, Shirt, Home, Gamepad2, Book, MapPin, Shield, CheckCircle, UtensilsCrossed, Sparkles, Car, Heart, Palette, Gem } from "lucide-react";

interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  merchantId: string;
  merchantName: string;
  imageUrl?: string;
}

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [priceRange, setPriceRange] = useState<{ min: number; max: number } | null>(null);
  const [sortBy, setSortBy] = useState("newest");
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  const { data: products = [], isLoading } = useQuery<ProductWithMerchant[]>({
    queryKey: ["/api/products"],
  });

  const filteredAndSortedProducts = useMemo(() => {
    let filtered = products.filter(product => {
      // Recherche textuelle
      const matchesSearch = !searchQuery || (
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.merchant.storeName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.merchant.username.toLowerCase().includes(searchQuery.toLowerCase())
      );

      // Filtre par catégorie
      const matchesCategory = !selectedCategory || 
        product.category?.toLowerCase() === selectedCategory.toLowerCase();

      // Filtre par prix
      const price = parseFloat(product.price);
      const matchesPrice = !priceRange || 
        (price >= priceRange.min && (priceRange.max === Infinity || price <= priceRange.max));

      return matchesSearch && matchesCategory && matchesPrice;
    });

    // Tri des résultats
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "price-asc":
          return parseFloat(a.price) - parseFloat(b.price);
        case "price-desc":
          return parseFloat(b.price) - parseFloat(a.price);
        case "name":
          return a.name.localeCompare(b.name, 'fr');
        case "newest":
        default:
          const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return dateB - dateA;
      }
    });

    return filtered;
  }, [products, searchQuery, selectedCategory, priceRange, sortBy]);

  const featuredMerchants = products.reduce((acc, product) => {
    const merchant = product.merchant;
    const existingMerchant = acc.find(m => m.id === merchant.id);
    if (!existingMerchant) {
      const productCount = products.filter(p => p.merchantId === merchant.id).length;
      acc.push({
        ...merchant,
        productCount,
        rating: 4.8, // Mock rating
      });
    }
    return acc;
  }, [] as any[]);

  const addToCart = (product: ProductWithMerchant) => {
    // Check if cart has items from different merchant
    if (cartItems.length > 0 && cartItems[0].merchantId !== product.merchantId) {
      alert("Vous ne pouvez commander que des produits d'un seul marchand à la fois.");
      return;
    }

    const existingItem = cartItems.find(item => item.productId === product.id);
    
    if (existingItem) {
      setCartItems(items => 
        items.map(item => 
          item.productId === product.id 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setCartItems(items => [...items, {
        productId: product.id,
        name: product.name,
        price: Number(product.price),
        quantity: 1,
        merchantId: product.merchantId,
        merchantName: product.merchant.storeName || product.merchant.username,
        image: product.imageUrl || undefined,
      }]);
    }

    setCartOpen(true);
  };

  const cartTotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const categories = [
    { name: "Bio", icon: Leaf, bgColor: "bg-green-100", textColor: "text-green-600" },
    { name: "Tech", icon: Laptop, bgColor: "bg-blue-100", textColor: "text-blue-600" },
    { name: "Mode", icon: Shirt, bgColor: "bg-purple-100", textColor: "text-purple-600" },
    { name: "Maison", icon: Home, bgColor: "bg-orange-100", textColor: "text-orange-600" },
    { name: "Jeux", icon: Gamepad2, bgColor: "bg-red-100", textColor: "text-red-600" },
    { name: "Livres", icon: Book, bgColor: "bg-indigo-100", textColor: "text-indigo-600" },
    { name: "Alimentation", icon: UtensilsCrossed, bgColor: "bg-amber-100", textColor: "text-amber-600" },
    { name: "Beauté", icon: Sparkles, bgColor: "bg-pink-100", textColor: "text-pink-600" },
    { name: "Auto", icon: Car, bgColor: "bg-slate-100", textColor: "text-slate-600" },
    { name: "Santé", icon: Heart, bgColor: "bg-rose-100", textColor: "text-rose-600" },
    { name: "Art", icon: Palette, bgColor: "bg-violet-100", textColor: "text-violet-600" },
    { name: "Bijoux", icon: Gem, bgColor: "bg-yellow-100", textColor: "text-yellow-600" },
    { name: "Agriculture", icon: Leaf, bgColor: "bg-emerald-100", textColor: "text-emerald-600" },
    { name: "Textile", icon: Shirt, bgColor: "bg-cyan-100", textColor: "text-cyan-600" },
    { name: "Artisanat", icon: Palette, bgColor: "bg-teal-100", textColor: "text-teal-600" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar 
        cartItemCount={cartCount} 
        onCartClick={() => setCartOpen(!cartOpen)}
      />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <section className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent py-16 mb-12">
          <div className="max-w-6xl mx-auto px-4">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">
                Supermarché Local
              </h1>
              <p className="text-xl text-gray-600 mb-8">
                Découvrez les meilleurs produits de marchands locaux
              </p>
              <div className="max-w-2xl mx-auto">
                <SearchFilters
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  selectedCategory={selectedCategory}
                  onCategoryChange={setSelectedCategory}
                  priceRange={priceRange}
                  onPriceRangeChange={setPriceRange}
                  sortBy={sortBy}
                  onSortChange={setSortBy}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Featured Merchants */}
        {featuredMerchants.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-900">Marchands Populaires</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredMerchants.slice(0, 4).map((merchant) => (
                <MerchantCard 
                  key={merchant.id} 
                  merchant={merchant} 
                  productCount={merchant.productCount}
                />
              ))}
            </div>
          </section>
        )}

        {/* Product Categories */}
        <section className="mb-12">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">Catégories Populaires</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((category) => {
              const Icon = category.icon;
              return (
                <button
                  key={category.name}
                  onClick={() => setSelectedCategory(category.name.toLowerCase())}
                  className="text-center hover:scale-105 transition-transform"
                >
                  <div className={`${category.bgColor} rounded-full w-16 h-16 mx-auto mb-3 flex items-center justify-center`}>
                    <Icon className={`${category.textColor} w-6 h-6`} />
                  </div>
                  <span className="text-sm font-medium text-gray-700">{category.name}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Featured Products */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-gray-900">
              {searchQuery || selectedCategory || priceRange ? 
                `Résultats (${filteredAndSortedProducts.length})` : 
                "Produits en Vedette"
              }
            </h3>
            <div className="text-sm text-gray-500">
              {sortBy === "newest" && "Plus récents"}
              {sortBy === "price-asc" && "Prix croissant"}
              {sortBy === "price-desc" && "Prix décroissant"}
              {sortBy === "name" && "Ordre alphabétique"}
            </div>
          </div>
          
          {isLoading ? (
            <ProductGridSkeleton count={8} />
          ) : filteredAndSortedProducts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">
                {(searchQuery || selectedCategory || priceRange) ? 
                  "Aucun produit trouvé pour vos critères de recherche." : 
                  "Aucun produit disponible pour le moment."
                }
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredAndSortedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={() => addToCart(product)}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <CartSidebar
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={(productId, quantity) => {
          if (quantity <= 0) {
            setCartItems(items => items.filter(item => item.productId !== productId));
          } else {
            setCartItems(items => 
              items.map(item => 
                item.productId === productId ? { ...item, quantity } : item
              )
            );
          }
        }}
        onRemoveItem={(productId) => {
          setCartItems(items => items.filter(item => item.productId !== productId));
        }}
        onClearCart={() => {
          setCartItems([]);
        }}
      />

      {/* Footer */}
      <footer className="bg-gray-900 text-white mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4">SUPERMARCHE</h3>
              <p className="text-gray-400 mb-4">La marketplace qui connecte les marchands locaux avec leurs clients.</p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Pour les Clients</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white">Comment ça marche</a></li>
                <li><a href="#" className="hover:text-white">Livraison</a></li>
                <li><a href="#" className="hover:text-white">Support</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Pour les Marchands</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white">Devenir Marchand</a></li>
                <li><a href="#" className="hover:text-white">Tarifs</a></li>
                <li><a href="#" className="hover:text-white">Ressources</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Entreprise</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white">À propos</a></li>
                <li><a href="#" className="hover:text-white">Carrières</a></li>
                <li><a href="#" className="hover:text-white">Presse</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 SUPERMARCHE. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
