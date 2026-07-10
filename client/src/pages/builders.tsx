import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Header } from "@/components/header";
import { AdvancedSearch } from "@/components/advanced-search";
import { BuilderCard } from "@/components/builder-card";
import BuilderMap from "@/components/builder-map-new";
import { Search, Map, List, Filter, SlidersHorizontal } from "lucide-react";
import { useLocation } from "wouter";

export default function Builders({
  embedded = false,
  externalSearch = "",
}: { embedded?: boolean; externalSearch?: string } = {}) {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [showMap, setShowMap] = useState(true);
  const [radius, setRadius] = useState("25");
  const [maturityFilter, setMaturityFilter] = useState("all");

  // Get URL parameters
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    setSearchQuery(urlParams.get('search') || '');
    setLocationFilter(urlParams.get('location') || '');
  }, []);

  // Sync external search query from parent (Explore page unified search)
  useEffect(() => {
    if (externalSearch) setSearchQuery(externalSearch);
  }, [externalSearch]);

  const { data: builders, isLoading, refetch } = useQuery({
    queryKey: ["/api/builders", searchQuery, locationFilter, radius, maturityFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (locationFilter) params.append('location', locationFilter);
      if (radius) params.append('radius', radius);
      if (maturityFilter && maturityFilter !== 'all') params.append('maturity', maturityFilter);
      
      const response = await fetch(`/api/builders?${params}`);
      return response.json();
    },
  });

  const handleSearch = () => {
    refetch();
  };

  const handleClearFilters = () => {
    setSearchQuery("");
    setLocationFilter("");
    setSortBy("rating");
    setRadius("25");
    setMaturityFilter("all");
  };

  const sortedBuilders = builders ? [...builders].sort((a, b) => {
    switch (sortBy) {
      case 'price':
        return (parseFloat(a.hourlyRate) || 0) - (parseFloat(b.hourlyRate) || 0);
      case 'reviews':
        return (b.reviewCount || 0) - (a.reviewCount || 0);
      case 'name':
      default:
        return (a.businessName || '').localeCompare(b.businessName || '');
    }
  }) : [];

  return (
    <div className={embedded ? "bg-background" : "min-h-screen bg-background"}>
      {!embedded && <Header />}
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral mb-2">Find Furniture Builders</h1>
          <p className="text-lg text-neutral-light">
            Discover skilled craftspeople in your area
          </p>
        </div>

        {/* Advanced Search */}
        <div className="mb-8">
          <AdvancedSearch
            onSearch={(params) => {
              setSearchQuery(params.query || '');
              setLocationFilter(params.location || '');
              setRadius(params.radius || '25');
              setMaturityFilter(params.maturity || 'all');
              setSortBy(params.sortBy || 'rating');
              refetch();
            }}
            searchTypes={['builders', 'specialties', 'materials']}
            additionalFilters={[
              {
                key: 'maturity',
                label: 'Experience Level',
                type: 'select',
                options: [
                  { value: 'all', label: 'All Levels' },
                  { value: 'Expert', label: 'Expert' },
                  { value: 'Professional', label: 'Professional' },
                  { value: 'Amateur', label: 'Amateur' }
                ]
              }
            ]}
          />
          
          <div className="flex items-center justify-between mt-4">
            <p className="text-sm text-neutral-light">
              {builders?.length || 0} builders found
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant={!showMap ? "default" : "outline"}
                onClick={() => setShowMap(false)}
                size="sm"
              >
                <List className="h-4 w-4 mr-1" />
                List
              </Button>
              <Button
                variant={showMap ? "default" : "outline"}
                onClick={() => setShowMap(true)}
                size="sm"
              >
                <Map className="h-4 w-4 mr-1" />
                Map
              </Button>
            </div>
          </div>
        </div>



        {/* Content */}
        {showMap ? (
          <BuilderMap />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoading ? (
              // Loading skeleton
              Array.from({ length: 6 }).map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <div className="h-48 bg-gray-200 rounded-t-lg"></div>
                  <CardContent className="p-6">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2 mb-4"></div>
                    <div className="h-3 bg-gray-200 rounded w-full mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                  </CardContent>
                </Card>
              ))
            ) : sortedBuilders.length === 0 ? (
              <div className="col-span-full">
                <Card>
                  <CardContent className="p-12 text-center">
                    <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-neutral mb-2">No builders found</h3>
                    <p className="text-neutral-light mb-4">
                      Try adjusting your search criteria or expanding your search radius
                    </p>
                    <Button variant="outline" onClick={handleClearFilters}>
                      Clear Filters
                    </Button>
                  </CardContent>
                </Card>
              </div>
            ) : (
              sortedBuilders.map((builder) => (
                <BuilderCard key={builder.id} builder={builder} />
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
