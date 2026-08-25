import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useQuery } from '@tanstack/react-query';
import { X, MapPin, ThumbsUp } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import L from 'leaflet';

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
  maturity: string;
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
    return !isNaN(lat) && !isNaN(lng) && lat !== 0 && lng !== 0;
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
  return (
    <>
      {clusters.map(c => (
        <Marker
          key={c.key}
          position={[c.lat, c.lng]}
          icon={makeClusterIcon(c.count, zoom)}
          eventHandlers={{
            click: () => {
              if (c.count === 1) onSelect(c.builders[0]);
              else onSelect(null, c);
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

  const { data: builders = [], isLoading } = useQuery<Builder[]>({
    queryKey: ['/api/builders', { limit: 500 }],
    queryFn: () => fetch('/api/builders?limit=500').then(r => r.json()),
  });

  const clusters = buildClusters(builders, zoom);
  const visibleCount = builders.filter(b => {
    const lat = parseFloat(b.latitude);
    return !isNaN(lat) && lat !== 0;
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

      {/* Count indicator */}
      <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg shadow px-3 py-1.5 text-xs text-gray-600 z-[1000] pointer-events-none">
        {clusters.length} {zoom <= 6 ? 'regions' : zoom <= 10 ? 'areas' : 'builders'} · {visibleCount} total
      </div>

      {/* Builder detail panel */}
      {selected && (
        <div className="absolute inset-x-3 top-3 bottom-3 sm:inset-x-auto sm:top-0 sm:right-0 sm:bottom-0 sm:w-[360px] bg-white rounded-xl sm:rounded-none shadow-lg border-l border-gray-100 p-5 z-[1000] overflow-y-auto">
          <div className="flex justify-between items-start mb-2">
            <div>
              <h3 className="font-semibold text-sm leading-tight pr-2">{selectedDetails?.businessName || selected.businessName}</h3>
              <p className="text-xs text-gray-500 mt-1"><MapPin className="inline h-3 w-3 mr-1" />{selectedDetails?.location || selected.location}</p>
            </div>
            <button aria-label="Close builder details" onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-700 flex-shrink-0 rounded-full p-1 hover:bg-gray-100">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="mt-5 border-t-2 border-teal-600 pt-3 space-y-3">
            <p className="text-[10px] uppercase tracking-[0.16em] text-gray-400">About the maker</p>
            <p className="text-sm text-gray-600 leading-6 whitespace-pre-wrap">{selectedDetails?.bio || selected.bio || 'This maker has not added a bio yet.'}</p>
            {(selectedDetails?.reviewCount ?? selected.reviewCount ?? 0) > 0 && (
              <div className="flex items-center gap-1.5 text-xs text-gray-500"><ThumbsUp className="h-3 w-3 text-primary" />{selectedDetails?.reviewCount || selected.reviewCount} reviews</div>
            )}
            <div className="flex gap-1 flex-wrap">
              {(selectedDetails?.specialties || selected.specialties || []).map((s: string) => <Badge key={s} variant="secondary" className="text-[10px]">{s}</Badge>)}
              <Badge variant={selectedDetails?.maturity === 'Expert' || selected.maturity === 'Expert' ? 'default' : 'secondary'} className="text-[10px]">
                {selectedDetails?.maturity || selected.maturity}
              </Badge>
              {(selectedDetails?.verified ?? selected.verified) && <Badge variant="outline" className="text-[10px]">Verified</Badge>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
