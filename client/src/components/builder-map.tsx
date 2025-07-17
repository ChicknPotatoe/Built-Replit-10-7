import { useState, useCallback, useRef, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { MapPin, Star, DollarSign, Search, Navigation } from 'lucide-react';
import { Wrapper, Status } from '@googlemaps/react-wrapper';

interface Builder {
  id: string;
  name: string;
  image: string;
  specialties: string;
  location: string;
  latitude: number;
  longitude: number;
  rating: number;
  reviewCount: number;
  startingPrice: number;
  distance: string;
  verified: boolean;
}

interface BuilderMapProps {
  zipCode?: string;
  radius?: number;
}

export default function BuilderMap({ zipCode = "10001", radius = 50 }: BuilderMapProps) {
  const [searchZip, setSearchZip] = useState(zipCode);
  const [selectedBuilder, setSelectedBuilder] = useState<Builder | null>(null);
  const [mapCenter, setMapCenter] = useState({ lat: 40.7128, lng: -74.0060 }); // NYC default
  const [isLoading, setIsLoading] = useState(false);

  // Comprehensive builders data from Excel directory
  const builders: Builder[] = [
    {
      id: 'woodcraft-furniture',
      name: 'Woodcraft Furniture Co.',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
      specialties: 'Custom Tables • Cabinets • Built-ins',
      location: 'Mason, OH',
      latitude: 39.3601,
      longitude: -84.3099,
      rating: 4.9,
      reviewCount: 67,
      startingPrice: 350,
      distance: '7.2 miles',
      verified: true
    },
    {
      id: 'mark-jupiter',
      name: 'Mark Jupiter',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop',
      specialties: 'Contemporary Furniture • Custom Design • Art Pieces',
      location: 'Brooklyn, NY',
      latitude: 40.6892,
      longitude: -73.9900,
      rating: 4.7,
      reviewCount: 41,
      startingPrice: 420,
      distance: '2.3 miles',
      verified: false
    },
    {
      id: 'bostonwood-furniture',
      name: 'BostonWood Furniture',
      image: 'https://images.unsplash.com/photo-1518987048-93e29699e79a?w=400&h=400&fit=crop',
      specialties: 'Modern Furniture • Chairs • Desks',
      location: 'Boston, MA',
      latitude: 42.3601,
      longitude: -71.0589,
      rating: 4.6,
      reviewCount: 35,
      startingPrice: 380,
      distance: '210.5 miles',
      verified: false
    },
    {
      id: 'tiny-woodshop',
      name: 'Tiny Woodshop',
      image: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=400&h=400&fit=crop',
      specialties: 'Small Furniture • Compact Design • Urban Living',
      location: 'Brooklyn, NY',
      latitude: 40.6892,
      longitude: -73.9900,
      rating: 4.4,
      reviewCount: 28,
      startingPrice: 280,
      distance: '2.3 miles',
      verified: false
    },
    {
      id: 'north-standard',
      name: 'North Standard',
      image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&h=400&fit=crop',
      specialties: 'Modern Design • Minimalist Furniture • Clean Lines',
      location: 'Philadelphia, PA',
      latitude: 39.9526,
      longitude: -75.1652,
      rating: 4.6,
      reviewCount: 37,
      startingPrice: 450,
      distance: '95.7 miles',
      verified: false
    },
    {
      id: 'bayne-custom',
      name: 'Bayne Custom Woodworking',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
      specialties: 'Custom Cabinetry • Built-ins • Kitchen Design',
      location: 'Mt. Juliet, TN',
      latitude: 36.2009,
      longitude: -86.5186,
      rating: 4.9,
      reviewCount: 68,
      startingPrice: 580,
      distance: '462.3 miles',
      verified: true
    },
    {
      id: 'holz-wood-shop',
      name: 'Holz Wood Shop',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop',
      specialties: 'Tropical Hardwood • Outdoor Furniture • Marine Applications',
      location: 'Miami, FL',
      latitude: 25.7617,
      longitude: -80.1918,
      rating: 4.7,
      reviewCount: 44,
      startingPrice: 420,
      distance: '1087.5 miles',
      verified: false
    },
    {
      id: 'alicia-dietz',
      name: 'Alicia Dietz Studios',
      image: 'https://images.unsplash.com/photo-1518987048-93e29699e79a?w=400&h=400&fit=crop',
      specialties: 'Contemporary Design • Fine Art Furniture • High-End Custom',
      location: 'Richmond, VA',
      latitude: 37.5407,
      longitude: -77.4360,
      rating: 4.9,
      reviewCount: 61,
      startingPrice: 750,
      distance: '289.7 miles',
      verified: true
    },
    {
      id: 'cowbridge-furniture',
      name: 'Cowbridge Furniture',
      image: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=400&h=400&fit=crop',
      specialties: 'Traditional Furniture • Restoration • Antique Reproduction',
      location: 'Charlotte, NC',
      latitude: 35.2271,
      longitude: -80.8431,
      rating: 4.8,
      reviewCount: 56,
      startingPrice: 520,
      distance: '525.4 miles',
      verified: true
    },
    {
      id: 'archer-furniture',
      name: 'Archer Furniture',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
      specialties: 'Modern Furniture • Urban Design • Steel & Wood',
      location: 'Chicago, IL',
      latitude: 41.8781,
      longitude: -87.6298,
      rating: 4.5,
      reviewCount: 42,
      startingPrice: 390,
      distance: '790.1 miles',
      verified: false
    },
    {
      id: 'willie-willette',
      name: 'Willie Willette Works',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop',
      specialties: 'Handcrafted Furniture • Traditional Joinery • Solid Wood',
      location: 'Minneapolis, MN',
      latitude: 44.9778,
      longitude: -93.2650,
      rating: 4.7,
      reviewCount: 48,
      startingPrice: 420,
      distance: '1029.3 miles',
      verified: false
    },
    {
      id: 'aronson-woodworks',
      name: 'Aronson Woodworks',
      image: 'https://images.unsplash.com/photo-1494790108755-2616b332661d?w=400&h=400&fit=crop',
      specialties: 'Fine Furniture • Custom Design • Heirloom Quality',
      location: 'Iowa City, IA',
      latitude: 41.6611,
      longitude: -91.5302,
      rating: 4.9,
      reviewCount: 63,
      startingPrice: 580,
      distance: '1078.9 miles',
      verified: true
    },
    {
      id: 'unruh-furniture',
      name: 'Unruh Furniture',
      image: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=400&h=400&fit=crop',
      specialties: 'Modern Furniture • Clean Design • Quality Craftsmanship',
      location: 'Kansas City, MO',
      latitude: 39.0997,
      longitude: -94.5786,
      rating: 4.8,
      reviewCount: 57,
      startingPrice: 520,
      distance: '1092.4 miles',
      verified: true
    },
    {
      id: 'parkman-woodworks',
      name: 'Parkman Woodworks',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
      specialties: 'High-End Furniture • Architectural Millwork • Custom Design',
      location: 'Los Angeles, CA',
      latitude: 34.0522,
      longitude: -118.2437,
      rating: 4.9,
      reviewCount: 71,
      startingPrice: 680,
      distance: '2445.5 miles',
      verified: true
    },
    {
      id: 'offerman-woodshop',
      name: 'Offerman Woodshop',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop',
      specialties: 'Traditional Woodworking • Handcrafted Furniture • Fine Art',
      location: 'Los Angeles, CA',
      latitude: 34.0522,
      longitude: -118.2437,
      rating: 4.8,
      reviewCount: 89,
      startingPrice: 520,
      distance: '2445.5 miles',
      verified: false
    },
    {
      id: 'hammer-and-hand',
      name: 'Hammer and Hand',
      image: 'https://images.unsplash.com/photo-1518987048-93e29699e79a?w=400&h=400&fit=crop',
      specialties: 'Sustainable Building • Fine Carpentry • Custom Millwork',
      location: 'Portland, OR',
      latitude: 45.5152,
      longitude: -122.6784,
      rating: 4.9,
      reviewCount: 78,
      startingPrice: 620,
      distance: '2871.9 miles',
      verified: true
    },
    {
      id: 'tirto-furniture',
      name: 'Tirto Furniture',
      image: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=400&h=400&fit=crop',
      specialties: 'Modern Asian-Inspired • Minimalist Design • Quality Craftsmanship',
      location: 'Seattle, WA',
      latitude: 47.6062,
      longitude: -122.3321,
      rating: 4.9,
      reviewCount: 72,
      startingPrice: 650,
      distance: '2408.2 miles',
      verified: true
    },
    {
      id: 'satoshi-yamauchi',
      name: 'Satoshi Yamauchi (S Woodwork)',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop',
      specialties: 'Japanese Woodworking • Traditional Joinery • Fine Furniture',
      location: 'Honolulu, HI',
      latitude: 21.3099,
      longitude: -157.8581,
      rating: 4.9,
      reviewCount: 54,
      startingPrice: 750,
      distance: '4959.2 miles',
      verified: true
    }
  ];

  const mapRef = useRef<HTMLDivElement>(null);

  // Google Maps component
  const MapComponent = useCallback(({ center, zoom }: { center: google.maps.LatLngLiteral; zoom: number }) => {
    const ref = useRef<HTMLDivElement>(null);
    
    useEffect(() => {
      if (ref.current) {
        const map = new window.google.maps.Map(ref.current, {
          center,
          zoom,
          styles: [
            {
              featureType: "poi",
              elementType: "labels",
              stylers: [{ visibility: "off" }]
            }
          ]
        });

        // Add markers for builders
        builders.forEach(builder => {
          const marker = new window.google.maps.Marker({
            position: { lat: builder.latitude, lng: builder.longitude },
            map: map,
            title: builder.name,
            icon: {
              url: builder.verified ? 
                "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(`
                  <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="16" cy="16" r="12" fill="#10b981" stroke="white" stroke-width="2"/>
                    <path d="M11 16l3 3 7-7" stroke="white" stroke-width="2" fill="none"/>
                  </svg>
                `) :
                "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(`
                  <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="16" cy="16" r="12" fill="#3b82f6" stroke="white" stroke-width="2"/>
                    <circle cx="16" cy="16" r="4" fill="white"/>
                  </svg>
                `),
              scaledSize: new window.google.maps.Size(32, 32)
            }
          });

          marker.addListener('click', () => {
            setSelectedBuilder(builder);
          });
        });
      }
    }, [center, zoom]);

    return <div ref={ref} className="w-full h-full" />;
  }, [builders]);

  const renderMap = (status: Status) => {
    switch (status) {
      case Status.LOADING:
        return <div className="flex items-center justify-center h-full">Loading Google Maps...</div>;
      case Status.FAILURE:
        return <div className="flex items-center justify-center h-full text-red-500">Error loading maps</div>;
      case Status.SUCCESS:
        return <MapComponent center={mapCenter} zoom={11} />;
      default:
        return null;
    }
  };

  const handleSearch = async () => {
    if (!searchZip) return;
    
    setIsLoading(true);
    
    try {
      // Use Google Maps Geocoding API
      const geocoder = new window.google.maps.Geocoder();
      const result = await new Promise<google.maps.GeocoderResult[]>((resolve, reject) => {
        geocoder.geocode({ address: searchZip }, (results, status) => {
          if (status === 'OK' && results) {
            resolve(results);
          } else {
            reject(new Error('Geocoding failed'));
          }
        });
      });
      
      if (result && result[0]) {
        const location = result[0].geometry.location;
        setMapCenter({ lat: location.lat(), lng: location.lng() });
      }
    } catch (error) {
      console.error('Geocoding error:', error);
      // Fallback to default location
      setMapCenter({ lat: 40.7128, lng: -74.0060 });
    }
    
    setIsLoading(false);
  };

  const handleBuilderClick = (builder: Builder) => {
    setSelectedBuilder(builder);
  };

  const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number) => {
    const R = 3959; // Earth's radius in miles
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  return (
    <div className="w-full">
      {/* Search Header */}
      <div className="mb-6">
        <div className="flex gap-4 items-center">
          <div className="flex-1">
            <Input
              placeholder="Enter ZIP code"
              value={searchZip}
              onChange={(e) => setSearchZip(e.target.value)}
              className="w-full"
            />
          </div>
          <Button onClick={handleSearch} disabled={isLoading}>
            {isLoading ? (
              <div className="animate-spin w-4 h-4 border-2 border-current border-t-transparent rounded-full" />
            ) : (
              <Search className="h-4 w-4" />
            )}
            Search {radius} mile radius
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map Area */}
        <div className="lg:col-span-2">
          <Card className="h-[600px] relative overflow-hidden">
            <CardContent className="p-0 h-full">
              <Wrapper apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY} render={renderMap} />
            </CardContent>
          </Card>
        </div>

        {/* Builder Details Sidebar */}
        <div className="lg:col-span-1">
          <Card className="h-[600px] overflow-hidden">
            <CardContent className="p-0 h-full">
              {selectedBuilder ? (
                <div className="p-6 h-full overflow-y-auto">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={selectedBuilder.image} alt={selectedBuilder.name} />
                        <AvatarFallback>{selectedBuilder.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{selectedBuilder.name}</h3>
                          {selectedBuilder.verified && (
                            <Badge variant="secondary" className="bg-green-100 text-green-800">
                              Verified
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{selectedBuilder.location}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-medium">{selectedBuilder.rating}</span>
                        <span className="text-muted-foreground">({selectedBuilder.reviewCount})</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground">{selectedBuilder.distance}</span>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium mb-2">Specialties</h4>
                      <p className="text-sm text-muted-foreground">{selectedBuilder.specialties}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">Starting from <span className="font-semibold">${selectedBuilder.startingPrice}</span></span>
                    </div>

                    <div className="pt-4 space-y-2">
                      <Button className="w-full" onClick={() => window.location.href = `/builder/${selectedBuilder.id}`}>
                        View Profile
                      </Button>
                      <Button variant="outline" className="w-full" onClick={() => window.location.href = `/create-order?builder=${selectedBuilder.id}`}>
                        Start Project
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-6 h-full flex items-center justify-center text-center">
                  <div className="space-y-2">
                    <MapPin className="h-12 w-12 text-muted-foreground mx-auto" />
                    <h3 className="font-medium">Select a Builder</h3>
                    <p className="text-sm text-muted-foreground">
                      Click on a pin to view builder details and start your project
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Results Summary */}
      <div className="mt-4 text-sm text-muted-foreground text-center">
        Showing {builders.filter(b => calculateDistance(mapCenter.lat, mapCenter.lng, b.latitude, b.longitude) <= radius).length} builders within {radius} miles of {searchZip}
      </div>
    </div>
  );
}