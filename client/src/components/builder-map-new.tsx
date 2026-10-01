import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { ThumbsUp } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import L from 'leaflet';
import { MapBuilderDetails } from '@/components/map-builder-details';

// Fix Leaflet default icon paths broken by bundlers
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

interface Builder {
  id: number;
  businessName: string;
  bio: string;
  specialties: string[];
  location: string;
  latitude: string;
  longitude: string;
  rating: string;
  reviewCount: number;
  verified: boolean;
}

interface Cluster {
  key: string;
  lat: number;
  lng: number;
  count: number;
  builders: Builder[];
}

const STATE_NAME_TO_CODE: Record<string, string> = {
  Alabama:'AL', Alaska:'AK', Arizona:'AZ', Arkansas:'AR', California:'CA',
  Colorado:'CO', Connecticut:'CT', Delaware:'DE', Florida:'FL', Georgia:'GA',
  Hawaii:'HI', Idaho:'ID', Illinois:'IL', Indiana:'IN', Iowa:'IA',
  Kansas:'KS', Kentucky:'KY', Louisiana:'LA', Maine:'ME', Maryland:'MD',
  Massachusetts:'MA', Michigan:'MI', Minnesota:'MN', Mississippi:'MS', Missouri:'MO',
  Montana:'MT', Nebraska:'NE', Nevada:'NV', 'New Hampshire':'NH', 'New Jersey':'NJ',
  'New Mexico':'NM', 'New York':'NY', 'North Carolina':'NC', 'North Dakota':'ND', Ohio:'OH',
  Oklahoma:'OK', Oregon:'OR', Pennsylvania:'PA', 'Rhode Island':'RI', 'South Carolina':'SC',
  'South Dakota':'SD', Tennessee:'TN', Texas:'TX', Utah:'UT', Vermont:'VT',
  Virginia:'VA', Washington:'WA', 'West Virginia':'WV', Wisconsin:'WI', Wyoming:'WY',
};

const REGION_CENTERS: Record<string, [number, number]> = {
  Northeast:    [42.5, -74.0],
  Southeast:    [33.5, -84.0],
  Midwest:      [41.8, -87.6],
  Southwest:    [34.0, -106.0],
  'West Coast': [37.8, -122.4],
  'Alaska/Hawaii':[21.3, -157.8],
  Other:        [39.8, -98.6],
};

const REGION_MAPPING: Record<string, string> = {
  ME:'Northeast', NH:'Northeast', VT:'Northeast', MA:'Northeast', RI:'Northeast', CT:'Northeast',
  NY:'Northeast', NJ:'Northeast', PA:'Northeast', DE:'Northeast', MD:'Northeast', DC:'Northeast',
  VA:'Southeast', WV:'Southeast', KY:'Southeast', TN:'Southeast', NC:'Southeast', SC:'Southeast',
  GA:'Southeast', FL:'Southeast', AL:'Southeast', MS:'Southeast', AR:'Southeast', LA:'Southeast',
  OH:'Midwest', IN:'Midwest', IL:'Midwest', MI:'Midwest', WI:'Midwest', MN:'Midwest',
  IA:'Midwest', MO:'Midwest', ND:'Midwest', SD:'Midwest', NE:'Midwest', KS:'Midwest',
  TX:'Southwest', OK:'Southwest', NM:'Southwest', AZ:'Southwest', CO:'Southwest', UT:'Southwest',
  NV:'Southwest', WY:'Southwest', MT:'Southwest', ID:'Southwest',
  CA:'West Coast', OR:'West Coast', WA:'West Coast',
  AK:'Alaska/Hawaii', HI:'Alaska/Hawaii',
  BC:'West Coast', ON:'Northeast',
};

function getStateCode(location: string): string {
  const raw = (location || '').split(',').pop()?.trim() || '';
  if (raw.length <= 3) return raw.toUpperCase();
  return STATE_NAME_TO_CODE[raw] || '';
}

function buildClusters(builders: Builder[], zoom: number): Cluster[] {
  const valid = builders.filter(b => {
    const lat = parseFloat(b.latitude);
    const lng = parseFloat(b.longitude);
    return Number.isFinite(lat) && Number.isFinite(lng) && lat !== 0 && lng !== 0 &&
      Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
  });

  if (zoom <= 6) {
    const map: Record<string, Cluster> = {};
    valid.forEach(b => {
      const code = getStateCode(b.location);
      const region = REGION_MAPPING[code] || 'Other';
      if (!map[region]) {
        const [lat, lng] = REGION_CENTERS[region] || REGION_CENTERS.Other;
        map[region] = { key: region, lat, lng, count: 0, builders: [] };
      }
      map[region].builders.push(b);
      map[region].count++;
    });
    return Object.values(map);
  }

  if (zoom <= 10) {
    const map: Record<string, Cluster> = {};
    valid.forEach(b => {
      const lat = parseFloat(b.latitude);
      const lng = parseFloat(b.longitude);
      const gridLat = Math.floor(lat * 5) / 5;
      const gridLng = Math.floor(lng * 5) / 5;
      const key = `${gridLat},${gridLng}`;
      if (!map[key]) {
        map[key] = { key, lat: gridLat + 0.1, lng: gridLng + 0.1, count: 0, builders: [] };
      }
      map[key].builders.push(b);
      map[key].count++;
    });
    return Object.values(map);
  }

  return valid.map(b => ({
    key: b.id.toString(),
    lat: parseFloat(b.latitude),
    lng: parseFloat(b.longitude),
    count: 1,
    builders: [b],
  }));
}

