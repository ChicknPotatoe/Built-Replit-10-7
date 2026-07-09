import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UnifiedHeader } from "@/components/unified-header";
import { useQuery } from "@tanstack/react-query";
import { Wrapper, Status } from '@googlemaps/react-wrapper';
import { MapPin, Star, Filter, Grid, List, Search, Heart, MessageCircle, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest } from "@/lib/queryClient";

interface MarketplaceListing {
  id: number;
  title: string;
  askingPrice: string;
  zipCode: string;
  images: string[];
  sellerId: string;
  description: string;
  category: string;
  condition: string;
  dimensions: string;
  materials: string;
  deliveryMethod: string;
  deliveryCost: string;
  deliveryRadius: number;
  views: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

interface MarketplaceBrowseProps {
  zipCode?: string;
  embedded?: boolean;
}

// Mock listings data - replace with real API data
const mockListings: MarketplaceListing[] = [
  {
    id: "1",
    title: "Handcrafted Oak Dining Table",
    price: 1200,
    location: "Brooklyn, NY",
    latitude: 40.6782,
    longitude: -73.9442,
    images: [
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=300&fit=crop",
      "https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=400&h=300&fit=crop"
    ],
    seller: "WoodCraft Brooklyn",
    rating: 4.8,
    description: "Beautiful solid oak dining table, seats 6 comfortably",
    category: "Dining",
    condition: "New",
    dimensions: "72\" x 36\" x 30\"",
    materials: ["Oak", "Steel"],
    deliveryOptions: ["Local Delivery", "Pickup"],
    distance: "2.3 miles"
  },
  {
    id: "2",
    title: "Custom Walnut Bookshelf",
    price: 800,
    location: "Manhattan, NY",
    latitude: 40.7831,
    longitude: -73.9712,
    images: [
      "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=400&h=300&fit=crop",
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=300&fit=crop"
    ],
    seller: "Manhattan Makers",
    rating: 4.9,
    description: "Custom walnut bookshelf with adjustable shelves",
    category: "Storage",
    condition: "New",
    dimensions: "84\" x 36\" x 12\"",
    materials: ["Walnut"],
    deliveryOptions: ["Local Delivery", "Pickup"],
    distance: "5.1 miles"
  },
  {
    id: "3",
    title: "Rustic Coffee Table",
    price: 450,
    location: "Queens, NY",
    latitude: 40.7282,
    longitude: -73.7949,
    images: [
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=300&fit=crop"
    ],
    seller: "Queens Woodworks",
    rating: 4.6,
    description: "Rustic reclaimed wood coffee table with industrial legs",
    category: "Living Room",
    condition: "New",
    dimensions: "48\" x 24\" x 18\"",
    materials: ["Reclaimed Wood", "Steel"],
    deliveryOptions: ["Pickup"],
    distance: "8.7 miles"
  }
];

function MapComponent({ listings, selectedListing, onListingSelect }: {
  listings: MarketplaceListing[];
  selectedListing: MarketplaceListing | null;
  onListingSelect: (listing: MarketplaceListing) => void;
}) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [markers, setMarkers] = useState<google.maps.Marker[]>([]);

  useEffect(() => {
    if (!mapRef.current || !window.google) return;

    const mapInstance = new window.google.maps.Map(mapRef.current, {
      center: { lat: 40.7128, lng: -74.0060 },
      zoom: 11,
      styles: [
        {
          featureType: "poi",
          elementType: "labels",
          stylers: [{ visibility: "off" }]
        }
      ]
    });

    setMap(mapInstance);
  }, []);

  useEffect(() => {
    if (!map || !listings.length) return;

    // Clear existing markers
    markers.forEach(marker => marker.setMap(null));

    // Create new markers
    const newMarkers = listings.map(listing => {
      const marker = new window.google.maps.Marker({
        position: { lat: listing.latitude, lng: listing.longitude },
        map,
        title: listing.title,
        icon: {
          url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
            <svg width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
              <circle cx="20" cy="20" r="18" fill="${selectedListing?.id === listing.id ? '#3B82F6' : '#10B981'}" stroke="white" stroke-width="2"/>
              <text x="20" y="26" text-anchor="middle" fill="white" font-size="12" font-weight="bold">$${Math.round(listing.price/100)}</text>
            </svg>
          `)}`,
          scaledSize: new window.google.maps.Size(40, 40)
        }
      });

      marker.addListener('click', () => {
        onListingSelect(listing);
      });

      return marker;
    });

    setMarkers(newMarkers);

    // Fit bounds to show all markers
    if (newMarkers.length > 0) {
      const bounds = new window.google.maps.LatLngBounds();
      newMarkers.forEach(marker => {
        const position = marker.getPosition();
        if (position) bounds.extend(position);
      });
      map.fitBounds(bounds);
    }
  }, [map, listings, selectedListing]);

