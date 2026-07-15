import { useState, useCallback, useRef, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { MapPin, X, ThumbsUp } from 'lucide-react';
import { Wrapper, Status } from '@googlemaps/react-wrapper';
import { useQuery } from '@tanstack/react-query';

interface Builder {
  id: number;
  businessName: string;
  bio: string;
  specialties: string[];
  location: string;
  latitude: string;
  longitude: string;
  hourlyRate: string;
  rating: string;
  reviewCount: number;
  maturity: string;
  verified: boolean;
  instagramUrl?: string;
}

interface BuilderMapProps {
  zipCode?: string;
  radius?: number;
}

interface RegionCluster {
  region: string;
  builders: Builder[];
  center: { lat: number; lng: number };
  count: number;
}

interface ZipCluster {
  zip: string;
  builders: Builder[];
  center: { lat: number; lng: number };
  count: number;
}

const REGION_CENTERS = {
  'Northeast': { lat: 41.2033, lng: -77.1945 },
  'Southeast': { lat: 33.7490, lng: -84.3880 },
  'Midwest': { lat: 41.8781, lng: -87.6298 },
  'Southwest': { lat: 35.2271, lng: -101.8313 },
  'West Coast': { lat: 37.7749, lng: -122.4194 },
  'Alaska/Hawaii': { lat: 21.3099, lng: -157.8581 }
};

const STATE_NAME_TO_CODE: Record<string, string> = {
  'Alabama': 'AL', 'Alaska': 'AK', 'Arizona': 'AZ', 'Arkansas': 'AR', 'California': 'CA',
  'Colorado': 'CO', 'Connecticut': 'CT', 'Delaware': 'DE', 'Florida': 'FL', 'Georgia': 'GA',
  'Hawaii': 'HI', 'Idaho': 'ID', 'Illinois': 'IL', 'Indiana': 'IN', 'Iowa': 'IA',
  'Kansas': 'KS', 'Kentucky': 'KY', 'Louisiana': 'LA', 'Maine': 'ME', 'Maryland': 'MD',
  'Massachusetts': 'MA', 'Michigan': 'MI', 'Minnesota': 'MN', 'Mississippi': 'MS', 'Missouri': 'MO',
  'Montana': 'MT', 'Nebraska': 'NE', 'Nevada': 'NV', 'New Hampshire': 'NH', 'New Jersey': 'NJ',
  'New Mexico': 'NM', 'New York': 'NY', 'North Carolina': 'NC', 'North Dakota': 'ND', 'Ohio': 'OH',
  'Oklahoma': 'OK', 'Oregon': 'OR', 'Pennsylvania': 'PA', 'Rhode Island': 'RI', 'South Carolina': 'SC',
  'South Dakota': 'SD', 'Tennessee': 'TN', 'Texas': 'TX', 'Utah': 'UT', 'Vermont': 'VT',
  'Virginia': 'VA', 'Washington': 'WA', 'West Virginia': 'WV', 'Wisconsin': 'WI', 'Wyoming': 'WY',
};

const REGION_MAPPING: Record<string, string> = {
  'ME': 'Northeast', 'NH': 'Northeast', 'VT': 'Northeast', 'MA': 'Northeast', 'RI': 'Northeast', 'CT': 'Northeast',
  'NY': 'Northeast', 'NJ': 'Northeast', 'PA': 'Northeast', 'DE': 'Northeast', 'MD': 'Northeast', 'DC': 'Northeast',
  'VA': 'Southeast', 'WV': 'Southeast', 'KY': 'Southeast', 'TN': 'Southeast', 'NC': 'Southeast', 'SC': 'Southeast',
  'GA': 'Southeast', 'FL': 'Southeast', 'AL': 'Southeast', 'MS': 'Southeast', 'AR': 'Southeast', 'LA': 'Southeast',
  'OH': 'Midwest', 'IN': 'Midwest', 'IL': 'Midwest', 'MI': 'Midwest', 'WI': 'Midwest', 'MN': 'Midwest',
  'IA': 'Midwest', 'MO': 'Midwest', 'ND': 'Midwest', 'SD': 'Midwest', 'NE': 'Midwest', 'KS': 'Midwest',
  'TX': 'Southwest', 'OK': 'Southwest', 'NM': 'Southwest', 'AZ': 'Southwest', 'CO': 'Southwest', 'UT': 'Southwest',
  'NV': 'Southwest', 'WY': 'Southwest', 'MT': 'Southwest', 'ID': 'Southwest',
  'CA': 'West Coast', 'OR': 'West Coast', 'WA': 'West Coast',
  'AK': 'Alaska/Hawaii', 'HI': 'Alaska/Hawaii',
  'BC': 'West Coast', 'ON': 'Northeast',
};

function MapComponent({ builders, onBuilderSelect, selectedBuilder, onCloseDetails }: {
  builders: Builder[];
  onBuilderSelect: (builder: Builder) => void;
  selectedBuilder: Builder | null;
  onCloseDetails: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [markers, setMarkers] = useState<google.maps.Marker[]>([]);
  const [clusters, setClusters] = useState<(RegionCluster | ZipCluster)[]>([]);
  const [currentZoom, setCurrentZoom] = useState(4);

  // Initialize map
  useEffect(() => {
    if (ref.current && !map) {
      const newMap = new window.google.maps.Map(ref.current, {
        center: { lat: 39.8283, lng: -98.5795 }, // Center of US
        zoom: 4,
        mapTypeId: 'roadmap',
        gestureHandling: 'cooperative',
        zoomControl: true,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
        styles: [
          {
            featureType: 'poi',
            elementType: 'labels',
            stylers: [{ visibility: 'off' }]
          }
        ]
      });
      
      setMap(newMap);
      
      // Add zoom change listener
      newMap.addListener('zoom_changed', () => {
        const zoom = newMap.getZoom() || 4;
        setCurrentZoom(zoom);
      });
    }
  }, [ref, map]);

  // Create clusters based on zoom level
  const createClusters = useCallback((builders: Builder[], zoom: number) => {
    if (zoom <= 6) {
      // Regional clustering for very zoomed out view
      const regionClusters: { [key: string]: RegionCluster } = {};
      
      builders.forEach(builder => {
        if (!builder.location) return;
        const rawState = builder.location.split(',').pop()?.trim() || '';
        // Handle both "TX" (2-char code) and "Texas" (full name) formats
        const stateCode = rawState.length <= 3 ? rawState.toUpperCase() : (STATE_NAME_TO_CODE[rawState] || rawState.toUpperCase().slice(-2));
        const region = REGION_MAPPING[stateCode] || 'Other';
        
        if (!regionClusters[region]) {
          regionClusters[region] = {
            region,
            builders: [],
            center: REGION_CENTERS[region as keyof typeof REGION_CENTERS] || { lat: 39.8283, lng: -98.5795 },
            count: 0
          };
        }
        
        regionClusters[region].builders.push(builder);
        regionClusters[region].count++;
      });
      
      return Object.values(regionClusters);
    } else if (zoom <= 10) {
      // Zip code clustering for medium zoom
      const zipClusters: { [key: string]: ZipCluster } = {};
      
      builders.forEach(builder => {
        const lat = parseFloat(builder.latitude);
        const lng = parseFloat(builder.longitude);
        
        if (!lat || !lng) return;
        
        // Group by approximate zip area (0.1 degree grid)
        const gridLat = Math.floor(lat * 10) / 10;
        const gridLng = Math.floor(lng * 10) / 10;
        const gridKey = `${gridLat},${gridLng}`;
        
        if (!zipClusters[gridKey]) {
          zipClusters[gridKey] = {
            zip: gridKey,
            builders: [],
            center: { lat: gridLat + 0.05, lng: gridLng + 0.05 },
            count: 0
          };
        }
        
        zipClusters[gridKey].builders.push(builder);
        zipClusters[gridKey].count++;
      });
      
      return Object.values(zipClusters);
    } else {
      // Individual markers for high zoom
      return builders.map(builder => ({
        zip: builder.id.toString(),
        builders: [builder],
        center: { 
          lat: parseFloat(builder.latitude) || 0, 
          lng: parseFloat(builder.longitude) || 0 
        },
        count: 1
      }));
    }
  }, []);

  // Update markers based on zoom and clusters
  useEffect(() => {
    if (!map || !builders.length) return;

    // Clear existing markers
    markers.forEach(marker => marker.setMap(null));
    
    const newClusters = createClusters(builders, currentZoom);
    setClusters(newClusters);
    
    const newMarkers: google.maps.Marker[] = [];
    
    newClusters.forEach(cluster => {
      const marker = new google.maps.Marker({
        position: cluster.center,
        map: map,
        icon: {
          url: currentZoom <= 6
            ? 'data:image/svg+xml,' + encodeURIComponent(`<svg width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><circle cx="20" cy="20" r="18" fill="#0d9488" stroke="#ffffff" stroke-width="2"/><text x="20" y="26" text-anchor="middle" fill="white" font-size="12" font-weight="bold">${cluster.count}</text></svg>`)
            : currentZoom <= 10
            ? 'data:image/svg+xml,' + encodeURIComponent(`<svg width="30" height="30" viewBox="0 0 30 30" xmlns="http://www.w3.org/2000/svg"><circle cx="15" cy="15" r="13" fill="#059669" stroke="#ffffff" stroke-width="2"/><text x="15" y="20" text-anchor="middle" fill="white" font-size="10" font-weight="bold">${cluster.count}</text></svg>`)
            : 'data:image/svg+xml,' + encodeURIComponent(`<svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10" fill="#2d6a6a" stroke="#ffffff" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="#ffffff"/></svg>`),
          scaledSize: new google.maps.Size(
            currentZoom <= 6 ? 40 : currentZoom <= 10 ? 30 : 24,
            currentZoom <= 6 ? 40 : currentZoom <= 10 ? 30 : 24
          )
        },
        title: cluster.count === 1 ? cluster.builders[0].businessName : `${cluster.count} builders in this area`
      });
      
      // Add click listener
      marker.addListener('click', () => {
        if (cluster.count === 1) {
          onBuilderSelect(cluster.builders[0]);
        } else {
          // Zoom into cluster
          map.setCenter(cluster.center);
          map.setZoom(currentZoom + 2);
        }
      });
      
      newMarkers.push(marker);
    });
    
    setMarkers(newMarkers);
    
    return () => {
      newMarkers.forEach(marker => marker.setMap(null));
    };
  }, [map, builders, currentZoom, createClusters, onBuilderSelect]);

  return (
    <div className="relative">
      <div ref={ref} className="w-full h-[500px] rounded-lg" />
      
      {/* Builder details popup */}
      {selectedBuilder && (
        <div className="absolute top-4 right-4 bg-white rounded-lg shadow-lg p-4 max-w-sm z-10">
          <div className="flex justify-between items-start mb-3">
            <h3 className="font-semibold text-lg">{selectedBuilder.businessName}</h3>
            <button onClick={onCloseDetails} className="text-gray-500 hover:text-gray-700">
              <X className="h-5 w-5" />
            </button>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-gray-500" />
              <span className="text-sm">{selectedBuilder.location}</span>
            </div>
            
            {(selectedBuilder.reviewCount ?? 0) > 0 && (
              <div className="flex items-center gap-2">
                <ThumbsUp className="h-4 w-4 text-primary" />
                <span className="text-sm">{selectedBuilder.reviewCount} buyer reviews</span>
              </div>
            )}

            <div className="flex items-center gap-2">
              <Badge variant={selectedBuilder.maturity === 'Expert' ? 'default' : 'secondary'}>
                {selectedBuilder.maturity}
              </Badge>
              {selectedBuilder.verified && (
                <Badge variant="outline">Verified</Badge>
              )}
            </div>
            
            <p className="text-sm text-gray-600 mt-2">{selectedBuilder.bio}</p>
            
            <div className="flex flex-wrap gap-1 mt-2">
              {selectedBuilder.specialties.map((specialty, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {specialty}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      )}
      
      {/* Zoom level indicator */}
      <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-lg px-3 py-2 text-sm">
        Zoom: {currentZoom} • {clusters.length} clusters • {builders.length} builders
      </div>
    </div>
  );
}

export default function BuilderMap({ zipCode = "10001", radius = 50 }: BuilderMapProps) {
  const [selectedBuilder, setSelectedBuilder] = useState<Builder | null>(null);

  // Load all builders from API (limit=500 ensures map shows all)
  const { data: builders = [], isLoading: buildersLoading } = useQuery({
    queryKey: ['/api/builders', { limit: 500 }],
    queryFn: () => fetch('/api/builders?limit=500').then(r => r.json()),
  });

  const handleBuilderSelect = useCallback((builder: Builder) => {
    setSelectedBuilder(builder);
  }, []);

  const handleCloseDetails = useCallback(() => {
    setSelectedBuilder(null);
  }, []);

  const render = (status: Status) => {
    switch (status) {
      case Status.LOADING:
        return (
          <div className="w-full h-[500px] bg-gray-100 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-2"></div>
              <p className="text-gray-600">Loading Google Maps...</p>
            </div>
          </div>
        );
      case Status.FAILURE:
        return (
          <div className="w-full h-[500px] bg-gray-100 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <p className="text-red-600">Error loading Google Maps</p>
              <p className="text-gray-600 text-sm mt-1">Please check your internet connection</p>
            </div>
          </div>
        );
      case Status.SUCCESS:
        return (
          <MapComponent
            builders={builders}
            onBuilderSelect={handleBuilderSelect}
            selectedBuilder={selectedBuilder}
            onCloseDetails={handleCloseDetails}
          />
        );
    }
  };

  if (buildersLoading) {
    return (
      <div className="w-full h-[500px] bg-gray-100 rounded-lg flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-2"></div>
          <p className="text-gray-600">Loading builders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <Wrapper
        apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}
        render={render}
        libraries={['places']}
      />
    </div>
  );
}