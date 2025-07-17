import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { MapPin, Star, DollarSign, Search, Navigation } from 'lucide-react';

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

  // Mock builders data within 50 miles of NYC
  const builders: Builder[] = [
    {
      id: '1',
      name: 'Mike Johnson',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
      specialties: 'Custom Tables • Cabinets • Shelving',
      location: 'Brooklyn, NY',
      latitude: 40.6782,
      longitude: -73.9442,
      rating: 4.9,
      reviewCount: 47,
      startingPrice: 200,
      distance: '2.3 miles',
      verified: true
    },
    {
      id: '2',
      name: 'Sarah Chen',
      image: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=400&h=400&fit=crop',
      specialties: 'Modern Furniture • Chairs • Desks',
      location: 'Manhattan, NY',
      latitude: 40.7831,
      longitude: -73.9712,
      rating: 4.8,
      reviewCount: 32,
      startingPrice: 350,
      distance: '5.1 miles',
      verified: true
    },
    {
      id: '3',
      name: 'David Rodriguez',
      image: 'https://images.unsplash.com/photo-1518987048-93e29699e79a?w=400&h=400&fit=crop',
      specialties: 'Custom Cabinetry • Built-ins • Restoration',
      location: 'Queens, NY',
      latitude: 40.7282,
      longitude: -73.7949,
      rating: 4.7,
      reviewCount: 28,
      startingPrice: 180,
      distance: '8.7 miles',
      verified: false
    },
    {
      id: '4',
      name: 'Emily Foster',
      image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&h=400&fit=crop',
      specialties: 'Outdoor Furniture • Decks • Garden Sets',
      location: 'Hoboken, NJ',
      latitude: 40.7439,
      longitude: -74.0324,
      rating: 4.9,
      reviewCount: 51,
      startingPrice: 250,
      distance: '12.4 miles',
      verified: true
    },
    {
      id: '5',
      name: 'James Wilson',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop',
      specialties: 'Bedroom Furniture • Dressers • Nightstands',
      location: 'Stamford, CT',
      latitude: 41.0534,
      longitude: -73.5387,
      rating: 4.6,
      reviewCount: 19,
      startingPrice: 300,
      distance: '34.2 miles',
      verified: true
    },
    {
      id: '6',
      name: 'Maria Garcia',
      image: 'https://images.unsplash.com/photo-1494790108755-2616b332661d?w=400&h=400&fit=crop',
      specialties: 'Rustic Furniture • Reclaimed Wood • Farmhouse',
      location: 'Westchester, NY',
      latitude: 41.1220,
      longitude: -73.7949,
      rating: 4.8,
      reviewCount: 35,
      startingPrice: 220,
      distance: '28.9 miles',
      verified: true
    }
  ];

  const handleSearch = async () => {
    if (!searchZip) return;
    
    setIsLoading(true);
    // Simulate API call to geocode zip code
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Update map center based on zip code (simplified)
    const zipCodes: { [key: string]: { lat: number; lng: number } } = {
      '10001': { lat: 40.7128, lng: -74.0060 }, // NYC
      '11201': { lat: 40.6892, lng: -73.9900 }, // Brooklyn
      '07030': { lat: 40.7439, lng: -74.0324 }, // Hoboken
      '06902': { lat: 41.0534, lng: -73.5387 }, // Stamford
    };
    
    const newCenter = zipCodes[searchZip] || { lat: 40.7128, lng: -74.0060 };
    setMapCenter(newCenter);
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
              {/* Simulated Map Background */}
              <div 
                className="w-full h-full bg-gradient-to-br from-blue-50 to-green-50 relative"
                style={{
                  backgroundImage: `radial-gradient(circle at ${mapCenter.lng * 10 + 500}px ${mapCenter.lat * 10 + 300}px, rgba(59, 130, 246, 0.1) 0%, transparent 50%)`
                }}
              >
                {/* Map Grid Lines */}
                <div className="absolute inset-0 opacity-10">
                  {[...Array(20)].map((_, i) => (
                    <div key={i} className="absolute border-t border-gray-300" style={{ top: `${i * 5}%`, width: '100%' }} />
                  ))}
                  {[...Array(20)].map((_, i) => (
                    <div key={i} className="absolute border-l border-gray-300" style={{ left: `${i * 5}%`, height: '100%' }} />
                  ))}
                </div>

                {/* Center Point */}
                <div 
                  className="absolute w-6 h-6 bg-blue-500 rounded-full border-2 border-white shadow-lg transform -translate-x-1/2 -translate-y-1/2 z-10"
                  style={{ 
                    left: '50%', 
                    top: '50%'
                  }}
                >
                  <div className="absolute inset-0 rounded-full bg-blue-500 animate-ping opacity-75"></div>
                </div>

                {/* Radius Circle */}
                <div 
                  className="absolute border-2 border-blue-300 border-dashed rounded-full opacity-50 transform -translate-x-1/2 -translate-y-1/2"
                  style={{ 
                    left: '50%', 
                    top: '50%',
                    width: '400px',
                    height: '400px'
                  }}
                ></div>

                {/* Builder Pins */}
                {builders.map((builder) => {
                  const distance = calculateDistance(mapCenter.lat, mapCenter.lng, builder.latitude, builder.longitude);
                  if (distance > radius) return null;

                  // Calculate position relative to center
                  const offsetX = (builder.longitude - mapCenter.lng) * 1000;
                  const offsetY = (mapCenter.lat - builder.latitude) * 1000;

                  return (
                    <div
                      key={builder.id}
                      className={`absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-200 hover:scale-110 z-20 ${
                        selectedBuilder?.id === builder.id ? 'scale-125' : ''
                      }`}
                      style={{
                        left: `${50 + offsetX/10}%`,
                        top: `${50 + offsetY/10}%`,
                      }}
                      onClick={() => handleBuilderClick(builder)}
                    >
                      <div className={`relative ${selectedBuilder?.id === builder.id ? 'z-30' : ''}`}>
                        <div className={`w-10 h-10 rounded-full border-2 border-white shadow-lg overflow-hidden ${
                          selectedBuilder?.id === builder.id ? 'ring-2 ring-blue-500' : ''
                        }`}>
                          <img
                            src={builder.image}
                            alt={builder.name}
                            className="w-full h-full object-cover"
                          />
                          {builder.verified && (
                            <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border border-white flex items-center justify-center">
                              <div className="w-2 h-2 bg-white rounded-full"></div>
                            </div>
                          )}
                        </div>
                        
                        {/* Price Badge */}
                        <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-white px-2 py-1 rounded-full text-xs font-medium border shadow-sm">
                          ${builder.startingPrice}+
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Map Controls */}
                <div className="absolute top-4 right-4 flex flex-col gap-2">
                  <Button variant="outline" size="sm" className="bg-white">
                    <Navigation className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm" className="bg-white">
                    +
                  </Button>
                  <Button variant="outline" size="sm" className="bg-white">
                    -
                  </Button>
                </div>
              </div>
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