import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Store, MapPin, Star } from 'lucide-react';

interface Merchant {
  id: string;
  username: string;
  email: string;
  storeName?: string | null;
  storeDescription?: string | null;
  status: string;
  role: string;
}

interface MerchantCardProps {
  merchant: Merchant;
  productCount?: number;
}

export default function MerchantCard({ merchant, productCount = 0 }: MerchantCardProps) {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center space-x-3">
            <div className="bg-primary/10 p-2 rounded-lg">
              <Store className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">
                {merchant.storeName || merchant.username}
              </h4>
              <p className="text-sm text-gray-600">@{merchant.username}</p>
            </div>
          </div>
          <Badge 
            variant={merchant.status === 'approved' ? 'default' : 'secondary'}
          >
            {merchant.status === 'approved' ? 'Actif' : 'En attente'}
          </Badge>
        </div>

        {merchant.storeDescription && (
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
            {merchant.storeDescription}
          </p>
        )}

        <div className="flex items-center justify-between text-sm text-gray-500">
          <div className="flex items-center space-x-1">
            <Store className="w-4 h-4" />
            <span>{productCount} produit{productCount !== 1 ? 's' : ''}</span>
          </div>
          <div className="flex items-center space-x-1">
            <Star className="w-4 h-4" />
            <span>4.5</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}