import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { UnifiedHeader } from "@/components/unified-header";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { MapPin, Search, Filter, Heart, MessageSquare, Truck, Package } from "lucide-react";
import { Link, useLocation } from "wouter";
import { MarketplaceListing } from "@shared/schema";

export default function MarketplaceBrowse() {
  const [location] = useLocation();
  const { toast } = useToast();
  
  // Extract zip code from URL query params
  const urlParams = new URLSearchParams(window.location.search);
  const initialZipCode = urlParams.get('zipCode') || '';
  
  const [zipCode, setZipCode] = useState(initialZipCode);
  const [category, setCategory] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');

  const { data: listings, isLoading, error } = useQuery({
    queryKey: ["/api/marketplace/listings", { zipCode, category }],
    queryFn: () => apiRequest("GET", `/api/marketplace/listings?zipCode=${zipCode}&category=${category}`),
    enabled: !!zipCode,
  });

  const categories = [
    'All',
    'Tables',
    'Chairs', 
    'Cabinets',
    'Shelving',
    'Beds',
    'Desks',
    'Storage',
    'Other'
  ];

  const filteredListings = listings?.filter((listing: MarketplaceListing) => {
    if (!searchTerm) return true;
    return listing.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
           listing.description?.toLowerCase().includes(searchTerm.toLowerCase());
  }) || [];

  const handleInquiry = async (listingId: number) => {
    try {
      await apiRequest("POST", "/api/marketplace/inquiries", {
        listingId,
        message: "Hi, I'm interested in this piece. Is it still available?",
        sellerId: listings?.find((l: MarketplaceListing) => l.id === listingId)?.sellerId
      });
      
      toast({
        title: "Inquiry Sent",
        description: "The seller will be notified of your interest.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send inquiry. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <UnifiedHeader />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-display text-neutral mb-4">Already Built Furniture</h1>
          <p className="text-xl text-neutral-light">
            Discover handcrafted pieces ready for purchase near {zipCode || 'you'}
          </p>
        </div>

        {/* Filters and Search */}
        <div className="mb-8 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-neutral mb-2">
                <MapPin className="h-4 w-4 inline mr-1" />
                Location
              </label>
              <Input
                type="text"
                value={zipCode}
                onChange={(e) => setZipCode(e.target.value)}
                placeholder="Enter zip code"
                className="h-10"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-neutral mb-2">
                <Filter className="h-4 w-4 inline mr-1" />
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value === 'All' ? '' : e.target.value)}
                className="w-full h-10 px-3 rounded-md border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat === 'All' ? '' : cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-neutral mb-2">
                <Search className="h-4 w-4 inline mr-1" />
                Search
              </label>
              <Input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search furniture pieces..."
                className="h-10"
              />
            </div>
          </div>
        </div>

        {/* Results */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin h-12 w-12 border-4 border-primary border-t-transparent rounded-full" />
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-red-500">Failed to load listings. Please try again.</p>
          </div>
        ) : !zipCode ? (
          <div className="text-center py-12">
            <MapPin className="h-16 w-16 text-neutral-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-neutral mb-2">Enter your zip code</h3>
            <p className="text-neutral-light">We'll show you furniture available in your area</p>
          </div>
        ) : filteredListings.length === 0 ? (
          <div className="text-center py-12">
            <Package className="h-16 w-16 text-neutral-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-neutral mb-2">No listings found</h3>
            <p className="text-neutral-light">Try adjusting your location or search filters</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredListings.map((listing: MarketplaceListing) => (
              <Card key={listing.id} className="border border-gray-200 hover:shadow-lg transition-shadow">
                <CardContent className="p-0">
                  {listing.imageUrls && listing.imageUrls.length > 0 ? (
                    <div className="aspect-[4/3] overflow-hidden rounded-t-lg">
                      <img
                        src={listing.imageUrls[0]}
                        alt={listing.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="aspect-[4/3] bg-gray-100 rounded-t-lg flex items-center justify-center">
                      <Package className="h-12 w-12 text-gray-400" />
                    </div>
                  )}
                  
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-neutral text-lg">{listing.title}</h3>
                      <div className="text-right">
                        <p className="text-lg font-bold text-primary">${listing.askingPrice}</p>
                        {listing.originalPrice && (
                          <p className="text-sm text-neutral-light line-through">
                            Originally ${listing.originalPrice}
                          </p>
                        )}
                      </div>
                    </div>
                    
                    {listing.category && (
                      <Badge variant="outline" className="mb-2">
                        {listing.category}
                      </Badge>
                    )}
                    
                    <p className="text-neutral-light text-sm mb-3 line-clamp-2">
                      {listing.description}
                    </p>
                    
                    <div className="flex items-center text-sm text-neutral-light mb-3">
                      <MapPin className="h-4 w-4 mr-1" />
                      {listing.zipCode}
                    </div>

                    <div className="flex items-center justify-between text-sm text-neutral-light mb-4">
                      <div className="flex items-center">
                        <Truck className="h-4 w-4 mr-1" />
                        {listing.deliveryOptions?.includes('delivery') ? 'Delivery available' : 'Pick up only'}
                      </div>
                      <div>
                        Built {new Date(listing.createdAt).getFullYear()}
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleInquiry(listing.id)}
                        size="sm"
                        className="flex-1"
                      >
                        <MessageSquare className="h-4 w-4 mr-1" />
                        Inquire
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="px-3"
                      >
                        <Heart className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
        
        {filteredListings.length > 0 && (
          <div className="mt-12 text-center">
            <p className="text-neutral-light mb-4">
              Found {filteredListings.length} piece{filteredListings.length !== 1 ? 's' : ''} near {zipCode}
            </p>
            <Link href="/">
              <Button variant="outline">
                Back to Homepage
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}