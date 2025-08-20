import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, X } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const categories = [
  "bio", "tech", "mode", "maison", "jeux", "livres",
  "alimentation", "beaute", "auto", "sante", "art", "bijoux",
  "agriculture", "textile", "artisanat"
];

const priceRanges = [
  { label: "Moins de 5 000 F CFA", min: 0, max: 5000 },
  { label: "5 000 - 25 000 F CFA", min: 5000, max: 25000 },
  { label: "25 000 - 50 000 F CFA", min: 25000, max: 50000 },
  { label: "50 000 - 100 000 F CFA", min: 50000, max: 100000 },
  { label: "Plus de 100 000 F CFA", min: 100000, max: Infinity },
];

interface SearchFiltersProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  priceRange: { min: number; max: number } | null;
  onPriceRangeChange: (range: { min: number; max: number } | null) => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
}

export default function SearchFilters({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  priceRange,
  onPriceRangeChange,
  sortBy,
  onSortChange
}: SearchFiltersProps) {
  const [isOpen, setIsOpen] = useState(false);

  const clearFilters = () => {
    onSearchChange("");
    onCategoryChange("");
    onPriceRangeChange(null);
    onSortChange("newest");
  };

  const activeFiltersCount = [
    selectedCategory,
    priceRange,
    sortBy !== "newest"
  ].filter(Boolean).length;

  return (
    <div className="space-y-4">
      {/* Barre de recherche principale */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
        <Input
          type="text"
          placeholder="Rechercher des produits, marchands..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10 pr-12"
        />
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="absolute right-2 top-1/2 transform -translate-y-1/2"
            >
              <Filter className="w-4 h-4 mr-1" />
              Filtres
              {activeFiltersCount > 0 && (
                <Badge variant="secondary" className="ml-1 text-xs">
                  {activeFiltersCount}
                </Badge>
              )}
            </Button>
          </SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Filtres de recherche</SheetTitle>
              <SheetDescription>
                Affinez votre recherche avec ces filtres
              </SheetDescription>
            </SheetHeader>

            <div className="space-y-6 mt-6">
              {/* Catégorie */}
              <div>
                <label className="text-sm font-medium mb-2 block">Catégorie</label>
                <Select value={selectedCategory} onValueChange={onCategoryChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Toutes les catégories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Toutes les catégories</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Gamme de prix */}
              <div>
                <label className="text-sm font-medium mb-2 block">Gamme de prix</label>
                <Select 
                  value={priceRange ? `${priceRange.min}-${priceRange.max}` : ""} 
                  onValueChange={(value) => {
                    if (!value) {
                      onPriceRangeChange(null);
                      return;
                    }
                    const range = priceRanges.find(r => `${r.min}-${r.max}` === value);
                    if (range) {
                      onPriceRangeChange({ min: range.min, max: range.max });
                    }
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Tous les prix" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Tous les prix</SelectItem>
                    {priceRanges.map((range) => (
                      <SelectItem key={`${range.min}-${range.max}`} value={`${range.min}-${range.max}`}>
                        {range.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Tri */}
              <div>
                <label className="text-sm font-medium mb-2 block">Trier par</label>
                <Select value={sortBy} onValueChange={onSortChange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Plus récents</SelectItem>
                    <SelectItem value="price-asc">Prix croissant</SelectItem>
                    <SelectItem value="price-desc">Prix décroissant</SelectItem>
                    <SelectItem value="name">Nom (A-Z)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-4">
                <Button 
                  variant="outline" 
                  onClick={clearFilters}
                  className="flex-1"
                >
                  <X className="w-4 h-4 mr-1" />
                  Effacer
                </Button>
                <Button onClick={() => setIsOpen(false)} className="flex-1">
                  Appliquer
                </Button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Filtres actifs */}
      {(selectedCategory || priceRange || sortBy !== "newest") && (
        <div className="flex flex-wrap gap-2">
          {selectedCategory && (
            <Badge variant="secondary" className="flex items-center gap-1">
              {selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)}
              <Button
                variant="ghost"
                size="sm"
                className="h-auto p-0 ml-1"
                onClick={() => onCategoryChange("")}
              >
                <X className="w-3 h-3" />
              </Button>
            </Badge>
          )}
          {priceRange && (
            <Badge variant="secondary" className="flex items-center gap-1">
              {priceRanges.find(r => r.min === priceRange.min && r.max === priceRange.max)?.label}
              <Button
                variant="ghost"
                size="sm"
                className="h-auto p-0 ml-1"
                onClick={() => onPriceRangeChange(null)}
              >
                <X className="w-3 h-3" />
              </Button>
            </Badge>
          )}
          {sortBy !== "newest" && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Tri: {sortBy === "price-asc" ? "Prix ↑" : sortBy === "price-desc" ? "Prix ↓" : "Nom"}
              <Button
                variant="ghost"
                size="sm"
                className="h-auto p-0 ml-1"
                onClick={() => onSortChange("newest")}
              >
                <X className="w-3 h-3" />
              </Button>
            </Badge>
          )}
        </div>
      )}
    </div>
  );
}