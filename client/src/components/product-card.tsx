import { ProductWithMerchant } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ShoppingCart } from "lucide-react";
import { formatPrice } from "@/lib/currency";

interface ProductCardProps {
  product: ProductWithMerchant;
  onAddToCart: () => void;
}

export default function ProductCard({ product, onAddToCart }: ProductCardProps) {
  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow">
      <div className="aspect-square overflow-hidden">
        {product.imageUrl ? (
          <img 
            src={product.imageUrl} 
            alt={product.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
            <span className="text-gray-500 text-sm">Pas d'image</span>
          </div>
        )}
      </div>
      
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <Badge variant="secondary" className="text-xs">
            {product.merchant.storeName || product.merchant.username}
          </Badge>
          {product.category && (
            <span className="text-xs text-gray-500 capitalize">{product.category}</span>
          )}
        </div>
        
        <h4 className="font-semibold text-gray-900 mb-1 line-clamp-1">{product.name}</h4>
        
        {product.description && (
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">{product.description}</p>
        )}
        
        <div className="flex items-center justify-between">
          <span className="text-lg font-bold text-primary">{formatPrice(product.price)}</span>
          <Button size="sm" onClick={onAddToCart}>
            <ShoppingCart className="w-4 h-4 mr-1" />
            Ajouter
          </Button>
        </div>
        
        {product.stock !== undefined && product.stock !== null && product.stock < 10 && (
          <p className="text-xs text-orange-600 mt-2">
            {product.stock === 0 ? "Rupture de stock" : `Plus que ${product.stock} en stock`}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
