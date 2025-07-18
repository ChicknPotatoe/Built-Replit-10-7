import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, Table, Armchair, Bed, Sofa, Lamp, Bookmark, Home, DollarSign, Heart, ThumbsDown, ShoppingCart } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface FilterState {
  type: string;
  style: string;
  priceRange: string;
}

const furnitureTypes = [
  { id: "all", label: "All Types", icon: Home },
  { id: "tables", label: "Tables", icon: Table },
  { id: "chairs", label: "Chairs", icon: Armchair },
  { id: "beds", label: "Beds", icon: Bed },
  { id: "sofas", label: "Sofas", icon: Sofa },
  { id: "lighting", label: "Lighting", icon: Lamp },
  { id: "storage", label: "Storage", icon: Bookmark },
];

const furnitureStyles = [
  { id: "all", label: "All Styles" },
  { id: "modern", label: "Modern" },
  { id: "traditional", label: "Traditional" },
  { id: "rustic", label: "Rustic" },
  { id: "industrial", label: "Industrial" },
  { id: "scandinavian", label: "Scandinavian" },
  { id: "mid-century", label: "Mid-Century" },
];

const priceRanges = [
  { id: "all", label: "All Prices", icon: DollarSign },
  { id: "under-1000", label: "Under $1,000", icon: DollarSign },
  { id: "1000-2500", label: "$1,000 - $2,500", icon: DollarSign },
  { id: "2500-5000", label: "$2,500 - $5,000", icon: DollarSign },
  { id: "5000-10000", label: "$5,000 - $10,000", icon: DollarSign },
  { id: "over-10000", label: "$10,000+", icon: DollarSign },
];

const sampleFurniture = [
  {
    id: 1,
    type: "tables",
    style: "modern",
    priceRange: "2500-5000",
    title: "Modern Live Edge Dining Table",
    image: "https://images.unsplash.com/photo-1549497538-303791108f95?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80",
    builder: "Craftsman Studios",
    location: "Portland, OR",
    price: "$3,200"
  },
  {
    id: 2,
    type: "chairs",
    style: "scandinavian",
    priceRange: "under-1000",
    title: "Scandinavian Oak Dining Chair",
    image: "https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80",
    builder: "Nordic Design Co.",
    location: "Seattle, WA",
    price: "$650"
  },
  {
    id: 3,
    type: "beds",
    style: "rustic",
    priceRange: "1000-2500",
    title: "Rustic Reclaimed Wood Bed Frame",
    image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80",
    builder: "Barn Wood Creations",
    location: "Austin, TX",
    price: "$1,850"
  },
  {
    id: 4,
    type: "sofas",
    style: "mid-century",
    priceRange: "2500-5000",
    title: "Mid-Century Modern Sectional",
    image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80",
    builder: "Retro Furniture Co.",
    location: "Los Angeles, CA",
    price: "$4,200"
  },
  {
    id: 5,
    type: "lighting",
    style: "industrial",
    priceRange: "under-1000",
    title: "Industrial Pendant Light",
    image: "https://images.unsplash.com/photo-1524484485831-a92ffc0de03f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80",
    builder: "Urban Lighting Works",
    location: "Brooklyn, NY",
    price: "$420"
  },
  {
    id: 6,
    type: "storage",
    style: "traditional",
    priceRange: "1000-2500",
    title: "Traditional Oak Bookshelf",
    image: "https://images.unsplash.com/photo-1554995207-c18c203602cb?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80",
    builder: "Heritage Woodworking",
    location: "Nashville, TN",
    price: "$1,650"
  }
];

