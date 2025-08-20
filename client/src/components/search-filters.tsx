import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, X, ChevronDown } from "lucide-react";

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

const categories = [
  "bio", "tech", "mode", "maison", "jeux", "livres",
  "alimentation", "beaute", "auto", "sante", "art", "bijoux",
  "agriculture", "textile", "artisanat"
];

const priceRanges = [
  { label: "Moins de 5 000 F CFA", min: 0, max: 5000 },
  { label: "5 000 - 15 000 F CFA", min: 5000, max: 15000 },
  { label: "15 000 - 50 000 F CFA", min: 15000, max: 50000 },
  { label: "50 000 - 100 000 F CFA", min: 50000, max: 100000 },
  { label: "Plus de 100 000 F CFA", min: 100000, max: Infinity },
];

export default function SearchFilters({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  priceRange,
  onPriceRangeChange,
  sortBy,
  onSortChange,
}: SearchFiltersProps) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [customPriceMin, setCustomPriceMin] = useState("");
  const [customPriceMax, setCustomPriceMax] = useState("");

  const activeFiltersCount = 
    (selectedCategory ? 1 : 0) + 
    (priceRange ? 1 : 0) +
    (searchQuery ? 1 : 0);

  const handleCustomPriceApply = () => {
    const min = parseFloat(customPriceMin) || 0;
    const max = parseFloat(customPriceMax) || Infinity;
    if (min <= max) {
      onPriceRangeChange({ min, max });
    }
  };

  const handleCategoryChange = (value: string) => {
    if (value === "all") {
      onCategoryChange("");
    } else {
      onCategoryChange(value);
    }
  };

  const clearAllFilters = () => {
    onSearchChange("");
    onCategoryChange("");
    onPriceRangeChange(null);
    onSortChange("newest");
    setCustomPriceMin("");
    setCustomPriceMax("");
  };

  return (
    <div className="space-y-4">
      {/* Barre de recherche principale */}
      <div className="relative">
        <Input
          type="text"
          placeholder="Rechercher des produits, marchands..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10 pr-4 py-3 text-lg"
        />
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
      </div>

      {/* Filtres avancés */}
      <div className="flex items-center gap-4">
        <Collapsible open={filtersOpen} onOpenChange={setFiltersOpen}>
          <CollapsibleTrigger asChild>
            <Button variant="outline" className="relative">
              <Filter className="w-4 h-4 mr-2" />
              Filtres
              {activeFiltersCount > 0 && (
                <Badge variant="secondary" className="ml-2 text-xs">
                  {activeFiltersCount}
                </Badge>
              )}
              <ChevronDown className="w-4 h-4 ml-2" />
            </Button>
          </CollapsibleTrigger>
          
          <CollapsibleContent className="absolute z-10 w-full max-w-4xl mt-2">
            <Card>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Catégorie */}
                  <div className="space-y-2">
                    <Label htmlFor="category">Catégorie</Label>
                    <Select value={selectedCategory || "all"} onValueChange={handleCategoryChange}>
                      <SelectTrigger id="category">
                        <SelectValue placeholder="Toutes catégories" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Toutes catégories</SelectItem>
                        {categories.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category.charAt(0).toUpperCase() + category.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Prix prédéfinis */}
                  <div className="space-y-2">
                    <Label>Gamme de prix</Label>
                    <div className="space-y-2">
                      {priceRanges.map((range, index) => (
                        <button
                          key={index}
                          onClick={() => onPriceRangeChange(range)}
                          className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                            priceRange?.min === range.min && priceRange?.max === range.max
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-gray-100 hover:bg-gray-200'
                          }`}
                        >
                          {range.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Prix personnalisé */}
                  <div className="space-y-2">
                    <Label>Prix personnalisé (F CFA)</Label>
                    <div className="space-y-2">
                      <Input
                        type="number"
                        placeholder="Prix minimum"
                        value={customPriceMin}
                        onChange={(e) => setCustomPriceMin(e.target.value)}
                      />
                      <Input
                        type="number"
                        placeholder="Prix maximum"
                        value={customPriceMax}
                        onChange={(e) => setCustomPriceMax(e.target.value)}
                      />
                      <Button
                        onClick={handleCustomPriceApply}
                        variant="outline"
                        size="sm"
                        className="w-full"
                      >
                        Appliquer
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex justify-between items-center mt-6 pt-4 border-t">
                  <Button
                    onClick={clearAllFilters}
                    variant="ghost"
                    size="sm"
                    className="text-red-600 hover:text-red-700"
                  >
                    <X className="w-4 h-4 mr-2" />
                    Effacer tout
                  </Button>
                  <Button onClick={() => setFiltersOpen(false)} size="sm">
                    Appliquer les filtres
                  </Button>
                </div>
              </CardContent>
            </Card>
          </CollapsibleContent>
        </Collapsible>

        {/* Tri */}
        <Select value={sortBy} onValueChange={onSortChange}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Trier par" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Plus récents</SelectItem>
            <SelectItem value="price-asc">Prix croissant</SelectItem>
            <SelectItem value="price-desc">Prix décroissant</SelectItem>
            <SelectItem value="name">Ordre alphabétique</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Filtres actifs */}
      {activeFiltersCount > 0 && (
        <div className="flex flex-wrap gap-2">
          {searchQuery && (
            <Badge variant="secondary" className="px-3 py-1">
              Recherche: "{searchQuery}"
              <button
                onClick={() => onSearchChange("")}
                className="ml-2 hover:text-red-600"
              >
                <X className="w-3 h-3" />
              </button>
            </Badge>
          )}
          
          {selectedCategory && (
            <Badge variant="secondary" className="px-3 py-1">
              Catégorie: {selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)}
              <button
                onClick={() => onCategoryChange("")}
                className="ml-2 hover:text-red-600"
              >
                <X className="w-3 h-3" />
              </button>
            </Badge>
          )}
          
          {priceRange && (
            <Badge variant="secondary" className="px-3 py-1">
              Prix: {priceRange.min.toLocaleString()} - {priceRange.max === Infinity ? "∞" : priceRange.max.toLocaleString()} F CFA
              <button
                onClick={() => onPriceRangeChange(null)}
                className="ml-2 hover:text-red-600"
              >
                <X className="w-3 h-3" />
              </button>
            </Badge>
          )}
        </div>
      )}
    </div>
  );
}