import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UnifiedHeader } from "@/components/unified-header";
import { useQuery } from "@tanstack/react-query";
import { Wrapper, Status } from '@googlemaps/react-wrapper';
import { MapPin, Filter, Grid, List, Search, Heart, MessageCircle, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest } from "@/lib/queryClient";

// ─── Furniture Taxonomy ────────────────────────────────────────────────────────
export const FURNITURE_TAXONOMY: Record<string, string[]> = {
  Tables:  ["Dining Table", "Coffee Table", "Side Table", "Console Table", "Bar Table", "Desk"],
  Seating: ["Dining Chair", "Lounge Chair", "Sofa", "Sectional", "Bench", "Stool", "Ottoman", "Rocking Chair"],
  Storage: ["Bookshelf", "Cabinet", "Dresser", "Wardrobe", "Sideboard", "Media Console", "Shelving Unit"],
  Bedroom: ["Bed Frame", "Headboard", "Nightstand", "Vanity"],
  Outdoor: ["Patio Table", "Adirondack Chair", "Garden Bench", "Planter Box", "Porch Swing"],
  Office:  ["Desk", "Standing Desk", "Bookcase", "Filing Cabinet", "Credenza"],
  Lighting:["Floor Lamp", "Table Lamp", "Pendant", "Sconce"],
  Decor:   ["Mirror", "Wall Art", "Tray", "Bowl"],
};

export const TOP_CATEGORIES = Object.keys(FURNITURE_TAXONOMY);
// ──────────────────────────────────────────────────────────────────────────────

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
  externalSearch?: string;
  zipCode?: string;
  embedded?: boolean;
}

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
      styles: [{ featureType: "poi", elementType: "labels", stylers: [{ visibility: "off" }] }]
    });
    setMap(mapInstance);
  }, []);

  useEffect(() => {
    if (!map || !listings.length) return;
    markers.forEach(marker => marker.setMap(null));
    const newMarkers = listings
      .filter(l => (l as any).latitude && (l as any).longitude)
      .map(listing => {
        const marker = new window.google.maps.Marker({
          position: { lat: (listing as any).latitude, lng: (listing as any).longitude },
          map,
          title: listing.title,
          icon: {
            url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
              <svg width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
                <circle cx="20" cy="20" r="18" fill="${selectedListing?.id === listing.id ? '#3B82F6' : '#10B981'}" stroke="white" stroke-width="2"/>
                <text x="20" y="26" text-anchor="middle" fill="white" font-size="12" font-weight="bold">$${Math.round(parseFloat(listing.askingPrice)/100)}</text>
              </svg>
            `)}`,
            scaledSize: new window.google.maps.Size(40, 40)
          }
        });
        marker.addListener('click', () => onListingSelect(listing));
        return marker;
      });
    setMarkers(newMarkers);
    if (newMarkers.length > 0) {
      const bounds = new window.google.maps.LatLngBounds();
      newMarkers.forEach(m => { const p = m.getPosition(); if (p) bounds.extend(p); });
      map.fitBounds(bounds);
    }
  }, [map, listings, selectedListing]);

  return <div ref={mapRef} className="w-full h-full min-h-[380px]" />;
}

// ─── Category Pills ────────────────────────────────────────────────────────────
function CategoryPills({
  selected, onSelect,
}: { selected: string; onSelect: (cat: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => onSelect('all')}
        className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
          selected === 'all'
            ? 'bg-primary text-white border-primary'
            : 'bg-white text-neutral border-gray-200 hover:border-primary hover:text-primary'
        }`}
      >
        All
      </button>
      {TOP_CATEGORIES.map(cat => (
        <button
          key={cat}
          onClick={() => onSelect(cat)}
          className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
            selected === cat
              ? 'bg-primary text-white border-primary'
              : 'bg-white text-neutral border-gray-200 hover:border-primary hover:text-primary'
          }`}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}

function SubcategoryPills({
  category, selected, onSelect,
}: { category: string; selected: string; onSelect: (sub: string) => void }) {
  const subs = FURNITURE_TAXONOMY[category];
  if (!subs) return null;
  return (
    <div className="flex flex-wrap gap-1.5 mt-2 pl-1">
      <button
        onClick={() => onSelect('all')}
        className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
          selected === 'all'
            ? 'bg-neutral text-white border-neutral'
            : 'bg-gray-50 text-neutral-light border-gray-200 hover:border-neutral hover:text-neutral'
        }`}
      >
        All {category}
      </button>
      {subs.map(sub => (
        <button
          key={sub}
          onClick={() => onSelect(sub)}
          className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
            selected === sub
              ? 'bg-neutral text-white border-neutral'
              : 'bg-gray-50 text-neutral-light border-gray-200 hover:border-neutral hover:text-neutral'
          }`}
        >
          {sub}
        </button>
      ))}
    </div>
  );
}
// ──────────────────────────────────────────────────────────────────────────────

