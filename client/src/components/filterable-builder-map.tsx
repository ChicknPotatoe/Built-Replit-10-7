import { useState, useMemo, useEffect, useCallback } from "react";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useQuery } from "@tanstack/react-query";
import { MapPin, Navigation, Search, X, ChevronDown, ChevronUp } from "lucide-react";

// Fix Leaflet icon paths
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// ── Canonical Furniture Taxonomy ──────────────────────────────────────
// This is the single source of truth used by both the map filters
// and the admin builders table furnitureCategories column.
export const FURNITURE_TAXONOMY = [
  {
    id: "dining",
    label: "Dining Tables",
    emoji: "🍽️",
    subtypes: ["Slab Table", "Live Edge", "Farmhouse", "Round", "Extendable", "Trestle", "Pedestal"],
  },
  {
    id: "coffee",
    label: "Coffee Tables",
    emoji: "☕",
    subtypes: ["Lift-top", "Nesting", "Industrial", "Rustic", "Ottoman Style", "Hairpin Leg"],
  },
  {
    id: "desks",
    label: "Desks",
    emoji: "💻",
    subtypes: ["Standing Desk", "Writing Desk", "L-Shaped", "Secretary", "Corner Desk", "Floating"],
  },
  {
    id: "bedroom",
    label: "Bedroom",
    emoji: "🛏️",
    subtypes: ["Bed Frame", "Nightstand", "Dresser", "Wardrobe", "Headboard", "Platform Bed"],
  },
  {
    id: "shelving",
    label: "Shelving",
    emoji: "📚",
    subtypes: ["Floating Shelf", "Bookcase", "Built-in", "Ladder Shelf", "Wall Unit", "Corner Shelf"],
  },
  {
    id: "storage",
    label: "Storage",
    emoji: "🗄️",
    subtypes: ["Cabinet", "Sideboard", "TV Console", "Entryway Table", "Bar Cabinet", "Media Center"],
  },
  {
    id: "seating",
    label: "Seating",
    emoji: "🪑",
    subtypes: ["Dining Chair", "Bar Stool", "Bench", "Ottoman", "Sofa Frame", "Rocking Chair"],
  },
  {
    id: "outdoor",
    label: "Outdoor",
    emoji: "🌿",
    subtypes: ["Patio Table", "Adirondack Chair", "Planter Box", "Pergola Bench", "Picnic Table", "Fire Pit Surround"],
  },
] as const;

export const FURNITURE_TAXONOMY_LABELS = FURNITURE_TAXONOMY.map(f => f.label);

export const MATERIAL_OPTIONS = [
  "Walnut", "White Oak", "Red Oak", "Maple", "Cherry",
  "Pine", "Teak", "Black Walnut", "Reclaimed Wood", "Live Edge Slab",
  "Concrete + Wood", "Steel + Wood",
];

// ── Leaflet helpers ────────────────────────────────────────────────────
function makePinIcon(highlighted = false) {
  const bg = highlighted ? "#0d9488" : "#334155";
  return L.divIcon({
    html: `<div style="width:22px;height:22px;background:${bg};border:2.5px solid white;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,0.28);"></div>`,
    className: "",
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  });
}

function MapController({ center, zoom }: { center: [number, number] | null; zoom?: number }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.flyTo(center, zoom ?? 9, { animate: true, duration: 1.2 });
  }, [center, zoom, map]);
  return null;
}

function ZoomTracker({ onChange }: { onChange: (z: number) => void }) {
  useMapEvents({ zoomend(e) { onChange(e.target.getZoom()); } });
  return null;
}

// ── Main component ─────────────────────────────────────────────────────
interface FilterableBuilderMapProps {
  /** Optional fixed height for the map canvas (defaults to 420px) */
  mapHeight?: number;
}

