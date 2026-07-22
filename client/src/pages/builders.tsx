import { useState, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { UnifiedHeader } from "@/components/unified-header";
import { BuilderCard } from "@/components/builder-card";
import BuilderMap from "@/components/builder-map-new";
import { Search, Map, List, X } from "lucide-react";

const SPECIALTY_FILTERS = [
  "All", "Tables", "Seating", "Storage", "Beds", "Outdoor", "Kitchen", "Office",
];

export default function Builders({
  embedded = false,
  externalSearch = "",
}: { embedded?: boolean; externalSearch?: string } = {}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSpecialty, setActiveSpecialty] = useState("All");
  const [showMap, setShowMap] = useState(true);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    setSearchQuery(urlParams.get('search') || '');
  }, []);

  useEffect(() => {
    if (externalSearch) setSearchQuery(externalSearch);
  }, [externalSearch]);

  const { data: builders = [], isLoading } = useQuery({
    queryKey: ["/api/builders", searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      const response = await fetch(`/api/builders?${params}`);
      const data = await response.json();
      return Array.isArray(data) ? data : (data.builders || []);
    },
  });

  const filtered = useMemo(() => {
    if (activeSpecialty === "All") return builders;
    const term = activeSpecialty.toLowerCase();
    const synonyms: Record<string, string[]> = {
      tables: ["table", "desk", "dining", "coffee"],
      seating: ["chair", "sofa", "bench", "stool", "seat", "couch"],
      storage: ["shelf", "cabinet", "storage", "bookcase", "wardrobe", "dresser"],
      beds: ["bed", "headboard", "bedroom"],
      outdoor: ["outdoor", "patio", "garden"],
      kitchen: ["kitchen", "island", "butcher"],
      office: ["office", "desk", "workspace"],
    };
    const match = synonyms[term] || [term];
    return builders.filter((b: any) => {
      const bio = (b.bio || "").toLowerCase();
      const specialties = (b.specialties || []).join(" ").toLowerCase();
      return match.some(s => bio.includes(s) || specialties.includes(s));
    });
  }, [builders, activeSpecialty]);

  return (
    <div className={embedded ? "bg-white" : "min-h-screen bg-white"}>
      {!embedded && <UnifiedHeader />}

      {/* Sticky filter bar — matches browse-built style */}
      <div className={`${!embedded ? "sticky top-[80px]" : ""} z-20 bg-white/95 backdrop-blur-md border-b border-gray-100`}>
        {/* Search input */}
        <div className="flex items-center gap-2 px-4 pt-4 pb-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
            <input
              placeholder="Search builders, specialties, materials…"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-gray-50 text-sm rounded-full pl-9 pr-8 py-2 border border-gray-200 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <span className="text-xs text-gray-400 whitespace-nowrap">{filtered.length} found</span>
        </div>

        {/* Specialty chips */}
        <div className="flex gap-2 px-4 pb-3 overflow-x-auto scrollbar-none">
          {SPECIALTY_FILTERS.map(spec => (
            <button
              key={spec}
              onClick={() => setActiveSpecialty(spec)}
              className={`flex-shrink-0 text-xs px-3 py-1 rounded-full border transition-colors ${
                activeSpecialty === spec
                  ? 'bg-primary text-white border-primary font-medium'
                  : 'bg-transparent text-gray-500 border-gray-200 hover:border-gray-400'
              }`}
            >
              {spec}
            </button>
          ))}
        </div>

        {/* View toggle */}
        <div className="flex items-center justify-end px-4 pb-3 gap-2">
          <button
            onClick={() => setShowMap(false)}
            className={`flex items-center gap-1 text-xs px-3 py-1.5 rounded-full border transition-colors ${
              !showMap ? 'bg-neutral text-white border-neutral' : 'text-gray-500 border-gray-200 hover:border-gray-400'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            List
          </button>
          <button
            onClick={() => setShowMap(true)}
            className={`flex items-center gap-1 text-xs px-3 py-1.5 rounded-full border transition-colors ${
              showMap ? 'bg-neutral text-white border-neutral' : 'text-gray-500 border-gray-200 hover:border-gray-400'
            }`}
          >
            <Map className="h-3.5 w-3.5" />
            Map
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {!embedded && (
          <div className="mb-6">
            <h1 className="font-display text-2xl text-neutral mb-1">Find Furniture Builders</h1>
            <p className="text-sm text-gray-500">Discover skilled craftspeople in your area</p>
          </div>
        )}

        {showMap ? (
          <BuilderMap />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <div className="h-48 bg-gray-100 rounded-t-lg" />
                  <CardContent className="p-5 space-y-2">
                    <div className="h-4 bg-gray-100 rounded w-3/4" />
                    <div className="h-3 bg-gray-100 rounded w-1/2" />
                    <div className="h-3 bg-gray-100 rounded w-full" />
                  </CardContent>
                </Card>
              ))
            ) : filtered.length === 0 ? (
              <div className="col-span-full text-center py-20">
                <Search className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                <h3 className="text-base font-medium text-neutral mb-1">No builders found</h3>
                <p className="text-sm text-gray-400 mb-4">Try a different search or specialty</p>
                <Button variant="outline" size="sm" onClick={() => { setSearchQuery(""); setActiveSpecialty("All"); }}>
                  Clear filters
                </Button>
              </div>
            ) : (
              filtered.map((builder: any) => (
                <BuilderCard key={builder.id} builder={builder} />
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
