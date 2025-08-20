import { Badge } from "@/components/ui/badge";
import { 
  Leaf, Laptop, Shirt, Home, Gamepad2, Book, 
  UtensilsCrossed, Sparkles, Car, Heart, Palette, Gem 
} from "lucide-react";

const categoryConfig = {
  bio: { 
    label: "Bio", 
    icon: Leaf, 
    className: "bg-green-100 text-green-700 border-green-200" 
  },
  tech: { 
    label: "Tech", 
    icon: Laptop, 
    className: "bg-blue-100 text-blue-700 border-blue-200" 
  },
  mode: { 
    label: "Mode", 
    icon: Shirt, 
    className: "bg-purple-100 text-purple-700 border-purple-200" 
  },
  maison: { 
    label: "Maison", 
    icon: Home, 
    className: "bg-orange-100 text-orange-700 border-orange-200" 
  },
  jeux: { 
    label: "Jeux", 
    icon: Gamepad2, 
    className: "bg-red-100 text-red-700 border-red-200" 
  },
  livres: { 
    label: "Livres", 
    icon: Book, 
    className: "bg-indigo-100 text-indigo-700 border-indigo-200" 
  },
  alimentation: { 
    label: "Alimentation", 
    icon: UtensilsCrossed, 
    className: "bg-amber-100 text-amber-700 border-amber-200" 
  },
  beaute: { 
    label: "Beauté", 
    icon: Sparkles, 
    className: "bg-pink-100 text-pink-700 border-pink-200" 
  },
  auto: { 
    label: "Auto", 
    icon: Car, 
    className: "bg-slate-100 text-slate-700 border-slate-200" 
  },
  sante: { 
    label: "Santé", 
    icon: Heart, 
    className: "bg-rose-100 text-rose-700 border-rose-200" 
  },
  art: { 
    label: "Art", 
    icon: Palette, 
    className: "bg-violet-100 text-violet-700 border-violet-200" 
  },
  bijoux: { 
    label: "Bijoux", 
    icon: Gem, 
    className: "bg-yellow-100 text-yellow-700 border-yellow-200" 
  },
  agriculture: { 
    label: "Agriculture", 
    icon: Leaf, 
    className: "bg-emerald-100 text-emerald-700 border-emerald-200" 
  },
  textile: { 
    label: "Textile", 
    icon: Shirt, 
    className: "bg-cyan-100 text-cyan-700 border-cyan-200" 
  },
  artisanat: { 
    label: "Artisanat", 
    icon: Palette, 
    className: "bg-teal-100 text-teal-700 border-teal-200" 
  },
};

interface CategoryBadgeProps {
  category: string;
  showIcon?: boolean;
  variant?: "default" | "secondary" | "outline";
}

export function CategoryBadge({ 
  category, 
  showIcon = false, 
  variant = "outline" 
}: CategoryBadgeProps) {
  const config = categoryConfig[category as keyof typeof categoryConfig];
  
  if (!config) {
    return (
      <Badge variant={variant} className="capitalize">
        {category}
      </Badge>
    );
  }

  const Icon = config.icon;

  return (
    <Badge 
      variant={variant}
      className={`${config.className} font-medium`}
    >
      {showIcon && <Icon className="w-3 h-3 mr-1" />}
      {config.label}
    </Badge>
  );
}

export const categories = Object.keys(categoryConfig);
export const getCategoryConfig = (category: string) => 
  categoryConfig[category as keyof typeof categoryConfig];