export default function FilterableBuilderMap({ mapHeight = 420 }: FilterableBuilderMapProps) {
  const [zip, setZip] = useState("");
  const [zipInput, setZipInput] = useState("");
  const [geoCenter, setGeoCenter] = useState<[number, number] | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number] | null>(null);
  const [mapZoom, setMapZoom] = useState<number | undefined>(undefined);
  const [geoLoading, setGeoLoading] = useState(false);
  const [activeType, setActiveType] = useState<string | null>(null);
  const [activeSubtype, setActiveSubtype] = useState<string | null>(null);
  const [activeMaterials, setActiveMaterials] = useState<Set<string>>(new Set());
  const [showMaterials, setShowMaterials] = useState(false);
  const [selectedBuilder, setSelectedBuilder] = useState<any | null>(null);
  const [zoom, setZoom] = useState(4);

  const { data: buildersData } = useQuery<any>({ queryKey: ["/api/builders"] });
  const allBuilders: any[] = useMemo(() => buildersData?.builders || [], [buildersData]);

  // Filter builders based on type / subtype / material
  const filtered = useMemo(() => {
    return allBuilders.filter(b => {
      const specialties: string[] = Array.isArray(b.specialties) ? b.specialties : [];
      const cats: string[] = Array.isArray(b.furnitureCategories) ? b.furnitureCategories : [];
      const combined = [...specialties, ...cats].map(s => s.toLowerCase());
      const bio = (b.bio || "").toLowerCase();

      if (activeType) {
        const typeLower = activeType.toLowerCase();
        const typeMatch = combined.some(s => s.includes(typeLower)) || bio.includes(typeLower);
        if (!typeMatch) return false;
      }
      if (activeSubtype) {
        const sub = activeSubtype.toLowerCase();
        const subMatch = combined.some(s => s.includes(sub)) || bio.includes(sub);
        if (!subMatch) return false;
      }
      if (activeMaterials.size > 0) {
        const matched = [...activeMaterials].some(m => {
          const ml = m.toLowerCase();
          return combined.some(s => s.includes(ml)) || bio.includes(ml);
        });
        if (!matched) return false;
      }
      return true;
    });
  }, [allBuilders, activeType, activeSubtype, activeMaterials]);

  // Builders with valid coords
  const mappable = useMemo(() =>
    filtered.filter(b => {
      const lat = parseFloat(b.latitude);
      const lng = parseFloat(b.longitude);
      return !isNaN(lat) && !isNaN(lng) && lat !== 0 && lng !== 0;
    }),
  [filtered]);

  // Geo: use browser location
  function handleGeo() {
    if (!navigator.geolocation) return;
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const center: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setGeoCenter(center);
        setMapCenter(center);
        setMapZoom(9);
        setGeoLoading(false);
      },
      () => setGeoLoading(false),
      { timeout: 8000 }
    );
  }

  // ZIP: geocode via Nominatim
  async function handleZipSearch() {
    const z = zipInput.trim();
    if (!z) return;
    setZip(z);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?postalcode=${encodeURIComponent(z)}&country=us&format=json&limit=1`,
        { headers: { "Accept-Language": "en" } }
      );
      const data = await res.json();
      if (data && data[0]) {
        const center: [number, number] = [parseFloat(data[0].lat), parseFloat(data[0].lon)];
        setMapCenter(center);
        setMapZoom(9);
      }
    } catch (_) {}
  }

  function clearFilters() {
    setActiveType(null);
    setActiveSubtype(null);
    setActiveMaterials(new Set());
  }

  function toggleMaterial(m: string) {
    setActiveMaterials(prev => {
      const next = new Set(prev);
      if (next.has(m)) next.delete(m); else next.add(m);
      return next;
    });
  }

  const activeTaxonomy = FURNITURE_TAXONOMY.find(f => f.label === activeType);
  const hasFilters = !!(activeType || activeSubtype || activeMaterials.size > 0);

  return (
    <div className="rounded-2xl border border-gray-100 shadow-sm overflow-hidden bg-white">

      {/* ── Filter bar ── */}
      <div className="border-b border-gray-100 bg-[#fafafa] px-4 pt-3 pb-0">

        {/* ZIP / geo row */}
        <div className="flex items-center gap-2 mb-3">
          <div className="flex items-center gap-1.5 bg-white border border-gray-200 rounded-full px-3 py-1.5 flex-1 max-w-xs shadow-sm">
            <MapPin className="h-3.5 w-3.5 text-gray-400 shrink-0" />
            <input
              type="text"
              inputMode="numeric"
              placeholder="ZIP code"
              value={zipInput}
              onChange={e => setZipInput(e.target.value.replace(/\D/g, "").slice(0, 5))}
              onKeyDown={e => e.key === "Enter" && handleZipSearch()}
              className="flex-1 text-xs text-gray-700 placeholder:text-gray-400 outline-none bg-transparent w-0 min-w-0"
            />
            {zipInput && (
              <button onClick={() => { setZipInput(""); setZip(""); }} className="text-gray-300 hover:text-gray-500 shrink-0">
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
          <button
            onClick={handleZipSearch}
            disabled={zipInput.length < 5}
            className="flex items-center gap-1 bg-teal-600 hover:bg-teal-700 disabled:bg-gray-200 disabled:text-gray-400 text-white text-xs font-medium px-3 py-1.5 rounded-full transition-colors shrink-0"
          >
            <Search className="h-3 w-3" /> Go
          </button>
          <button
            onClick={handleGeo}
            disabled={geoLoading}
            title="Use my location"
            className="flex items-center gap-1 bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 text-xs font-medium px-3 py-1.5 rounded-full transition-colors shrink-0"
          >
            <Navigation className={`h-3 w-3 ${geoLoading ? "animate-spin text-teal-500" : ""}`} />
            <span className="hidden sm:inline">Near me</span>
          </button>
          {hasFilters && (
            <button onClick={clearFilters} className="text-xs text-red-400 hover:text-red-600 shrink-0 flex items-center gap-0.5">
              <X className="h-3 w-3" /> Clear
            </button>
          )}
          <span className="ml-auto text-xs text-gray-400 shrink-0 hidden sm:block">
            {mappable.length} maker{mappable.length !== 1 ? "s" : ""} on map
          </span>
        </div>

        {/* Type chips */}
        <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
          <button
            onClick={() => { setActiveType(null); setActiveSubtype(null); }}
            className={`flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-full border whitespace-nowrap transition-all shrink-0 ${
              !activeType ? "bg-stone-900 text-white border-stone-900" : "bg-white text-stone-500 border-stone-200 hover:border-stone-400"
            }`}
          >
            All
          </button>
          {FURNITURE_TAXONOMY.map(f => (
            <button
              key={f.id}
              onClick={() => {
                if (activeType === f.label) { setActiveType(null); setActiveSubtype(null); }
                else { setActiveType(f.label); setActiveSubtype(null); }
              }}
              className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border whitespace-nowrap transition-all shrink-0 ${
                activeType === f.label
                  ? "bg-teal-600 text-white border-teal-600"
                  : "bg-white text-stone-500 border-stone-200 hover:border-stone-400"
              }`}
            >
              <span>{f.emoji}</span> {f.label}
            </button>
          ))}
        </div>

        {/* Sub-type chips — only when a type is selected */}
        {activeTaxonomy && (
          <div className="flex gap-1.5 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
            {activeTaxonomy.subtypes.map((st: string) => (
              <button
                key={st}
                onClick={() => setActiveSubtype(activeSubtype === st ? null : st)}
                className={`text-[11px] font-medium px-2.5 py-1 rounded-full border whitespace-nowrap transition-all shrink-0 ${
                  activeSubtype === st
                    ? "bg-amber-500 text-white border-amber-500"
                    : "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        )}

        {/* Materials toggle row */}
        <div className="pb-2">
          <button
            onClick={() => setShowMaterials(v => !v)}
            className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-800 transition-colors"
          >
            {showMaterials ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            Material
            {activeMaterials.size > 0 && (
              <span className="ml-1 bg-teal-100 text-teal-700 text-[10px] font-semibold rounded-full px-1.5">{activeMaterials.size}</span>
            )}
          </button>
          {showMaterials && (
            <div className="flex gap-1.5 flex-wrap mt-1.5 pb-1">
              {MATERIAL_OPTIONS.map(m => (
                <button
                  key={m}
                  onClick={() => toggleMaterial(m)}
                  className={`text-[11px] font-medium px-2.5 py-1 rounded-full border transition-all ${
                    activeMaterials.has(m)
                      ? "bg-stone-800 text-white border-stone-800"
                      : "bg-white text-stone-600 border-stone-200 hover:border-stone-400"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Map ── */}
      <div style={{ height: mapHeight }} className="relative">
        <MapContainer
          center={[39.8, -98.6]}
          zoom={4}
          style={{ width: "100%", height: "100%" }}
          scrollWheelZoom
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ZoomTracker onChange={setZoom} />
          {mapCenter && <MapController center={mapCenter} zoom={mapZoom} />}

          {mappable.map(b => (
            <Marker
              key={b.id}
              position={[parseFloat(b.latitude), parseFloat(b.longitude)]}
              icon={makePinIcon(selectedBuilder?.id === b.id)}
              eventHandlers={{ click: () => setSelectedBuilder(selectedBuilder?.id === b.id ? null : b) }}
            />
          ))}
        </MapContainer>

        {/* Selected builder popup */}
        {selectedBuilder && (
          <div className="absolute top-3 left-3 right-3 sm:left-3 sm:right-auto sm:w-72 z-[1000] bg-white rounded-2xl shadow-xl border border-gray-100 p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-stone-800 text-sm leading-tight truncate" style={{ fontFamily: "Playfair Display, serif" }}>
                  {selectedBuilder.businessName}
                </p>
                <p className="text-xs text-stone-500 mt-0.5 flex items-center gap-1">
                  <MapPin className="h-2.5 w-2.5 shrink-0" />
                  {selectedBuilder.nearestCity || selectedBuilder.location || "—"}
                </p>
              </div>
              <button onClick={() => setSelectedBuilder(null)} className="text-gray-300 hover:text-gray-500 shrink-0">
                <X className="h-4 w-4" />
              </button>
            </div>

            {selectedBuilder.bio && (
              <p className="text-xs text-stone-400 mt-2 line-clamp-2 leading-relaxed">{selectedBuilder.bio}</p>
            )}

            <div className="flex gap-1 flex-wrap mt-2">
              {(selectedBuilder.specialties || []).slice(0, 3).map((s: string) => (
                <span key={s} className="text-[10px] bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full">{s}</span>
              ))}
              {selectedBuilder.verified && (
                <span className="text-[10px] bg-stone-100 text-stone-500 px-2 py-0.5 rounded-full">✓ Verified</span>
              )}
            </div>

            <a
              href={`/builder/${selectedBuilder.id}`}
              className="mt-3 block text-center text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-full py-2 transition-colors"
            >
              View profile →
            </a>
          </div>
        )}

        {/* Count badge */}
        <div className="absolute bottom-3 right-3 z-[1000] bg-white/90 backdrop-blur-sm border border-gray-100 rounded-full shadow px-3 py-1.5 text-xs text-stone-600 pointer-events-none sm:hidden">
          {mappable.length} makers
        </div>
      </div>
    </div>
  );
}