export function FurnitureExplorer() {
  const [filters, setFilters] = useState<FilterState>({
    type: "all",
    style: "all",
    priceRange: "all"
  });

  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const ratingMutation = useMutation({
    mutationFn: async ({ furnitureId, rating, furnitureData }: { furnitureId: string; rating: string; furnitureData: any }) => {
      return await apiRequest("POST", "/api/furniture-ratings", {
        furnitureId,
        furnitureType: "sample",
        rating,
        furnitureData
      });
    },
    onSuccess: (data, variables) => {
      toast({
        title: variables.rating === "like" ? "Liked!" : "Disliked",
        description: `We've noted your ${variables.rating} for this piece.`,
      });
      // Invalidate and refetch user preferences
      queryClient.invalidateQueries({ queryKey: ["/api/furniture-ratings"] });
    },
    onError: (error) => {
      toast({
        title: "Sign in to tell us your preferences or save your list",
        description: "We'll use your likes and dislikes to create better custom designs for you.",
        variant: "default",
      });
    },
  });

  const handleRating = (item: any, rating: "like" | "dislike") => {
    if (!isAuthenticated) {
      toast({
        title: "Sign in to tell us your preferences or save your list",
        description: "We'll use your likes and dislikes to create better custom designs for you.",
        variant: "default",
      });
      return;
    }

    ratingMutation.mutate({
      furnitureId: item.id.toString(),
      rating,
      furnitureData: {
        title: item.title,
        builder: item.builder,
        location: item.location,
        price: item.price,
        image: item.image,
        style: item.style,
        type: item.type,
      }
    });
  };

  const handleStartOrder = (item: any) => {
    if (!isAuthenticated) {
      toast({
        title: "Sign in to tell us your preferences or save your list",
        description: "We'll use your likes and dislikes to create better custom designs for you.",
        variant: "default",
      });
      return;
    }

    // Navigate to order creation with pre-filled data
    window.location.href = `/create-order?reference=${encodeURIComponent(JSON.stringify({
      title: item.title,
      builder: item.builder,
      image: item.image,
      style: item.style,
      type: item.type,
      description: `I'd like something similar to this ${item.title} from ${item.builder}.`
    }))}`;
  };

  const filteredFurniture = sampleFurniture.filter(item => {
    return (
      (filters.type === "all" || item.type === filters.type) &&
      (filters.style === "all" || item.style === filters.style) &&
      (filters.priceRange === "all" || item.priceRange === filters.priceRange)
    );
  });

  const handleFilterChange = (category: keyof FilterState, value: string) => {
    setFilters(prev => ({ ...prev, [category]: value }));
    setActiveDropdown(null);
  };

  const toggleDropdown = (dropdown: string) => {
    setActiveDropdown(activeDropdown === dropdown ? null : dropdown);
  };

  return (
    <div className="space-y-8">
      {/* Filter Menu - Peloton Style */}
      <div className="flex flex-wrap gap-4 justify-center">
        {/* Type Filter */}
        <div className="relative">
          <Button
            variant="outline"
            onClick={() => toggleDropdown("type")}
            className="flex items-center gap-2 px-4 py-2 rounded-full border-2 hover:border-primary/50"
          >
            {furnitureTypes.find(t => t.id === filters.type)?.label}
            <ChevronDown className="h-4 w-4" />
          </Button>
          {activeDropdown === "type" && (
            <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
              {furnitureTypes.map(type => {
                const IconComponent = type.icon;
                return (
                  <button
                    key={type.id}
                    onClick={() => handleFilterChange("type", type.id)}
                    className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center gap-3 first:rounded-t-lg last:rounded-b-lg"
                  >
                    <IconComponent className="h-4 w-4 text-primary" />
                    <span>{type.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Style Filter */}
        <div className="relative">
          <Button
            variant="outline"
            onClick={() => toggleDropdown("style")}
            className="flex items-center gap-2 px-4 py-2 rounded-full border-2 hover:border-primary/50"
          >
            {furnitureStyles.find(s => s.id === filters.style)?.label}
            <ChevronDown className="h-4 w-4" />
          </Button>
          {activeDropdown === "style" && (
            <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
              {furnitureStyles.map(style => (
                <button
                  key={style.id}
                  onClick={() => handleFilterChange("style", style.id)}
                  className="w-full px-4 py-3 text-left hover:bg-gray-50 first:rounded-t-lg last:rounded-b-lg"
                >
                  {style.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Price Filter */}
        <div className="relative">
          <Button
            variant="outline"
            onClick={() => toggleDropdown("price")}
            className="flex items-center gap-2 px-4 py-2 rounded-full border-2 hover:border-primary/50"
          >
            {priceRanges.find(p => p.id === filters.priceRange)?.label}
            <ChevronDown className="h-4 w-4" />
          </Button>
          {activeDropdown === "price" && (
            <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
              {priceRanges.map(range => {
                const IconComponent = range.icon;
                return (
                  <button
                    key={range.id}
                    onClick={() => handleFilterChange("priceRange", range.id)}
                    className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center gap-3 first:rounded-t-lg last:rounded-b-lg"
                  >
                    <IconComponent className="h-4 w-4 text-primary" />
                    <span>{range.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Results Count */}
      <div className="text-center">
        <p className="text-neutral-light">
          Showing {filteredFurniture.length} custom furniture pieces
        </p>
      </div>

      {/* Image Collage */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredFurniture.map(item => (
          <Card key={item.id} className="group cursor-pointer overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="relative">
              <img
                src={item.image}
                alt={item.title}
                className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
              />
              {/* Action buttons */}
              <div className="absolute bottom-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <Button
                  size="sm"
                  variant="secondary"
                  className="bg-white/90 hover:bg-white text-primary hover:text-primary/80 p-2"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleStartOrder(item);
                  }}
                  title="Start Order"
                >
                  <ShoppingCart className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  className="bg-white/90 hover:bg-white text-red-500 hover:text-red-600 p-2"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRating(item, "like");
                  }}
                  disabled={ratingMutation.isPending}
                  title="Like"
                >
                  <Heart className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  className="bg-white/90 hover:bg-white text-gray-500 hover:text-gray-600 p-2"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRating(item, "dislike");
                  }}
                  disabled={ratingMutation.isPending}
                  title="Dislike"
                >
                  <ThumbsDown className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <CardContent className="p-4">
              <h3 className="font-display text-lg text-neutral mb-2">{item.title}</h3>
              <p className="text-neutral-light text-sm mb-1">{item.builder}</p>
              <p className="text-neutral-light text-sm mb-1">{item.location}</p>
              <p className="text-neutral font-medium text-sm">{item.price}</p>
            </CardContent>
          </Card>
        ))}
      </div>


    </div>
  );
}