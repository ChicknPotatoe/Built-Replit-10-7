import { useState, useCallback, useRef, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MapPin, Search, Navigation, Filter } from 'lucide-react';
import { Wrapper, Status } from '@googlemaps/react-wrapper';
import { useQuery } from '@tanstack/react-query';
import { MapBuilderDetails } from '@/components/map-builder-details';

interface Builder {
  id: string | number;
  name?: string;
  businessName?: string;
  aliasName?: string;
  image?: string;
  profileImageUrl?: string;
  specialties?: string;
  bio?: string;
  location: string;
  zipCode?: string;
  latitude: number;
  longitude: number;
  rating?: number;
  reviewCount?: number;
  startingPrice?: number;
  distance?: string;
  verified?: boolean;
  listed?: boolean;
  status?: string;
  foundedYear?: number;
}

interface BuilderMapProps {
  zipCode?: string;
  radius?: number;
}

export default function BuilderMap({ zipCode = "10001", radius = 50 }: BuilderMapProps) {
  const [searchQuery, setSearchQuery] = useState(zipCode);
  const [selectedBuilder, setSelectedBuilder] = useState<Builder | null>(null);
  const [selectedCluster, setSelectedCluster] = useState<Builder[] | null>(null);
  const [mapCenter, setMapCenter] = useState({ lat: 40.7128, lng: -74.0060 }); // NYC default
  const [isLoading, setIsLoading] = useState(false);
  const [searchRadius, setSearchRadius] = useState([Math.max(radius, 10)]);
  const [cityFilter, setCityFilter] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [locationPermission, setLocationPermission] = useState<string>('unknown');
  const [currentZoom, setCurrentZoom] = useState(11);

  // Load builders from API
  const { data: builders = [], isLoading: buildersLoading, isError: buildersError } = useQuery<Builder[]>({
    queryKey: ['/api/builders'],
  });



  // Helper function to calculate distance between two points in miles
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

  // Clustering function for heat map display
  const createClusters = (builders: Builder[], clusterRadius: number) => {
    if (builders.length === 0) return [];
    
    const clusters: { lat: number; lng: number; count: number; builders: Builder[] }[] = [];
    
    builders.forEach(builder => {
      let addedToCluster = false;
      
      for (let cluster of clusters) {
        const distance = calculateDistance(cluster.lat, cluster.lng, builder.latitude, builder.longitude);
        if (distance <= clusterRadius * 50) { // Adjusted clustering distance
          cluster.lat = (cluster.lat * cluster.count + builder.latitude) / (cluster.count + 1);
          cluster.lng = (cluster.lng * cluster.count + builder.longitude) / (cluster.count + 1);
          cluster.count++;
          cluster.builders.push(builder);
          addedToCluster = true;
          break;
        }
      }
      
      if (!addedToCluster) {
        clusters.push({
          lat: builder.latitude,
          lng: builder.longitude,
          count: 1,
          builders: [builder]
        });
      }
    });
    
    return clusters;
  };

  // ZIP code area clustering
  const createZipClusters = (builders: Builder[]) => {
    const zipGroups: { [key: string]: Builder[] } = {};
    
    builders.forEach(builder => {
      const city = builder.location.split(',')[0].trim();
      if (!zipGroups[city]) {
        zipGroups[city] = [];
      }
      zipGroups[city].push(builder);
    });
    
    return Object.entries(zipGroups).map(([area, builders]) => ({
      area,
      lat: builders.reduce((sum, b) => sum + b.latitude, 0) / builders.length,
      lng: builders.reduce((sum, b) => sum + b.longitude, 0) / builders.length,
      count: builders.length,
      builders
    }));
  };

  const allBuilders = builders;
  
  // Filter builders based on current filters
  const filteredBuilders = allBuilders.filter(builder => {
    if (!Number.isFinite(Number(builder.latitude)) || !Number.isFinite(Number(builder.longitude)) ||
      Number(builder.latitude) === 0 || Number(builder.longitude) === 0 ||
      Math.abs(Number(builder.latitude)) > 90 || Math.abs(Number(builder.longitude)) > 180) return false;
    const distance = calculateDistance(mapCenter.lat, mapCenter.lng, builder.latitude, builder.longitude);
    const withinRadius = distance <= searchRadius[0];
    const matchesCity = cityFilter === 'all' || builder.location.includes(cityFilter);
    return withinRadius && matchesCity;
  });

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

        // Show all builders with different marker styles based on zoom
        const currentZoom = map.getZoom() || zoom;
        
        if (currentZoom < 8) {
          // Very zoomed out - show larger cluster-style markers
          const clusters = createClusters(filteredBuilders, 1.0);
          clusters.forEach(cluster => {
            const marker = new window.google.maps.Marker({
              position: { lat: cluster.lat, lng: cluster.lng },
              map: map,
              title: `${cluster.count} builders in this area`,
              icon: {
                url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
                  <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="20" cy="20" r="18" fill="#8B4513" fill-opacity="0.7" stroke="#8B4513" stroke-width="2"/>
                    <text x="20" y="25" text-anchor="middle" fill="white" font-size="12" font-weight="bold">${cluster.count}</text>
                  </svg>
                `),
                scaledSize: new window.google.maps.Size(40, 40),
              },
            });
            marker.addListener('click', () => setSelectedCluster(cluster.builders));
          });
          
        } else if (currentZoom < 12) {
          // Medium zoom - show area clusters
          const zipClusters = createZipClusters(filteredBuilders);
          zipClusters.forEach(cluster => {
            const marker = new window.google.maps.Marker({
              position: { lat: cluster.lat, lng: cluster.lng },
              map: map,
              title: `${cluster.count} builders in ${cluster.area}`,
              icon: {
                url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
                  <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="16" cy="16" r="14" fill="#8B4513" fill-opacity="0.8" stroke="#8B4513" stroke-width="2"/>
                    <text x="16" y="20" text-anchor="middle" fill="white" font-size="10" font-weight="bold">${cluster.count}</text>
                  </svg>
                `),
                scaledSize: new window.google.maps.Size(32, 32),
              },
            });
            marker.addListener('click', () => setSelectedCluster(cluster.builders));
          });
          
        } else {
          // Close zoom - show individual builder markers
          filteredBuilders.forEach(builder => {
            const displayName = builder.listed && builder.verified
              ? (builder.businessName || builder.name || 'Furniture maker')
              : 'Furniture maker';
            const pinColor = !builder.listed
              ? '#9ca3af'
              : '#0d9488';
            const marker = new window.google.maps.Marker({
              position: { lat: builder.latitude, lng: builder.longitude },
              map: map,
              title: displayName,
              icon: {
                url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="${pinColor}"/>
                  </svg>
                `),
                scaledSize: new window.google.maps.Size(24, 24),
              },
            });

            marker.addListener('click', () => {
              setSelectedCluster(null);
              setSelectedBuilder(builder);
            });

          });
        }

        // Listen for zoom changes and refresh markers
        map.addListener('zoom_changed', () => {
          // Clear existing markers by recreating the map component
          setTimeout(() => {
            setCurrentZoom(map.getZoom() || zoom);
          }, 100);
        });
      }
    }, [center, zoom, filteredBuilders]);

    return <div ref={ref} className="w-full h-full" />;
  }, [searchRadius, cityFilter, mapCenter]);

  const renderMap = (status: Status) => {
    switch (status) {
      case Status.LOADING:
        return <div className="flex items-center justify-center h-full">Loading Google Maps...</div>;
      case Status.FAILURE:
        return <div className="flex items-center justify-center h-full text-red-500">Failed to load Google Maps</div>;
      case Status.SUCCESS:
        return <MapComponent center={mapCenter} zoom={11} />;
      default:
        return <div className="flex items-center justify-center h-full">Initializing map...</div>;
    }
  };



  // Request user's location on component mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
            if (Number.isFinite(latitude) && Number.isFinite(longitude) && latitude !== 0 && longitude !== 0 &&
              Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180) {
              setMapCenter({ lat: latitude, lng: longitude });
              setLocationPermission('granted');
              setSearchQuery('Current Location');
            } else {
              setLocationPermission('denied');
            }
        },
        (error) => {
          console.log('Location access denied:', error);
          setLocationPermission('denied');
          // Keep default NYC location
        },
        { 
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000 // 5 minutes
        }
      );
    } else {
      setLocationPermission('unavailable');
    }
  }, []);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    setIsLoading(true);
    
    // Handle "Current Location" or "Near Me" searches
    if (searchQuery.toLowerCase().includes('current') || searchQuery.toLowerCase().includes('near me')) {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            if (Number.isFinite(latitude) && Number.isFinite(longitude) && latitude !== 0 && longitude !== 0 &&
              Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180) {
              setMapCenter({ lat: latitude, lng: longitude });
            }
            setIsLoading(false);
          },
          (error) => {
            console.log('Location access denied:', error);
            setIsLoading(false);
          }
        );
      }
      return;
    }
    
    // Simulate geocoding API call for cities and ZIP codes
    const mockCoordinates = {
      // ZIP codes
      '10001': { lat: 40.7128, lng: -74.0060 }, // NYC
      '90210': { lat: 34.0928, lng: -118.4065 }, // Beverly Hills
      '60601': { lat: 41.8781, lng: -87.6298 }, // Chicago
      '77001': { lat: 29.7604, lng: -95.3698 }, // Houston
      '30301': { lat: 33.7490, lng: -84.3880 }, // Atlanta
      '45040': { lat: 39.3601, lng: -84.3099 }, // Mason, OH
      '22718': { lat: 38.2904, lng: -77.6391 }, // Elkwood, VA
      '49119': { lat: 41.8781, lng: -86.4975 }, // New Troy, MI
      '11201': { lat: 40.6892, lng: -73.9900 }, // Brooklyn, NY
      '02101': { lat: 42.3601, lng: -71.0589 }, // Boston, MA
      '19130': { lat: 39.9526, lng: -75.1652 }, // Philadelphia, PA
      
      // Cities
      'new york': { lat: 40.7128, lng: -74.0060 },
      'los angeles': { lat: 34.0522, lng: -118.2437 },
      'chicago': { lat: 41.8781, lng: -87.6298 },
      'houston': { lat: 29.7604, lng: -95.3698 },
      'atlanta': { lat: 33.7490, lng: -84.3880 },
      'boston': { lat: 42.3601, lng: -71.0589 },
      'philadelphia': { lat: 39.9526, lng: -75.1652 },
      'brooklyn': { lat: 40.6892, lng: -73.9900 },
      'mason': { lat: 39.3601, lng: -84.3099 },
      'elkwood': { lat: 38.2904, lng: -77.6391 },
    };
    
    const searchKey = searchQuery.toLowerCase();
    const coords = mockCoordinates[searchKey as keyof typeof mockCoordinates] || 
                   mockCoordinates['10001'];
    
    setMapCenter(coords);
    setIsLoading(false);
  };

  if (buildersLoading) {
    return <div className="flex h-[600px] items-center justify-center text-sm text-muted-foreground" role="status">Loading builders…</div>;
  }

  if (buildersError) {
    return <div className="flex h-[600px] items-center justify-center p-6 text-center text-sm text-red-700" role="alert">Builders could not be loaded. Please try again later.</div>;
  }

  return (
    <div className="w-full">
      {/* Search Header */}
      <div className="mb-6">
        <div className="flex gap-4 items-center mb-4">
          <div className="flex-1">
            <Input
              placeholder="Enter City or ZIP code"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full"
            />
          </div>
          <Button onClick={handleSearch} disabled={isLoading}>
            {isLoading ? (
              <div className="animate-spin w-4 h-4 border-2 border-current border-t-transparent rounded-full" />
            ) : (
              <Search className="h-4 w-4" />
            )}
            Search
          </Button>
          {locationPermission === 'granted' && (
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery('Current Location');
                handleSearch();
              }}
              className="flex items-center gap-2"
            >
              <Navigation className="h-4 w-4" />
              Near Me
            </Button>
          )}
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2"
          >
            <Filter className="h-4 w-4" />
            Filters
          </Button>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <Card className="p-4 mb-4 border-2 border-blue-100">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Distance Slider */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Distance: {searchRadius[0]} miles</label>
                <Slider
                  value={searchRadius}
                  onValueChange={setSearchRadius}
                  max={250}
                  min={10}
                  step={10}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>10 miles</span>
                  <span>250 miles</span>
                </div>
              </div>

              {/* City Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Filter by City</label>
                <Select value={cityFilter} onValueChange={setCityFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All cities" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Cities</SelectItem>
                    <SelectItem value="New York">New York</SelectItem>
                    <SelectItem value="Brooklyn">Brooklyn</SelectItem>
                    <SelectItem value="Boston">Boston</SelectItem>
                    <SelectItem value="Philadelphia">Philadelphia</SelectItem>
                    <SelectItem value="Chicago">Chicago</SelectItem>
                    <SelectItem value="Mason">Mason</SelectItem>
                    <SelectItem value="Elkwood">Elkwood</SelectItem>
                    <SelectItem value="New Troy">New Troy</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </Card>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map Area */}
        <div className="lg:col-span-2">
          <Card className="h-[600px] relative overflow-hidden">
            <CardContent className="p-0 h-full">
              <Wrapper 
                apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}
                render={renderMap}
                libraries={['places']}
              />
            </CardContent>
          </Card>
        </div>

        {/* Builder Details Sidebar */}
        <div className="lg:col-span-1">
          <Card className="h-[600px] overflow-hidden">
            <CardContent className="p-0 h-full">
              {selectedCluster ? (
                <div className="p-6 h-full overflow-y-auto">
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <h3 className="font-semibold">Builders in this area</h3>
                    <Button type="button" variant="ghost" size="sm" onClick={() => setSelectedCluster(null)}>Close</Button>
                  </div>
                  <div className="space-y-2">
                    {selectedCluster.map(builder => (
                      <button
                        type="button"
                        key={builder.id}
                        className="w-full rounded-lg border border-gray-200 p-3 text-left hover:border-teal-500 hover:bg-teal-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                        onClick={() => {
                          setSelectedCluster(null);
                          setSelectedBuilder(builder);
                        }}
                      >
                        <span className="block text-sm font-medium text-gray-800">
                          {builder.listed && (builder.verified || builder.status === 'verified')
                            ? builder.businessName || builder.name || 'Furniture maker'
                            : 'Furniture maker'}
                        </span>
                        <span className="mt-1 block text-xs text-gray-500">
                          {builder.listed && (builder.verified || builder.status === 'verified')
                            ? builder.location
                            : builder.zipCode ? `ZIP ${builder.zipCode}` : builder.location}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : selectedBuilder ? (
                <div className="p-6 h-full overflow-y-auto">
                  <MapBuilderDetails
                    builder={selectedBuilder.listed && (selectedBuilder.verified || selectedBuilder.status === 'verified')
                      ? selectedBuilder
                      : {
                        id: selectedBuilder.id,
                        location: selectedBuilder.zipCode ? `ZIP ${selectedBuilder.zipCode}` : selectedBuilder.location,
                        verified: selectedBuilder.verified || selectedBuilder.status === 'verified',
                      }}
                    onClose={() => setSelectedBuilder(null)}
                  />
                  {(selectedBuilder.verified || selectedBuilder.status === 'verified') && (
                    <span className="mt-3 inline-flex rounded-full border border-stone-200 bg-stone-50 px-2 py-1 text-[10px] text-stone-600">✓ Verified</span>
                  )}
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
      <div className="mt-4 text-sm text-center">
        {(() => {
          const inArea = builders.filter(builder => {
            if (!Number.isFinite(Number(builder.latitude)) || !Number.isFinite(Number(builder.longitude)) ||
              Number(builder.latitude) === 0 || Number(builder.longitude) === 0 ||
              Math.abs(Number(builder.latitude)) > 90 || Math.abs(Number(builder.longitude)) > 180) return false;
            const distance = calculateDistance(mapCenter.lat, mapCenter.lng, builder.latitude, builder.longitude);
            const withinRadius = distance <= searchRadius[0];
            const matchesCity = cityFilter === 'all' || builder.location.includes(cityFilter);
            return withinRadius && matchesCity;
          });
          const listedCount = inArea.filter(b => b.listed && (b.verified || b.status === 'verified')).length;
          const verifiedNotListed = inArea.filter(b => (b.verified || b.status === 'verified') && !b.listed).length;
          const previewCount = verifiedNotListed;
          return (
            <span className="text-muted-foreground">
              {listedCount > 0
                ? <><span className="font-medium text-primary">{listedCount} available</span> · </>
                : null}
              {previewCount > 0
                ? <span>{previewCount} verified (not yet listed)</span>
                : null}
              {listedCount === 0 && previewCount === 0
                ? 'No builders in this area'
                : null}
              <span className="ml-1">within {searchRadius[0]} miles of {searchQuery}</span>
            </span>
          );
        })()}
        {cityFilter !== 'all' && (
          <span className="ml-2 text-green-600 font-medium">• {cityFilter} city only</span>
        )}
      </div>

    </div>
  );
}