export default function MarketplaceBrowse({ zipCode = "10001", embedded = false, externalSearch = "" }: MarketplaceBrowseProps) {
  const [searchZip, setSearchZip]             = useState(zipCode);
  const [selectedListing, setSelectedListing] = useState<MarketplaceListing | null>(null);
  const [viewMode, setViewMode]               = useState<'grid' | 'list'>('grid');
  const [topCategory, setTopCategory]         = useState<string>('all');
  const [subCategory, setSubCategory]         = useState<string>('all');
  const [priceRange, setPriceRange]           = useState<[number, number]>([0, 10000]);
  const [sortBy, setSortBy]                   = useState<string>('newest');
  const [showInquiryModal, setShowInquiryModal] = useState(false);
  const [inquiryListing, setInquiryListing]   = useState<MarketplaceListing | null>(null);
  const [inquiryMessage, setInquiryMessage]   = useState('');
  const { toast } = useToast();

  const { data: listings = [], isLoading } = useQuery({
    queryKey: ['/api/marketplace/listings', searchZip],
    queryFn: () => fetch(`/api/marketplace/listings?zipCode=${searchZip}`).then(res => res.json()),
    enabled: !!searchZip,
  });

  // When top category changes, reset sub-category
  const handleTopCategory = (cat: string) => {
    setTopCategory(cat);
    setSubCategory('all');
  };

  const filteredListings = (listings as MarketplaceListing[]).filter(listing => {
    if (externalSearch) {
      const q = externalSearch.toLowerCase();
      const hay = `${listing.title} ${listing.description} ${listing.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }

    const cat = listing.category?.toLowerCase() || '';

    if (topCategory !== 'all') {
      // Match if the listing category equals the top category OR any sub within it
      const subs = FURNITURE_TAXONOMY[topCategory]?.map(s => s.toLowerCase()) || [];
      const topMatch = cat === topCategory.toLowerCase();
      const subMatch = subs.some(s => cat === s || cat.includes(s) || s.includes(cat));
      if (!topMatch && !subMatch) return false;
    }

    if (subCategory !== 'all') {
      const sub = subCategory.toLowerCase();
      if (cat !== sub && !cat.includes(sub)) return false;
    }

    const price = parseFloat(listing.askingPrice);
    if (price < priceRange[0] || price > priceRange[1]) return false;

    return true;
  });

  const sortedListings = [...filteredListings].sort((a, b) => {
    switch (sortBy) {
      case 'price-low':  return parseFloat(a.askingPrice) - parseFloat(b.askingPrice);
      case 'price-high': return parseFloat(b.askingPrice) - parseFloat(a.askingPrice);
      case 'views':      return (b.views || 0) - (a.views || 0);
      case 'newest':
      default:           return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
  });

  const handleInquire = (listing: MarketplaceListing) => {
    setInquiryListing(listing);
    setInquiryMessage(`Hi, I'm interested in your ${listing.title}. Could you provide more details?`);
    setShowInquiryModal(true);
  };

  const handleSubmitInquiry = async () => {
    if (!inquiryListing || !inquiryMessage.trim()) {
      toast({ title: "Missing Information", description: "Please enter a message.", variant: "destructive" });
      return;
    }
    try {
      await apiRequest("POST", "/api/marketplace/inquiries", {
        listingId: inquiryListing.id,
        message: inquiryMessage,
      });
      toast({ title: "Inquiry Sent", description: "The seller will be in touch soon." });
      setShowInquiryModal(false);
      setInquiryMessage('');
      setInquiryListing(null);
    } catch (error: any) {
      if (error.message?.includes('401') || error.message?.includes('Unauthorized')) {
        window.location.href = '/login?redirect=' + encodeURIComponent(window.location.pathname);
      } else {
        toast({ title: "Error", description: "Failed to send inquiry. Please try again.", variant: "destructive" });
      }
    }
  };

  const renderGoogleMap = (status: Status) => {
    if (status === Status.LOADING) return <div className="flex items-center justify-center h-[380px] text-sm text-neutral-light">Loading map…</div>;
    if (status === Status.FAILURE) return <div className="flex items-center justify-center h-[380px] text-sm text-red-500">Error loading map</div>;
    return <MapComponent listings={sortedListings} selectedListing={selectedListing} onListingSelect={setSelectedListing} />;
  };

  return (
    <div className={embedded ? "bg-gray-50" : "min-h-screen bg-gray-50"}>
      {!embedded && <UnifiedHeader />}

      <div className={embedded ? "" : "pt-16"}>
        {/* Page header + search */}
        <div className="bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl font-display text-neutral">Buy Already Built</h1>
                <p className="text-sm text-neutral-light mt-0.5">Handcrafted pieces ready for purchase near you</p>
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder="ZIP code"
                  value={searchZip}
                  onChange={(e) => setSearchZip(e.target.value)}
                  className="w-28"
                />
                <Button variant="outline" size="sm">
                  <Search className="h-4 w-4 mr-1" />
                  Search
                </Button>
              </div>
            </div>

            {/* ── Category pill rows ── */}
            <div className="mt-5">
              <CategoryPills selected={topCategory} onSelect={handleTopCategory} />
              {topCategory !== 'all' && (
                <SubcategoryPills
                  category={topCategory}
                  selected={subCategory}
                  onSelect={setSubCategory}
                />
              )}
            </div>
          </div>
        </div>

        {/* Main content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

            {/* Sidebar */}
            <div className="lg:col-span-3">
              <Card className="sticky top-8 border-0 shadow-sm">
                <CardContent className="p-5 space-y-5">
                  <h3 className="text-sm font-semibold text-neutral">Sort & Filter</h3>

                  <div>
                    <label className="text-xs text-neutral-light mb-2 block">Sort By</label>
                    <Select value={sortBy} onValueChange={setSortBy}>
                      <SelectTrigger className="h-8 text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="newest">Newest First</SelectItem>
                        <SelectItem value="price-low">Price: Low → High</SelectItem>
                        <SelectItem value="price-high">Price: High → Low</SelectItem>
                        <SelectItem value="views">Most Viewed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-xs text-neutral-light mb-2 block">
                      Max Price: ${priceRange[1].toLocaleString()}
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={10000}
                      step={100}
                      value={priceRange[1]}
                      onChange={e => setPriceRange([priceRange[0], Number(e.target.value)])}
                      className="w-full accent-primary"
                    />
                  </div>

                  {/* Active filter summary */}
                  {(topCategory !== 'all' || subCategory !== 'all') && (
                    <div className="pt-2 border-t border-gray-100">
                      <p className="text-xs text-neutral-light mb-2">Active filters</p>
                      <div className="flex flex-wrap gap-1">
                        {topCategory !== 'all' && (
                          <Badge
                            variant="secondary"
                            className="text-xs cursor-pointer"
                            onClick={() => { setTopCategory('all'); setSubCategory('all'); }}
                          >
                            {topCategory} ×
                          </Badge>
                        )}
                        {subCategory !== 'all' && (
                          <Badge
                            variant="secondary"
                            className="text-xs cursor-pointer"
                            onClick={() => setSubCategory('all')}
                          >
                            {subCategory} ×
                          </Badge>
                        )}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Main column */}
            <div className="lg:col-span-9">
              {/* Map */}
              <Card className="mb-6 border-0 shadow-sm">
                <CardContent className="p-0">
                  <div className="h-[380px] rounded-lg overflow-hidden">
                    <Wrapper apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY} render={renderGoogleMap} libraries={['places']} />
                  </div>
                </CardContent>
              </Card>

              {/* Results header */}
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-neutral-light">
                  <span className="font-medium text-neutral">{sortedListings.length}</span> pieces
                  {topCategory !== 'all' && <> in <span className="font-medium text-neutral">{subCategory !== 'all' ? subCategory : topCategory}</span></>}
                  {' '}near {searchZip}
                </p>
                <div className="flex items-center gap-1">
                  <Button variant={viewMode === 'grid' ? 'default' : 'outline'} size="sm" onClick={() => setViewMode('grid')}>
                    <Grid className="h-3.5 w-3.5" />
                  </Button>
                  <Button variant={viewMode === 'list' ? 'default' : 'outline'} size="sm" onClick={() => setViewMode('list')}>
                    <List className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              {/* Listings */}
              {isLoading ? (
                <div className={`grid gap-4 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3' : 'grid-cols-1'}`}>
                  {Array.from({ length: 6 }).map((_, i) => (
                    <Card key={i} className="animate-pulse border-0 shadow-sm">
                      <div className="h-44 bg-gray-200 rounded-t-lg" />
                      <CardContent className="p-4 space-y-2">
                        <div className="h-3 bg-gray-200 rounded w-3/4" />
                        <div className="h-3 bg-gray-200 rounded w-1/2" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : sortedListings.length === 0 ? (
                <Card className="border-0 shadow-sm">
                  <CardContent className="p-12 text-center">
                    <p className="text-neutral-light text-sm">
                      No pieces found
                      {topCategory !== 'all' ? ` in ${subCategory !== 'all' ? subCategory : topCategory}` : ''}.
                    </p>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="mt-3 text-primary"
                      onClick={() => { setTopCategory('all'); setSubCategory('all'); }}
                    >
                      Clear filters
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className={`grid gap-4 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3' : 'grid-cols-1'}`}>
                  {sortedListings.map((listing) => (
                    <Card
                      key={listing.id}
                      className={`overflow-hidden cursor-pointer border-0 shadow-sm transition-all hover:shadow-md ${
                        selectedListing?.id === listing.id ? 'ring-2 ring-primary' : ''
                      }`}
                      onClick={() => setSelectedListing(listing)}
                    >
                      {viewMode === 'grid' ? (
                        <>
                          <div className="relative">
                            <img
                              src={listing.images?.[0]}
                              alt={listing.title}
                              className="w-full h-44 object-cover"
                            />
                            <button className="absolute top-2 right-2 p-1.5 rounded-full bg-white/80 hover:bg-white">
                              <Heart className="h-3.5 w-3.5 text-neutral-light" />
                            </button>
                            {listing.category && (
                              <Badge className="absolute bottom-2 left-2 text-xs bg-white/90 text-neutral border-0">
                                {listing.category}
                              </Badge>
                            )}
                          </div>
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between gap-2 mb-1">
                              <h3 className="font-medium text-neutral text-sm line-clamp-2">{listing.title}</h3>
                              <span className="text-base font-bold text-primary shrink-0">
                                ${parseFloat(listing.askingPrice).toLocaleString()}
                              </span>
                            </div>
                            <div className="flex items-center text-xs text-neutral-light mb-3">
                              <MapPin className="h-3 w-3 mr-1" />
                              <span>{listing.zipCode}</span>
                              {listing.condition && <span className="ml-2">· {listing.condition}</span>}
                            </div>
                            <Button
                              size="sm"
                              className="w-full text-xs h-7"
                              onClick={(e) => { e.stopPropagation(); handleInquire(listing); }}
                            >
                              <MessageCircle className="h-3 w-3 mr-1" />
                              Inquire
                            </Button>
                          </CardContent>
                        </>
                      ) : (
                        <CardContent className="p-4">
                          <div className="flex gap-4">
                            <img
                              src={listing.images?.[0]}
                              alt={listing.title}
                              className="w-24 h-24 object-cover rounded-lg shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <h3 className="font-medium text-neutral text-sm">{listing.title}</h3>
                                <span className="text-base font-bold text-primary shrink-0">
                                  ${parseFloat(listing.askingPrice).toLocaleString()}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 mt-1 mb-2">
                                {listing.category && <Badge variant="outline" className="text-xs">{listing.category}</Badge>}
                                <span className="text-xs text-neutral-light flex items-center gap-1">
                                  <MapPin className="h-3 w-3" />{listing.zipCode}
                                </span>
                              </div>
                              <p className="text-xs text-neutral-light line-clamp-2">{listing.description}</p>
                              <Button
                                size="sm"
                                className="mt-3 text-xs h-7"
                                onClick={(e) => { e.stopPropagation(); handleInquire(listing); }}
                              >
                                <MessageCircle className="h-3 w-3 mr-1" />
                                Inquire
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      )}
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Inquiry modal */}
      <Dialog open={showInquiryModal} onOpenChange={setShowInquiryModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Send Inquiry</DialogTitle>
          </DialogHeader>
          {inquiryListing && (
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <img src={inquiryListing.images?.[0]} alt={inquiryListing.title} className="w-14 h-14 object-cover rounded" />
                <div>
                  <p className="font-medium text-sm">{inquiryListing.title}</p>
                  <p className="text-sm text-neutral-light">${parseFloat(inquiryListing.askingPrice).toLocaleString()}</p>
                </div>
              </div>
              <Textarea
                value={inquiryMessage}
                onChange={(e) => setInquiryMessage(e.target.value)}
                placeholder="Tell the seller what you're interested in…"
                rows={4}
              />
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setShowInquiryModal(false)} className="flex-1">Cancel</Button>
                <Button onClick={handleSubmitInquiry} className="flex-1">Send Inquiry</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