function makeClusterIcon(count: number, zoom: number) {
  const size = zoom <= 6 ? 46 : zoom <= 10 ? 34 : 24;
  const fs = zoom <= 6 ? 14 : zoom <= 10 ? 12 : 10;
  return L.divIcon({
    html: `<div style="
      width:${size}px;height:${size}px;
      background:#0d9488;
      border:2.5px solid white;
      border-radius:50%;
      display:flex;align-items:center;justify-content:center;
      color:white;font-weight:700;font-size:${fs}px;
      box-shadow:0 2px 8px rgba(0,0,0,0.25);
      font-family:sans-serif;
    ">${count}</div>`,
    className: '',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function ZoomTracker({ onChange }: { onChange: (z: number) => void }) {
  useMapEvents({ zoomend(e) { onChange(e.target.getZoom()); } });
  return null;
}

function ClusterMarkers({ clusters, zoom, onSelect }: {
  clusters: Cluster[];
  zoom: number;
  onSelect: (b: Builder | null, cluster?: Cluster) => void;
}) {
  const map = useMap();
  const activateCluster = (cluster: Cluster) => {
    if (cluster.count === 1) onSelect(cluster.builders[0]);
    else map.flyTo([cluster.lat, cluster.lng], Math.min(map.getZoom() + 3, 12), { animate: true, duration: 0.7 });
  };

  return (
    <>
      {clusters.map(c => (
        <Marker
          key={c.key}
          position={[c.lat, c.lng]}
          icon={makeClusterIcon(c.count, zoom)}
          title={c.count === 1 ? c.builders[0].businessName || 'Furniture maker' : `${c.count} builders in this area`}
          eventHandlers={{
            click: () => activateCluster(c),
            keydown: (event: any) => {
              const key = event.originalEvent?.key;
              if (key !== 'Enter' && key !== ' ' && key !== 'Spacebar') return;
              event.originalEvent.preventDefault();
              event.originalEvent.stopPropagation();
              activateCluster(c);
            },
          }}
        />
      ))}
    </>
  );
}

export default function BuilderMap() {
  const [zoom, setZoom] = useState(4);
  const [selected, setSelected] = useState<Builder | null>(null);
  const { data: selectedDetails } = useQuery<any>({
    queryKey: ['/api/builders', selected?.id],
    enabled: !!selected?.id,
  });

  const { data: buildersData, isLoading, isError } = useQuery<Builder[]>({
    queryKey: ['/api/builders', { limit: 500 }],
    queryFn: async () => {
      const response = await fetch('/api/builders?limit=500');
      if (!response.ok) throw new Error('Failed to fetch builders');
      return response.json();
    },
  });
  const builders = Array.isArray(buildersData) ? buildersData : [];

  const clusters = buildClusters(builders, zoom);
  const visibleCount = builders.filter(b => {
    const lat = parseFloat(b.latitude);
    const lng = parseFloat(b.longitude);
    return Number.isFinite(lat) && Number.isFinite(lng) && lat !== 0 && lng !== 0 &&
      Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
  }).length;

  if (isLoading) {
    return (
      <div className="w-full h-[500px] bg-gray-50 rounded-lg flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-2" />
          <p className="text-gray-500 text-sm">Loading builders...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="w-full h-[500px] bg-gray-50 rounded-lg flex items-center justify-center p-6 text-center text-sm text-red-700" role="alert">
        Builders could not be loaded. Please try again later.
      </div>
    );
  }

  if (buildersData !== undefined && !Array.isArray(buildersData)) {
    return (
      <div className="w-full h-[500px] bg-gray-50 rounded-lg flex items-center justify-center p-6 text-center text-sm text-red-700" role="alert">
        Builder data could not be loaded. Please try again later.
      </div>
    );
  }

  return (
    <div className="relative w-full">
      <MapContainer
        center={[39.8, -98.6]}
        zoom={4}
        style={{ width: '100%', height: 500, borderRadius: 8 }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ZoomTracker onChange={setZoom} />
        <ClusterMarkers clusters={clusters} zoom={zoom} onSelect={(b) => setSelected(b)} />
      </MapContainer>

      {visibleCount === 0 && (
        <div className="absolute left-1/2 top-4 z-[1000] -translate-x-1/2 rounded-lg bg-white/95 px-4 py-2 text-center text-xs text-gray-600 shadow" role="status">
          No builders with mappable locations are available.
        </div>
      )}

      {/* Count indicator */}
      <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg shadow px-3 py-1.5 text-xs text-gray-600 z-[1000] pointer-events-none">
        {clusters.length} {zoom <= 6 ? 'regions' : zoom <= 10 ? 'areas' : 'builders'} · {visibleCount} total
      </div>

      {/* Builder detail panel */}
      {selected && (
        <div className="absolute inset-x-3 top-3 bottom-3 sm:inset-x-auto sm:top-0 sm:right-0 sm:bottom-0 sm:w-[360px] bg-white rounded-xl sm:rounded-none shadow-lg border-l border-gray-100 p-5 z-[1000] overflow-y-auto">
          <MapBuilderDetails
            builder={{ ...selected, ...selectedDetails }}
            onClose={() => setSelected(null)}
          />
          {(selectedDetails?.reviewCount ?? selected.reviewCount ?? 0) > 0 && (
            <div className="mt-4 flex items-center gap-1.5 text-xs text-gray-500">
              <ThumbsUp className="h-3 w-3 text-primary" />
              {selectedDetails?.reviewCount || selected.reviewCount} reviews
            </div>
          )}
          {(selectedDetails?.verified ?? selected.verified) && (
            <Badge variant="outline" className="mt-2 text-[10px]">Verified</Badge>
          )}
        </div>
      )}
    </div>
  );
}
