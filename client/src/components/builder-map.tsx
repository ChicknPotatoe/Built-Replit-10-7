import { useState, useCallback, useRef, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MapPin, Star, DollarSign, Search, Navigation, Settings, Filter } from 'lucide-react';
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
  maturity: 'Expert' | 'Professional' | 'Amateur' | 'Hobbyist';
  recentWork: string[];
}

interface BuilderMapProps {
  zipCode?: string;
  radius?: number;
}

export default function BuilderMap({ zipCode = "10001", radius = 50 }: BuilderMapProps) {
  const [searchQuery, setSearchQuery] = useState(zipCode);
  const [selectedBuilder, setSelectedBuilder] = useState<Builder | null>(null);
  const [hoveredBuilder, setHoveredBuilder] = useState<Builder | null>(null);
  const [mapCenter, setMapCenter] = useState({ lat: 40.7128, lng: -74.0060 }); // NYC default
  const [isLoading, setIsLoading] = useState(false);
  const [searchRadius, setSearchRadius] = useState([Math.max(radius, 10)]);
  const [maturityFilter, setMaturityFilter] = useState<string>('all');
  const [cityFilter, setCityFilter] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [locationPermission, setLocationPermission] = useState<string>('unknown');
  const [currentZoom, setCurrentZoom] = useState(11);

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
      verified: true,
      maturity: 'Expert',
      recentWork: [
        'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=300&h=200&fit=crop',
        'https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=300&h=200&fit=crop',
        'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=300&h=200&fit=crop'
      ]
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
      verified: false,
      maturity: 'Professional',
      recentWork: [
        'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=300&h=200&fit=crop',
        'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=300&h=200&fit=crop'
      ]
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
      verified: false,
      maturity: 'Professional',
      recentWork: ['https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=300&h=200&fit=crop']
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
      verified: false,
      maturity: 'Professional',
      recentWork: ['https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=300&h=200&fit=crop']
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
      verified: false,
      maturity: 'Professional',
      recentWork: ['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=300&h=200&fit=crop']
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

  // Helper function to get maturity color
  const getMaturityColor = (maturity: string) => {
    switch (maturity) {
      case 'Expert': return '#10b981'; // green
      case 'Professional': return '#3b82f6'; // blue  
      case 'Amateur': return '#f59e0b'; // amber
      case 'Hobbyist': return '#8b5cf6'; // purple
      default: return '#6b7280'; // gray
    }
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

  // Filter builders based on current filters
  const filteredBuilders = builders.filter(builder => {
    const distance = calculateDistance(mapCenter.lat, mapCenter.lng, builder.latitude, builder.longitude);
    const withinRadius = distance <= searchRadius[0];
    const matchesMaturity = maturityFilter === 'all' || builder.maturity === maturityFilter;
    const matchesCity = cityFilter === 'all' || builder.location.includes(cityFilter);
    return withinRadius && matchesMaturity && matchesCity;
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
          });
          
        } else {
          // Close zoom - show individual builder markers
          filteredBuilders.forEach(builder => {
            const marker = new window.google.maps.Marker({
              position: { lat: builder.latitude, lng: builder.longitude },
              map: map,
              title: builder.name,
              icon: {
                url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="${getMaturityColor(builder.maturity)}"/>
                  </svg>
                `),
                scaledSize: new window.google.maps.Size(24, 24),
              },
            });

            marker.addListener('click', () => {
              setSelectedBuilder(builder);
            });

            marker.addListener('mouseover', () => {
              handleBuilderHover(builder);
            });

            marker.addListener('mouseout', () => {
              handleBuilderLeave();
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
  }, [searchRadius, maturityFilter, cityFilter, mapCenter]);

  const renderMap = (status: Status) => {
    switch (status) {
      case Status.LOADING:
        return <div className="flex items-center justify-center h-full">Loading Google Maps...</div>;
      case Status.FAILURE:
        return <FallbackMap />;
      case Status.SUCCESS:
        return <MapComponent center={mapCenter} zoom={11} />;
      default:
        return <FallbackMap />;
    }
  };

  // Enhanced fallback map with coordinate-based visualization
  const FallbackMap = () => {
    const [selectedFallbackBuilder, setSelectedFallbackBuilder] = useState<Builder | null>(null);
    
    // Debug: log filtered builders
    console.log('Filtered builders:', filteredBuilders.length, filteredBuilders);
    
    // Create a simple coordinate grid visualization
    const getRelativePosition = (builder: Builder) => {
      if (filteredBuilders.length === 0) return { x: 50, y: 50 };
      
      const minLat = Math.min(...filteredBuilders.map(b => b.latitude));
      const maxLat = Math.max(...filteredBuilders.map(b => b.latitude));
      const minLng = Math.min(...filteredBuilders.map(b => b.longitude));
      const maxLng = Math.max(...filteredBuilders.map(b => b.longitude));
      
      // Handle case where all builders are at the same location
      const latRange = maxLat - minLat || 1;
      const lngRange = maxLng - minLng || 1;
      
      const x = ((builder.longitude - minLng) / lngRange) * 80 + 10; // 10-90% range
      const y = ((maxLat - builder.latitude) / latRange) * 80 + 10; // 10-90% range
      
      return { 
        x: Math.max(10, Math.min(90, x)), 
        y: Math.max(10, Math.min(90, y)) 
      };
    };

    return (
      <div className="w-full h-full bg-gradient-to-br from-blue-50 to-indigo-100 rounded-lg flex flex-col">
        {/* Header */}
        <div className="p-4 border-b bg-white/80 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-800">Builder Locations</h3>
            <div className="text-sm text-gray-600">
              {filteredBuilders.length} builders within {searchRadius[0]} miles
            </div>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <div className="text-xs text-amber-700 bg-amber-50 px-2 py-1 rounded flex-1">
              Map requires Google Cloud billing activation
            </div>
            <button
              onClick={() => window.open('https://console.cloud.google.com/billing', '_blank')}
              className="ml-2 text-xs bg-blue-500 hover:bg-blue-600 text-white px-2 py-1 rounded transition-colors"
            >
              Enable Billing
            </button>
          </div>
        </div>
        
        {/* Coordinate Visualization */}
        <div className="flex-1 relative p-4">
          <div className="relative w-full h-full bg-white/50 rounded-lg border-2 border-dashed border-gray-300">
            {filteredBuilders.length > 0 && filteredBuilders.map((builder) => {
              const position = getRelativePosition(builder);
              return (
                <div
                  key={builder.id}
                  className="absolute cursor-pointer transform -translate-x-1/2 -translate-y-1/2 hover:scale-110 transition-transform"
                  style={{ left: `${position.x}%`, top: `${position.y}%` }}
                  onClick={() => {
                    setSelectedFallbackBuilder(builder);
                    setSelectedBuilder(builder);
                  }}
                >
                  <div 
                    className="w-4 h-4 rounded-full border-2 border-white shadow-lg flex items-center justify-center"
                    style={{ backgroundColor: getMaturityColor(builder.maturity) }}
                  >
                    <div className="w-2 h-2 bg-white rounded-full opacity-80"></div>
                  </div>
                  {selectedFallbackBuilder?.id === builder.id && (
                    <div className="absolute top-6 left-1/2 transform -translate-x-1/2 bg-white p-2 rounded shadow-lg border text-xs whitespace-nowrap z-10">
                      <div className="font-medium">{builder.name}</div>
                      <div className="text-gray-500">{builder.location}</div>
                    </div>
                  )}
                </div>
              );
            })}
            
            {filteredBuilders.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center text-gray-500">
                  <MapPin className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No builders found in selected area</p>
                </div>
              </div>
            )}
          </div>
          
          {/* Legend */}
          <div className="mt-4 flex flex-wrap gap-4 text-xs">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span>Expert</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-blue-500"></div>
              <span>Professional</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-amber-500"></div>
              <span>Amateur</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-purple-500"></div>
              <span>Hobbyist</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Request user's location on component mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setMapCenter({ lat: latitude, lng: longitude });
          setLocationPermission('granted');
          setSearchQuery('Current Location');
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
            setMapCenter({ lat: latitude, lng: longitude });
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

  const handleBuilderClick = (builder: Builder) => {
    setSelectedBuilder(builder);
  };

  const handleBuilderHover = (builder: Builder) => {
    setHoveredBuilder(builder);
  };

  const handleBuilderLeave = () => {
    setHoveredBuilder(null);
  };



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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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

              {/* Maturity Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Builder Experience Level</label>
                <Select value={maturityFilter} onValueChange={setMaturityFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All levels" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Levels</SelectItem>
                    <SelectItem value="Expert">Expert • Premium Quality</SelectItem>
                    <SelectItem value="Professional">Professional • Reliable</SelectItem>
                    <SelectItem value="Amateur">Amateur • Value-Focused</SelectItem>
                    <SelectItem value="Hobbyist">Hobbyist • Learning</SelectItem>
                  </SelectContent>
                </Select>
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
              <FallbackMap />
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

                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className={`${
                          selectedBuilder.maturity === 'Expert' ? 'bg-purple-100 text-purple-800' :
                          selectedBuilder.maturity === 'Professional' ? 'bg-blue-100 text-blue-800' :
                          selectedBuilder.maturity === 'Amateur' ? 'bg-green-100 text-green-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {selectedBuilder.maturity}
                        </Badge>
                      </div>
                      
                      {selectedBuilder.recentWork && selectedBuilder.recentWork.length > 0 && (
                        <div>
                          <h4 className="font-medium mb-2">Recent Work</h4>
                          <div className="grid grid-cols-2 gap-2">
                            {selectedBuilder.recentWork.slice(0, 4).map((image, idx) => (
                              <div key={idx} className="aspect-square rounded-lg overflow-hidden">
                                <img 
                                  src={image} 
                                  alt={`Recent work ${idx + 1}`}
                                  className="w-full h-full object-cover hover:scale-105 transition-transform"
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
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
        Showing {builders.filter(builder => {
          const distance = calculateDistance(mapCenter.lat, mapCenter.lng, builder.latitude, builder.longitude);
          const withinRadius = distance <= searchRadius[0];
          const matchesMaturity = maturityFilter === 'all' || builder.maturity === maturityFilter;
          const matchesCity = cityFilter === 'all' || builder.location.includes(cityFilter);
          return withinRadius && matchesMaturity && matchesCity;
        }).length} builders within {searchRadius[0]} miles of {searchQuery}
        {maturityFilter !== 'all' && (
          <span className="ml-2 text-blue-600 font-medium">• {maturityFilter} level only</span>
        )}
        {cityFilter !== 'all' && (
          <span className="ml-2 text-green-600 font-medium">• {cityFilter} city only</span>
        )}
      </div>

      {/* Hover Card */}
      {hoveredBuilder && (
        <div className="fixed inset-0 pointer-events-none z-50">
          <div className="absolute top-4 right-4 w-80 bg-white rounded-lg shadow-xl border pointer-events-auto">
            <div className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={hoveredBuilder.image} alt={hoveredBuilder.name} />
                  <AvatarFallback>{hoveredBuilder.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{hoveredBuilder.name}</h3>
                    {hoveredBuilder.verified && (
                      <Badge variant="secondary" className="bg-green-100 text-green-800 text-xs">
                        Verified
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">{hoveredBuilder.location}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 text-sm mb-3">
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span className="font-medium">{hoveredBuilder.rating}</span>
                  <span className="text-muted-foreground">({hoveredBuilder.reviewCount})</span>
                </div>
                <Badge variant="outline" className={`text-xs ${
                  hoveredBuilder.maturity === 'Expert' ? 'bg-purple-100 text-purple-800' :
                  hoveredBuilder.maturity === 'Professional' ? 'bg-blue-100 text-blue-800' :
                  hoveredBuilder.maturity === 'Amateur' ? 'bg-green-100 text-green-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {hoveredBuilder.maturity}
                </Badge>
              </div>

              <div className="text-sm mb-3">
                <p className="text-muted-foreground">{hoveredBuilder.specialties}</p>
              </div>

              {hoveredBuilder.recentWork && hoveredBuilder.recentWork.length > 0 && (
                <div className="mb-3">
                  <h4 className="font-medium mb-2 text-sm">Recent Work</h4>
                  <div className="grid grid-cols-3 gap-2">
                    {hoveredBuilder.recentWork.slice(0, 3).map((image, idx) => (
                      <div key={idx} className="aspect-square rounded-md overflow-hidden">
                        <img 
                          src={image} 
                          alt={`Recent work ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">From <span className="font-semibold">${hoveredBuilder.startingPrice}</span></span>
                </div>
                <div className="flex items-center gap-1">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">{hoveredBuilder.distance}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}