  return <div ref={mapRef} className="w-full h-full min-h-[400px]" />;
}

export default function MarketplaceBrowse({ zipCode = "10001", embedded = false }: MarketplaceBrowseProps) {
  const [searchZip, setSearchZip] = useState(zipCode);
  const [selectedListing, setSelectedListing] = useState<MarketplaceListing | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 2000]);
  const [sortBy, setSortBy] = useState<string>('newest');
  const [showInquiryModal, setShowInquiryModal] = useState(false);
  const [inquiryListing, setInquiryListing] = useState<MarketplaceListing | null>(null);
  const [inquiryMessage, setInquiryMessage] = useState('');
  const { toast } = useToast();

  // Load marketplace listings from API
  const { data: listings = [], isLoading } = useQuery({
    queryKey: ['/api/marketplace/listings', searchZip],
    queryFn: () => fetch(`/api/marketplace/listings?zipCode=${searchZip}`).then(res => res.json()),
    enabled: !!searchZip,
  });

  const handleInquire = (listing: MarketplaceListing) => {
    setInquiryListing(listing);
    setInquiryMessage(`Hi, I'm interested in your ${listing.title}. Could you provide more details?`);
    setShowInquiryModal(true);
  };

  const handleSubmitInquiry = async () => {
    if (!inquiryListing || !inquiryMessage.trim()) {
      toast({
        title: "Missing Information",
        description: "Please enter a message for your inquiry.",
        variant: "destructive",
      });
      return;
    }

    try {
      // Check if user is authenticated by making an API call
      await apiRequest("POST", "/api/marketplace/inquiries", {
        listingId: inquiryListing.id,
        message: inquiryMessage,
      });

      toast({
        title: "Inquiry Sent",
        description: "Your inquiry has been sent to the seller. They will contact you soon.",
      });

      setShowInquiryModal(false);
      setInquiryMessage('');
      setInquiryListing(null);
    } catch (error: any) {
      if (error.message.includes('401') || error.message.includes('Unauthorized')) {
        // Redirect to login
        window.location.href = '/login?redirect=' + encodeURIComponent(window.location.pathname + window.location.search);
      } else {
        toast({
          title: "Error",
          description: "Failed to send inquiry. Please try again.",
          variant: "destructive",
        });
      }
    }
  };

  const filteredListings = listings.filter(listing => {
    if (categoryFilter !== 'all' && listing.category.toLowerCase() !== categoryFilter.toLowerCase()) {
      return false;
    }
    const price = parseFloat(listing.askingPrice);
    if (price < priceRange[0] || price > priceRange[1]) {
      return false;
    }
    return true;
  });

  const sortedListings = [...filteredListings].sort((a, b) => {
    switch (sortBy) {
      case 'price-low':
        return parseFloat(a.askingPrice) - parseFloat(b.askingPrice);
      case 'price-high':
        return parseFloat(b.askingPrice) - parseFloat(a.askingPrice);
      case 'views':
        return b.views - a.views;
      case 'newest':
      default:
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
  });

  const handleSearch = () => {
    // Trigger new search with updated zip code
    console.log('Searching for listings in:', searchZip);
  };

  const renderGoogleMap = (status: Status) => {
    if (status === Status.LOADING) return <div className="flex items-center justify-center h-[400px]">Loading map...</div>;
    if (status === Status.FAILURE) return <div className="flex items-center justify-center h-[400px]">Error loading map</div>;
    return <MapComponent listings={sortedListings} selectedListing={selectedListing} onListingSelect={setSelectedListing} />;
  };

  return (
    <div className={embedded ? "bg-gray-50" : "min-h-screen bg-gray-50"}>
      {!embedded && <UnifiedHeader />}
      
      <div className={embedded ? "" : "pt-16"}>
        {/* Header */}
        <div className="bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div>
                <h1 className="text-3xl font-display text-neutral mb-2">Buy Already Built</h1>
                <p className="text-neutral-light">Discover beautiful handcrafted furniture pieces ready for purchase near you</p>
              </div>
              
              <div className="flex gap-3">
                <Input
                  placeholder="Enter ZIP code"
                  value={searchZip}
                  onChange={(e) => setSearchZip(e.target.value)}
                  className="w-32"
                />
                <Button onClick={handleSearch} variant="outline" className="text-blue-600 border-blue-600 hover:bg-blue-50">
                  <Search className="h-4 w-4 mr-2" />
                  Search
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Filters Sidebar */}
            <div className="lg:col-span-3">
              <Card className="sticky top-8">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-neutral">Filters</h3>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowFilters(!showFilters)}
                      className="lg:hidden"
                    >
                      <Filter className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  <div className={`space-y-6 ${showFilters ? 'block' : 'hidden lg:block'}`}>
                    <div>
                      <label className="text-sm font-medium text-neutral mb-3 block">Category</label>
                      <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                        <SelectTrigger>
                          <SelectValue placeholder="All Categories" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Categories</SelectItem>
                          <SelectItem value="dining">Dining</SelectItem>
                          <SelectItem value="living room">Living Room</SelectItem>
                          <SelectItem value="storage">Storage</SelectItem>
                          <SelectItem value="bedroom">Bedroom</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-neutral mb-3 block">Sort By</label>
                      <Select value={sortBy} onValueChange={setSortBy}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="newest">Newest First</SelectItem>
                          <SelectItem value="price-low">Price: Low to High</SelectItem>
                          <SelectItem value="price-high">Price: High to Low</SelectItem>
                          <SelectItem value="views">Most Viewed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-9">
              {/* Map Section */}
              <Card className="mb-8">
                <CardContent className="p-0">
                  <div className="h-[400px] rounded-lg overflow-hidden">
                    <Wrapper apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY} render={renderGoogleMap} libraries={['places']} />
                  </div>
                </CardContent>
              </Card>

              {/* Results Header */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-semibold text-neutral">
                    {sortedListings.length} pieces found near {searchZip}
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setViewMode('grid')}
                  >
                    <Grid className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setViewMode('list')}
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Listings Grid */}
              <div className={`grid gap-6 ${
                viewMode === 'grid' 
                  ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3' 
                  : 'grid-cols-1'
              }`}>
                {sortedListings.map((listing) => (
                  <Card 
                    key={listing.id} 
                    className={`overflow-hidden cursor-pointer transition-all hover:shadow-lg ${
                      selectedListing?.id === listing.id ? 'ring-2 ring-blue-500' : ''
                    }`}
                    onClick={() => setSelectedListing(listing)}
                  >
                    <div className="relative">
                      <img
                        src={listing.images[0]}
                        alt={listing.title}
                        className="w-full h-48 object-cover"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        className="absolute top-2 right-2 bg-white/80 hover:bg-white"
                      >
                        <Heart className="h-4 w-4" />
                      </Button>
                    </div>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-semibold text-neutral line-clamp-2">{listing.title}</h3>
                        <span className="text-lg font-bold text-primary">${parseFloat(listing.askingPrice).toLocaleString()}</span>
                      </div>
                      
                      <div className="flex items-center text-sm text-neutral-light mb-2">
                        <MapPin className="h-3 w-3 mr-1" />
                        <span>{listing.zipCode} • {listing.condition}</span>
                      </div>
                      
                      <div className="flex items-center mb-3">
                        <Badge variant="outline" className="text-xs">
                          {listing.category}
                        </Badge>
                        <span className="text-sm text-neutral-light mx-2">•</span>
                        <span className="text-sm text-neutral-light">{listing.views} views</span>
                      </div>
                      
                      <p className="text-sm text-neutral-light mb-4 line-clamp-2">{listing.description}</p>
                      
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          className="flex-1"
                          onClick={() => handleInquire(listing)}
                        >
                          <MessageCircle className="h-3 w-3 mr-1" />
                          Inquire
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Inquiry Modal */}
      <Dialog open={showInquiryModal} onOpenChange={setShowInquiryModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Send Inquiry</DialogTitle>
          </DialogHeader>
          {inquiryListing && (
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <img
                  src={inquiryListing.images[0]}
                  alt={inquiryListing.title}
                  className="w-16 h-16 object-cover rounded"
                />
                <div className="flex-1">
                  <h4 className="font-semibold">{inquiryListing.title}</h4>
                  <p className="text-sm text-neutral-light">
                    ${parseFloat(inquiryListing.askingPrice).toLocaleString()}
                  </p>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium block mb-2">
                  Your Message
                </label>
                <Textarea
                  value={inquiryMessage}
                  onChange={(e) => setInquiryMessage(e.target.value)}
                  placeholder="Tell the seller what you're interested in..."
                  rows={4}
                />
              </div>
              
              <div className="flex gap-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setShowInquiryModal(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmitInquiry}
                  className="flex-1"
                >
                  Send Inquiry
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}