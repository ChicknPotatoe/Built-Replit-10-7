import { useState, useMemo, useEffect } from "react";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useQuery } from "@tanstack/react-query";
import { MapPin, Navigation, Search, X, ChevronDown, ChevronUp } from "lucide-react";

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// ── Canonical furniture taxonomy — single source of truth ─────────────
export const FURNITURE_TAXONOMY = [
  { id: "dining",   label: "Dining Tables", emoji: "🍽️", subtypes: ["Slab Table","Live Edge","Farmhouse","Round","Extendable","Trestle","Pedestal"] },
  { id: "coffee",   label: "Coffee Tables", emoji: "☕", subtypes: ["Lift-top","Nesting","Industrial","Rustic","Ottoman Style","Hairpin Leg"] },
  { id: "desks",    label: "Desks",         emoji: "💻", subtypes: ["Standing Desk","Writing Desk","L-Shaped","Secretary","Corner Desk","Floating"] },
  { id: "bedroom",  label: "Bedroom",       emoji: "🛏️", subtypes: ["Bed Frame","Nightstand","Dresser","Wardrobe","Headboard","Platform Bed"] },
  { id: "shelving", label: "Shelving",      emoji: "📚", subtypes: ["Floating Shelf","Bookcase","Built-in","Ladder Shelf","Wall Unit","Corner Shelf"] },
  { id: "storage",  label: "Storage",       emoji: "🗄️", subtypes: ["Cabinet","Sideboard","TV Console","Entryway Table","Bar Cabinet","Media Center"] },
  { id: "seating",  label: "Seating",       emoji: "🪑", subtypes: ["Dining Chair","Bar Stool","Bench","Ottoman","Sofa Frame","Rocking Chair"] },
  { id: "outdoor",  label: "Outdoor",       emoji: "🌿", subtypes: ["Patio Table","Adirondack Chair","Planter Box","Pergola Bench","Picnic Table","Fire Pit Surround"] },
] as const;

export const FURNITURE_TAXONOMY_LABELS = FURNITURE_TAXONOMY.map(f => f.label);

export const MATERIAL_OPTIONS = [
  "Walnut","White Oak","Red Oak","Maple","Cherry","Pine",
  "Teak","Black Walnut","Reclaimed Wood","Live Edge Slab","Concrete + Wood","Steel + Wood",
];

// ── Leaflet helpers ────────────────────────────────────────────────────
function makePinIcon(highlighted = false) {
  const bg = highlighted ? "#0d9488" : "#334155";
  return L.divIcon({
    html: `<div style="width:22px;height:22px;background:${bg};border:2.5px solid white;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,0.28);"></div>`,
    className: "", iconSize: [22, 22], iconAnchor: [11, 11],
  });
}

function MapController({ center, zoom }: { center: [number, number] | null; zoom?: number }) {
  const map = useMap();
  useEffect(() => {
    const mapSize = map.getSize();
    if (
      center &&
      Number.isFinite(center[0]) &&
      Number.isFinite(center[1]) &&
      mapSize.x > 0 &&
      mapSize.y > 0
    ) {
      try {
        map.flyTo(center, zoom ?? 9, { animate: true, duration: 1.2 });
      } catch {
        // A geocoder or browser location provider can return malformed
        // coordinates. Keep the map usable instead of unmounting the page.
      }
    }
  }, [center, zoom, map]);
  return null;
}

function ZoomTracker({ onChange }: { onChange: (z: number) => void }) {
  useMapEvents({ zoomend(e) { onChange(e.target.getZoom()); } });
  return null;
}

// ── Props ──────────────────────────────────────────────────────────────
interface FilterableBuilderMapProps {
  mapHeight?: number;
  // Controlled mode — when set, internal filter UI is hidden
  controlledType?: string | null;
  controlledSubtype?: string | null;
  controlledMaterials?: string[];
  controlledZip?: string;
  hideFilterBar?: boolean;
}

