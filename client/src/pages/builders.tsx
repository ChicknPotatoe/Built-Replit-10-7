import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Header } from "@/components/header";
import { BuilderCard } from "@/components/builder-card";
import BuilderMap from "@/components/builder-map-new";
import { Search, Map, List, Filter, SlidersHorizontal } from "lucide-react";
import { useLocation } from "wouter";

export default function Builders() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [sortBy, setSortBy] = useState("rating");
  const [showMap, setShowMap] = useState(false);
  const [radius, setRadius] = useState("25");
  const [maturityFilter, setMaturityFilter] = useState("all");

  // Get URL parameters
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    setSearchQuery(urlParams.get('search') || '');
    setLocationFilter(urlParams.get('location') || '');
  }, []);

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
      case 'rating':
        return (parseFloat(b.rating) || 0) - (parseFloat(a.rating) || 0);
      case 'price':
        return (parseFloat(a.hourlyRate) || 0) - (parseFloat(b.hourlyRate) || 0);
      case 'name':
        return a.businessName?.localeCompare(b.businessName || '') || 0;
      default:
        return 0;
    }
  }) : [];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral mb-2">Find Furniture Builders</h1>
          <p className="text-lg text-neutral-light">
            Discover skilled craftspeople in your area
          </p>
        </div>

        {/* Search and Filters */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="space-y-4">
              {/* Search Row */}
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <Input
                    placeholder="Search builders, specialties, or projects..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full"
                  />
                </div>
                <div className="flex-1">
                  <Input
                    placeholder="Enter location or zip code"
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                    className="w-full"
                  />
                </div>
                <Select value={radius} onValueChange={setRadius}>
                  <SelectTrigger className="w-full sm:w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5 miles</SelectItem>
                    <SelectItem value="10">10 miles</SelectItem>
                    <SelectItem value="25">25 miles</SelectItem>
                    <SelectItem value="50">50 miles</SelectItem>
                  </SelectContent>
                </Select>
                <Button onClick={handleSearch} className="bg-primary hover:bg-primary/90">
                  <Search className="h-4 w-4 mr-2" />
                  Search
                </Button>
              </div>

              {/* Filter Row */}
              <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                <div className="flex items-center gap-4">
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="rating">Top Rated</SelectItem>
                      <SelectItem value="price">Price: Low to High</SelectItem>
                      <SelectItem value="name">Name A-Z</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <Select value={maturityFilter} onValueChange={setMaturityFilter}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Levels</SelectItem>
                      <SelectItem value="Expert">Expert</SelectItem>
                      <SelectItem value="Professional">Professional</SelectItem>
                      <SelectItem value="Amateur">Amateur</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <Button variant="outline" onClick={handleClearFilters}>
                    <SlidersHorizontal className="h-4 w-4 mr-2" />
                    Clear Filters
                  </Button>
                </div>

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
          </CardContent>
        </Card>

        {/* Results */}
        <div className="mb-4">
          <p className="text-sm text-neutral-light">
            {builders?.length || 0} builders found
          </p>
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
