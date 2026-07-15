import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, SlidersHorizontal, Tag, MapPin, Calendar, Hammer, Package } from "lucide-react";

interface Piece {
  id: number;
  title: string;
  description: string;
  category: string;
  materials: string[];
  dimensions: string;
  finish: string;
  primaryImageUrl: string;
  imageUrls: string[];
  source: string;
  orderId: string;
  builderId: number;
  builderName: string;
  builderImage: string;
  ownerId: string;
  ownerName: string;
  inCatalog: boolean;
  catalogApproved: boolean;
  forSale: boolean;
  askingPrice: string;
  condition: string;
  yearBuilt: number;
  location: string;
  zipCode: string;
  status: string;
  createdAt: string;
}

const CATEGORIES = [
  { value: "all", label: "All Categories" },
  { value: "tables", label: "Tables" },
  { value: "seating", label: "Seating" },
  { value: "storage", label: "Storage" },
  { value: "beds", label: "Beds" },
  { value: "outdoor", label: "Outdoor" },
  { value: "kitchen", label: "Kitchen" },
  { value: "office", label: "Office" },
  { value: "other", label: "Other" },
];

const SOURCE_LABELS: Record<string, { label: string; color: string }> = {
  platform_order: { label: "Built on Platform", color: "bg-teal-50 text-teal-700 border-teal-200" },
  pre_platform:   { label: "Historic Build",    color: "bg-amber-50 text-amber-700 border-amber-200" },
  standalone:     { label: "Catalog Entry",     color: "bg-stone-50 text-stone-600 border-stone-200" },
};

function PieceCard({ piece }: { piece: Piece }) {
  const src = SOURCE_LABELS[piece.source] || SOURCE_LABELS.standalone;
  const img = piece.primaryImageUrl || piece.imageUrls?.[0];

  return (
    <Link href={`/pieces/${piece.id}`}>
      <div className="group cursor-pointer bg-white border border-stone-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow duration-200">
        <div className="aspect-[4/3] bg-stone-100 overflow-hidden relative">
          {img ? (
            <img
              src={img}
              alt={piece.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-stone-300">
              <Package size={40} />
              <span className="text-xs mt-2">No photo</span>
            </div>
          )}
          {piece.forSale && (
            <div className="absolute top-2 right-2 bg-teal-600 text-white text-xs font-medium px-2 py-0.5 rounded">
              For Sale
            </div>
          )}
        </div>

        <div className="p-4">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className="font-semibold text-stone-800 text-sm leading-snug line-clamp-2 flex-1">
              {piece.title}
            </h3>
            {piece.askingPrice && piece.forSale && (
              <span className="text-teal-700 font-semibold text-sm whitespace-nowrap">
                ${parseFloat(piece.askingPrice).toLocaleString()}
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-1 mb-2">
            <span className={`text-[10px] border rounded px-1.5 py-0.5 ${src.color}`}>
              {src.label}
            </span>
            {piece.category && (
              <span className="text-[10px] border rounded px-1.5 py-0.5 bg-stone-50 text-stone-500 border-stone-200 capitalize">
                {piece.category}
              </span>
            )}
          </div>

          {piece.description && (
            <p className="text-stone-500 text-xs line-clamp-2 mb-2">{piece.description}</p>
          )}

          <div className="flex items-center gap-3 text-xs text-stone-400">
            {piece.builderName && (
              <span className="flex items-center gap-1">
                <Hammer size={10} />
                {piece.builderName}
              </span>
            )}
            {piece.yearBuilt && (
              <span className="flex items-center gap-1">
                <Calendar size={10} />
                {piece.yearBuilt}
              </span>
            )}
            {(piece.location || piece.zipCode) && (
              <span className="flex items-center gap-1">
                <MapPin size={10} />
                {piece.location || piece.zipCode}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

function PieceSkeleton() {
  return (
    <div className="bg-white border border-stone-200 rounded-lg overflow-hidden">
      <Skeleton className="aspect-[4/3] w-full" />
      <div className="p-4 space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-3 w-full" />
      </div>
    </div>
  );
}

export default function PiecesCatalog() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [showForSale, setShowForSale] = useState(false);

  const params = new URLSearchParams();
  if (category && category !== "all") params.set("category", category);
  if (showForSale) params.set("forSale", "true");
  params.set("catalogOnly", "true");

  const { data: pieces = [], isLoading } = useQuery<Piece[]>({
    queryKey: ["/api/pieces", category, showForSale],
    queryFn: () => fetch(`/api/pieces?${params.toString()}`).then(r => r.json()),
  });

  const filtered = search.trim()
    ? pieces.filter(p =>
        p.title?.toLowerCase().includes(search.toLowerCase()) ||
        p.description?.toLowerCase().includes(search.toLowerCase()) ||
        p.builderName?.toLowerCase().includes(search.toLowerCase()) ||
        p.materials?.some(m => m.toLowerCase().includes(search.toLowerCase()))
      )
    : pieces;

  const forSaleCount = pieces.filter(p => p.forSale).length;

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <div className="bg-white border-b border-stone-200 py-10">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h1 className="font-playfair text-3xl text-stone-800 mb-2">The Catalog</h1>
          <p className="text-stone-500 text-sm max-w-md mx-auto">
            Every piece built on or through this platform — from custom commissions to historic craftsmanship.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border-b border-stone-100 py-3 sticky top-0 z-10 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <Input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search pieces..."
              className="pl-8 h-8 text-sm border-stone-200"
            />
          </div>

          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="h-8 text-sm w-44 border-stone-200">
              <SlidersHorizontal size={12} className="mr-1 text-stone-400" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map(c => (
                <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            variant={showForSale ? "default" : "outline"}
            size="sm"
            className={`h-8 text-xs ${showForSale ? "bg-teal-600 hover:bg-teal-700 border-teal-600" : "border-stone-200 text-stone-600"}`}
            onClick={() => setShowForSale(v => !v)}
          >
            <Tag size={11} className="mr-1" />
            For Sale{forSaleCount > 0 ? ` (${forSaleCount})` : ""}
          </Button>

          <span className="text-xs text-stone-400 ml-auto">
            {isLoading ? "Loading…" : `${filtered.length} piece${filtered.length !== 1 ? "s" : ""}`}
          </span>
        </div>
      </div>

      {/* Grid */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => <PieceSkeleton key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <Package size={40} className="mx-auto text-stone-300 mb-4" />
            <p className="text-stone-500 text-sm">No pieces found.</p>
            {search && (
              <button
                onClick={() => setSearch("")}
                className="mt-2 text-teal-600 text-xs underline"
              >
                Clear search
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filtered.map(piece => (
              <PieceCard key={piece.id} piece={piece} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