export default function FilterableBuilderMap({
  mapHeight = 420,
  controlledType,
  controlledSubtype,
  controlledMaterials,
  controlledZip,
  hideFilterBar = false,
}: FilterableBuilderMapProps) {
  // Internal filter state (used when NOT in controlled mode)
  const [internalZipInput, setInternalZipInput] = useState("");
  const [mapCenter, setMapCenter] = useState<[number, number] | null>(null);
  const [mapZoom, setMapZoom] = useState<number | undefined>(undefined);
  const [geoLoading, setGeoLoading] = useState(false);
  const [internalType, setInternalType] = useState<string | null>(null);
  const [internalSubtype, setInternalSubtype] = useState<string | null>(null);
  const [internalMaterials, setInternalMaterials] = useState<Set<string>>(new Set());
  const [showMaterials, setShowMaterials] = useState(false);
  const [selectedBuilder, setSelectedBuilder] = useState<any | null>(null);
  const [zoom, setZoom] = useState(4);

  // Effective filters — controlled takes precedence
  const isControlled = hideFilterBar;
  const activeType    = isControlled ? (controlledType ?? null)      : internalType;
  const activeSubtype = isControlled ? (controlledSubtype ?? null)   : internalSubtype;
  const activeMaterialsList = isControlled ? (controlledMaterials ?? []) : Array.from(internalMaterials);

  const { data: buildersData } = useQuery<any>({ queryKey: ["/api/builders"] });
  const { data: selectedDetails } = useQuery<any>({
    queryKey: ["/api/builders", selectedBuilder?.id],
    enabled: !!selectedBuilder?.id,
  });
  // The public builders endpoint returns an array. Preserve support for the
  // older wrapped response during the transition so maps never silently show
  // an empty maker set.
  const allBuilders: any[] = useMemo(
    () => Array.isArray(buildersData) ? buildersData : buildersData?.builders || [],
    [buildersData]
  );

  // Geocode controlled ZIP when it changes
  useEffect(() => {
    if (!controlledZip || controlledZip.length < 5) return;
    fetch(`https://nominatim.openstreetmap.org/search?postalcode=${encodeURIComponent(controlledZip)}&country=us&format=json&limit=1`, {
      headers: { "Accept-Language": "en" },
    })
      .then(r => r.json())
      .then(data => {
        if (data?.[0]) {
          const lat = Number.parseFloat(data[0].lat);
          const lon = Number.parseFloat(data[0].lon);
          if (Number.isFinite(lat) && Number.isFinite(lon)) {
            setMapCenter([lat, lon]);
            setMapZoom(9);
          }
        }
      })
      .catch(() => {});
  }, [controlledZip]);

  // Filter builders
  const filtered = useMemo(() => {
    return allBuilders.filter(b => {
      const specialties: string[] = Array.isArray(b.specialties) ? b.specialties : [];
      const cats: string[] = Array.isArray(b.furnitureCategories) ? b.furnitureCategories : [];
      const combined = [...specialties, ...cats].map(s => s.toLowerCase());
      const bio = (b.bio || "").toLowerCase();

      if (activeType) {
        const tl = activeType.toLowerCase();
        if (!combined.some(s => s.includes(tl)) && !bio.includes(tl)) return false;
      }
      if (activeSubtype) {
        const sl = activeSubtype.toLowerCase();
        if (!combined.some(s => s.includes(sl)) && !bio.includes(sl)) return false;
      }
      if (activeMaterialsList.length > 0) {
        const matched = activeMaterialsList.some(m => {
          const ml = m.toLowerCase();
          return combined.some(s => s.includes(ml)) || bio.includes(ml);
        });
        if (!matched) return false;
      }
      return true;
    });
  }, [allBuilders, activeType, activeSubtype, activeMaterialsList]);

  const mappable = useMemo(() =>
    filtered.filter(b => {
      const lat = parseFloat(b.latitude);
      const lng = parseFloat(b.longitude);
      return Number.isFinite(lat) && Number.isFinite(lng) && lat !== 0 && lng !== 0;
    }),
  [filtered]);
  const validMapCenter = mapCenter &&
    Number.isFinite(mapCenter[0]) &&
    Number.isFinite(mapCenter[1])
    ? mapCenter
    : null;

  function handleGeo() {
    if (!navigator.geolocation) return;
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const c: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setMapCenter(c); setMapZoom(9); setGeoLoading(false);
      },
      () => setGeoLoading(false),
      { timeout: 8000 }
    );
  }

  async function handleZipSearch() {
    const z = internalZipInput.trim();
    if (!z) return;
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?postalcode=${encodeURIComponent(z)}&country=us&format=json&limit=1`,
        { headers: { "Accept-Language": "en" } }
      );
      const data = await res.json();
      if (data?.[0]) {
        const lat = Number.parseFloat(data[0].lat);
        const lon = Number.parseFloat(data[0].lon);
        if (Number.isFinite(lat) && Number.isFinite(lon)) {
          setMapCenter([lat, lon]);
          setMapZoom(9);
        }
      }
    } catch (_) {}
  }

  function toggleMaterial(m: string) {
    setInternalMaterials(prev => { const n = new Set(prev); n.has(m) ? n.delete(m) : n.add(m); return n; });
  }

  const activeTaxonomy = FURNITURE_TAXONOMY.find(f => f.label === activeType);
  const hasFilters = !!(activeType || activeSubtype || activeMaterialsList.length > 0);

  return (
    <div className="rounded-2xl border border-gray-100 shadow-sm overflow-hidden bg-white">
      {/* ── Filter bar (only in standalone mode) ── */}
      {!hideFilterBar && (
        <div className="border-b border-gray-100 bg-[#fafafa] px-4 pt-3 pb-0">
          {/* ZIP / geo row */}
          <div className="flex items-center gap-2 mb-3">
            <div className="flex items-center gap-1.5 bg-white border border-gray-200 rounded-full px-3 py-1.5 flex-1 max-w-xs shadow-sm">
              <MapPin className="h-3.5 w-3.5 text-gray-400 shrink-0" />
              <input
                type="text" inputMode="numeric" placeholder="ZIP code"
                value={internalZipInput}
                onChange={e => setInternalZipInput(e.target.value.replace(/\D/g, "").slice(0, 5))}
                onKeyDown={e => e.key === "Enter" && handleZipSearch()}
                className="flex-1 text-xs text-gray-700 placeholder:text-gray-400 outline-none bg-transparent w-0 min-w-0"
              />
              {internalZipInput && (
                <button onClick={() => setInternalZipInput("")} className="text-gray-300 hover:text-gray-500 shrink-0">
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
            <button onClick={handleZipSearch} disabled={internalZipInput.length < 5}
              className="flex items-center gap-1 bg-teal-600 hover:bg-teal-700 disabled:bg-gray-200 disabled:text-gray-400 text-white text-xs font-medium px-3 py-1.5 rounded-full transition-colors shrink-0">
              <Search className="h-3 w-3" /> Go
            </button>
            <button onClick={handleGeo} disabled={geoLoading} title="Use my location"
              className="flex items-center gap-1 bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 text-xs font-medium px-3 py-1.5 rounded-full transition-colors shrink-0">
              <Navigation className={`h-3 w-3 ${geoLoading ? "animate-spin text-teal-500" : ""}`} />
              <span className="hidden sm:inline">Near me</span>
            </button>
            {hasFilters && (
              <button onClick={() => { setInternalType(null); setInternalSubtype(null); setInternalMaterials(new Set()); }}
                className="text-xs text-red-400 hover:text-red-600 shrink-0 flex items-center gap-0.5">
                <X className="h-3 w-3" /> Clear
              </button>
            )}
            <span className="ml-auto text-xs text-gray-400 shrink-0 hidden sm:block">
              {mappable.length} maker{mappable.length !== 1 ? "s" : ""} on map
            </span>
          </div>

          {/* Type chips */}
          <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
            <button onClick={() => { setInternalType(null); setInternalSubtype(null); }}
              className={`flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-full border whitespace-nowrap transition-all shrink-0 ${
                !internalType ? "bg-stone-900 text-white border-stone-900" : "bg-white text-stone-500 border-stone-200 hover:border-stone-400"
              }`}>All</button>
            {FURNITURE_TAXONOMY.map(f => (
              <button key={f.id}
                onClick={() => { if (internalType === f.label) { setInternalType(null); setInternalSubtype(null); } else { setInternalType(f.label); setInternalSubtype(null); } }}
                className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border whitespace-nowrap transition-all shrink-0 ${
                  internalType === f.label ? "bg-teal-600 text-white border-teal-600" : "bg-white text-stone-500 border-stone-200 hover:border-stone-400"
                }`}>
                <span>{f.emoji}</span> {f.label}
              </button>
            ))}
          </div>

          {/* Sub-type chips */}
          {activeTaxonomy && (
            <div className="flex gap-1.5 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
              {activeTaxonomy.subtypes.map((st: string) => (
                <button key={st} onClick={() => setInternalSubtype(internalSubtype === st ? null : st)}
                  className={`text-[11px] font-medium px-2.5 py-1 rounded-full border whitespace-nowrap transition-all shrink-0 ${
                    internalSubtype === st ? "bg-amber-500 text-white border-amber-500" : "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100"
                  }`}>{st}</button>
              ))}
            </div>
          )}

          {/* Materials */}
          <div className="pb-2">
            <button onClick={() => setShowMaterials(v => !v)}
              className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-800 transition-colors">
              {showMaterials ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
              Material
              {internalMaterials.size > 0 && (
                <span className="ml-1 bg-teal-100 text-teal-700 text-[10px] font-semibold rounded-full px-1.5">{internalMaterials.size}</span>
              )}
            </button>
            {showMaterials && (
              <div className="flex gap-1.5 flex-wrap mt-1.5 pb-1">
                {MATERIAL_OPTIONS.map(m => (
                  <button key={m} onClick={() => toggleMaterial(m)}
                    className={`text-[11px] font-medium px-2.5 py-1 rounded-full border transition-all ${
                      internalMaterials.has(m) ? "bg-stone-800 text-white border-stone-800" : "bg-white text-stone-600 border-stone-200 hover:border-stone-400"
                    }`}>{m}</button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Map ── */}
      <div style={{ height: mapHeight }} className="relative">
        <MapContainer center={[39.8, -98.6]} zoom={4} style={{ width: "100%", height: "100%" }} scrollWheelZoom>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ZoomTracker onChange={setZoom} />
          {validMapCenter && <MapController center={validMapCenter} zoom={mapZoom} />}

          {mappable.map(b => (
            <Marker key={b.id}
              position={[parseFloat(b.latitude), parseFloat(b.longitude)]}
              icon={makePinIcon(selectedBuilder?.id === b.id)}
              eventHandlers={{ click: () => setSelectedBuilder(selectedBuilder?.id === b.id ? null : b) }}
            />
          ))}
        </MapContainer>

        {/* Builder popup */}
        {selectedBuilder && (
          <div className="absolute inset-x-3 top-3 bottom-3 sm:inset-x-auto sm:top-0 sm:right-0 sm:bottom-0 sm:w-[360px] z-[1000] bg-white rounded-2xl sm:rounded-none sm:border-l border border-gray-100 shadow-xl p-5 overflow-y-auto">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-stone-800 text-sm leading-tight truncate" style={{ fontFamily: "Playfair Display, serif" }}>
                  {selectedDetails?.businessName || selectedBuilder.businessName}
                </p>
                <p className="text-xs text-stone-500 mt-0.5 flex items-center gap-1">
                  <MapPin className="h-2.5 w-2.5 shrink-0" />
                  {selectedDetails?.location || selectedBuilder.nearestCity || selectedBuilder.location || "—"}
                </p>
              </div>
              <button aria-label="Close builder details" onClick={() => setSelectedBuilder(null)} className="text-gray-400 hover:text-gray-700 shrink-0 rounded-full p-1 hover:bg-gray-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-5 border-t-2 border-teal-600 pt-3">
              <p className="text-[10px] uppercase tracking-[0.16em] text-stone-400 mb-2">About the maker</p>
              {(selectedDetails?.bio || selectedBuilder.bio) ? (
                <p className="text-sm text-stone-600 leading-6 whitespace-pre-wrap">{selectedDetails?.bio || selectedBuilder.bio}</p>
              ) : <p className="text-sm text-stone-400">This maker has not added a bio yet.</p>}
            </div>
            <div className="flex gap-1 flex-wrap mt-2">
              {(selectedDetails?.specialties || selectedBuilder.specialties || []).map((s: string) => (
                <span key={s} className="text-[10px] bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full">{s}</span>
              ))}
              {(selectedDetails?.verified ?? selectedBuilder.verified) && (
                <span className="text-[10px] bg-stone-100 text-stone-500 px-2 py-0.5 rounded-full">✓ Verified</span>
              )}
            </div>
            <div className="mt-5 space-y-2 text-xs text-stone-500">
              {(selectedDetails?.websiteUrl || selectedDetails?.instagramUrl) && <p>Online: {[selectedDetails.websiteUrl, selectedDetails.instagramUrl].filter(Boolean).join(" · ")}</p>}
              {selectedDetails?.hourlyRate && <p>Starting rate: ${selectedDetails.hourlyRate}/hr</p>}
            </div>
          </div>
        )}

        {/* Count badge — mobile only */}
        <div className="absolute bottom-3 right-3 z-[1000] bg-white/90 backdrop-blur-sm border border-gray-100 rounded-full shadow px-3 py-1.5 text-xs text-stone-600 pointer-events-none sm:hidden">
          {mappable.length} makers
        </div>
      </div>
    </div>
  );
}
