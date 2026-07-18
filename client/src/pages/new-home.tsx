import { useState, useMemo, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { Search, MapPin, Heart, ChevronRight, SlidersHorizontal, Map, List, Hammer, ArrowRight, CheckCircle, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

// Fix Leaflet icon paths
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

function makePinIcon(label: string) {
  return L.divIcon({
    html: `<div style="
      background:#0d9488;border:2.5px solid white;border-radius:50%;
      width:30px;height:30px;display:flex;align-items:center;justify-content:center;
      color:white;font-weight:700;font-size:10px;box-shadow:0 2px 8px rgba(0,0,0,0.22);
      font-family:sans-serif;white-space:nowrap;padding:0 4px;
    ">${label}</div>`,
    className: "",
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
}

const FURNITURE_FILTERS = [
  { id: "dining-table",  label: "Dining Tables",  emoji: "🍽️" },
  { id: "coffee-table",  label: "Coffee Tables",  emoji: "☕" },
  { id: "desk",          label: "Desks",           emoji: "💻" },
  { id: "bed-frame",     label: "Bedroom",         emoji: "🛏️" },
  { id: "shelving",      label: "Shelving",        emoji: "📚" },
  { id: "cabinet",       label: "Storage",         emoji: "🗄️" },
  { id: "chair",         label: "Seating",         emoji: "🪑" },
  { id: "outdoor",       label: "Outdoor",         emoji: "🌿" },
];

const GRADIENTS = [
  "from-amber-50 to-amber-100",
  "from-stone-100 to-stone-200",
  "from-teal-50 to-teal-100",
  "from-orange-50 to-orange-100",
  "from-emerald-50 to-emerald-100",
  "from-slate-100 to-slate-200",
  "from-rose-50 to-rose-100",
  "from-sky-50 to-sky-100",
];

function ZoomTracker({ onChange }: { onChange: (z: number) => void }) {
  useMapEvents({ zoomend(e) { onChange(e.target.getZoom()); } });
  return null;
}

function SplitMap({ builders }: { builders: any[] }) {
  const [zoom, setZoom] = useState(4);
  const [selected, setSelected] = useState<any | null>(null);

  const valid = useMemo(() =>
    builders.filter(b => {
      const lat = parseFloat(b.latitude);
      const lng = parseFloat(b.longitude);
      return !isNaN(lat) && !isNaN(lng) && lat !== 0 && lng !== 0;
    }), [builders]);

  return (
    <div className="relative w-full h-full">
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
        {valid.map(b => (
          <Marker
            key={b.id}
            position={[parseFloat(b.latitude), parseFloat(b.longitude)]}
            icon={makePinIcon("•")}
            eventHandlers={{ click: () => setSelected(b) }}
          />
        ))}
      </MapContainer>

      {/* Floating count */}
      <div className="absolute bottom-4 left-4 z-[1000] bg-white/90 backdrop-blur-sm rounded-full shadow px-3 py-1.5 text-xs text-stone-600 pointer-events-none">
        {valid.length} makers on map
      </div>

      {/* Builder popup */}
      {selected && (
        <div className="absolute top-4 left-4 right-4 z-[1000] bg-white rounded-2xl shadow-xl p-4">
          <div className="flex justify-between items-start">
            <div className="flex-1 min-w-0 pr-2">
              <p className="font-semibold text-stone-800 text-sm leading-tight truncate" style={{ fontFamily: "Playfair Display, serif" }}>
                {selected.businessName}
              </p>
              <p className="text-xs text-stone-500 mt-0.5 flex items-center gap-1">
                <MapPin className="h-2.5 w-2.5 shrink-0" />
                {selected.nearestCity || selected.location || "—"}
              </p>
              {selected.bio && (
                <p className="text-xs text-stone-400 mt-1 line-clamp-2 leading-relaxed">{selected.bio}</p>
              )}
              <div className="flex gap-1 flex-wrap mt-2">
                {(selected.specialties || []).slice(0, 2).map((s: string) => (
                  <span key={s} className="text-[10px] bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full">{s}</span>
                ))}
                {selected.verified && (
                  <span className="text-[10px] bg-stone-100 text-stone-500 px-2 py-0.5 rounded-full flex items-center gap-0.5">
                    <CheckCircle className="h-2.5 w-2.5" /> Verified
                  </span>
                )}
              </div>
            </div>
            <button onClick={() => setSelected(null)} className="text-stone-300 hover:text-stone-500 shrink-0 mt-0.5">
              <X className="h-4 w-4" />
            </button>
          </div>
          <a
            href={`/builder/${selected.id}`}
            className="mt-3 block w-full text-center text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-full py-2 transition-colors"
          >
            View profile →
          </a>
        </div>
      )}
    </div>
  );
}

function BuilderCard({ builder, index, saved, onSave }: {
  builder: any; index: number; saved: boolean; onSave: () => void;
}) {
  const [, navigate] = useLocation();
  const gradient = GRADIENTS[index % GRADIENTS.length];
  const initials = (builder.businessName || "??").split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase();
  const specialties: string[] = Array.isArray(builder.specialties) ? builder.specialties : [];

  return (
    <div
      className="group cursor-pointer bg-white rounded-2xl border border-stone-100 hover:border-stone-200 hover:shadow-md transition-all overflow-hidden flex flex-col sm:flex-row"
      onClick={() => navigate(`/builder/${builder.id}`)}
    >
      {/* Image / gradient */}
      <div className={`relative sm:w-36 sm:shrink-0 bg-gradient-to-br ${gradient} flex items-center justify-center`}
        style={{ minHeight: 120 }}>
        {builder.profileImageUrl ? (
          <img
            src={builder.profileImageUrl}
            alt={builder.businessName}
            className="w-full h-full object-cover absolute inset-0"
          />
        ) : (
          <span className="text-3xl font-bold text-stone-300">{initials}</span>
        )}
        <button
          onClick={e => { e.stopPropagation(); onSave(); }}
          className="absolute top-2 right-2 p-1.5 rounded-full bg-white/80 backdrop-blur-sm hover:bg-white transition-colors z-10"
        >
          <Heart className={`h-3.5 w-3.5 ${saved ? "fill-rose-500 text-rose-500" : "text-stone-400"}`} />
        </button>
        {builder.verified && (
          <span className="absolute bottom-2 left-2 text-[9px] font-semibold bg-white/90 text-teal-700 px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
            <CheckCircle className="h-2.5 w-2.5" /> Verified
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-3.5 flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-stone-800 text-sm leading-tight line-clamp-1" style={{ fontFamily: "Playfair Display, serif" }}>
            {builder.businessName}
          </h3>
          {builder.maturity && (
            <span className="shrink-0 text-[10px] text-stone-400 mt-0.5">{builder.maturity}</span>
          )}
        </div>

        <p className="text-xs text-stone-500 mt-0.5 flex items-center gap-1">
          <MapPin className="h-2.5 w-2.5 shrink-0 text-stone-400" />
          {builder.nearestCity || builder.location || "—"}
        </p>

        {builder.bio && (
          <p className="text-xs text-stone-400 mt-1.5 leading-relaxed line-clamp-2">{builder.bio}</p>
        )}

        {specialties.length > 0 && (
          <div className="flex gap-1 flex-wrap mt-2">
            {specialties.slice(0, 3).map((s: string) => (
              <span key={s} className="text-[10px] bg-stone-50 text-stone-500 border border-stone-200 px-2 py-0.5 rounded-full">
                {s}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function NewHome() {
  const [search, setSearch] = useState("");
  const [activeSpecialty, setActiveSpecialty] = useState<string | null>(null);
  const [savedBuilders, setSavedBuilders] = useState<Set<number>>(new Set());
  const [view, setView] = useState<"list" | "map">("list");
  const [, navigate] = useLocation();

  const { data: buildersData, isLoading } = useQuery<any>({ queryKey: ["/api/builders"] });
  const allBuilders: any[] = useMemo(() => buildersData?.builders || [], [buildersData]);

  const filtered = useMemo(() => {
    let list = allBuilders;
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(b =>
        (b.businessName || "").toLowerCase().includes(q) ||
        (b.location || "").toLowerCase().includes(q) ||
        (b.nearestCity || "").toLowerCase().includes(q) ||
        (b.bio || "").toLowerCase().includes(q) ||
        (b.specialties || []).some((s: string) => s.toLowerCase().includes(q))
      );
    }
    if (activeSpecialty) {
      const sp = activeSpecialty.toLowerCase();
      list = list.filter(b =>
        (b.specialties || []).some((s: string) => s.toLowerCase().includes(sp)) ||
        (b.bio || "").toLowerCase().includes(sp)
      );
    }
    return list;
  }, [allBuilders, search, activeSpecialty]);

  function toggleSave(id: number) {
    setSavedBuilders(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col">

      {/* ── Top header ── */}
      <header className="sticky top-0 z-50 bg-white border-b border-stone-100 shadow-sm">
        <div className="max-w-screen-xl mx-auto px-4 py-3 flex items-center gap-3">

          {/* Logo */}
          <a href="/" className="shrink-0 text-base font-bold text-stone-800 mr-2" style={{ fontFamily: "Playfair Display, serif" }}>
            Built <em className="text-teal-600 not-italic" style={{ fontFamily: "Dancing Script, cursive" }}>in by for</em>
          </a>

          {/* Search bar */}
          <div className="flex-1 flex items-center gap-2 bg-white border border-stone-200 rounded-full shadow-sm px-4 py-2 hover:shadow-md transition-shadow">
            <Search className="h-3.5 w-3.5 text-stone-400 shrink-0" />
            <input
              type="text"
              placeholder="Search makers, styles, or cities…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="flex-1 text-sm text-stone-700 placeholder:text-stone-400 outline-none bg-transparent min-w-0"
            />
            {search && (
              <button onClick={() => setSearch("")} className="text-stone-300 hover:text-stone-500 shrink-0">
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            <div className="w-px h-4 bg-stone-200 shrink-0" />
            <button className="shrink-0 flex items-center gap-1 text-xs text-stone-500 hover:text-stone-800">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Filters</span>
            </button>
          </div>

          {/* Auth */}
          <div className="shrink-0 flex items-center gap-2">
            <a href="/become-builder" className="hidden sm:block text-xs font-medium text-stone-600 hover:text-stone-900 border border-stone-200 rounded-full px-3 py-1.5 transition-colors bg-white hover:bg-stone-50">
              Become a maker
            </a>
            <a href="/auth" className="text-xs font-medium text-white bg-stone-800 hover:bg-stone-700 rounded-full px-3 py-1.5 transition-colors">
              Sign in
            </a>
          </div>
        </div>

        {/* Specialty filter chips */}
        <div className="border-t border-stone-50 px-4 overflow-x-auto">
          <div className="max-w-screen-xl mx-auto flex gap-2 py-2.5 min-w-max">
            <button
              onClick={() => setActiveSpecialty(null)}
              className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border transition-all whitespace-nowrap ${
                !activeSpecialty
                  ? "bg-stone-900 text-white border-stone-900"
                  : "bg-white text-stone-500 border-stone-200 hover:border-stone-400 hover:text-stone-700"
              }`}
            >
              All makers
            </button>
            {FURNITURE_FILTERS.map(f => (
              <button
                key={f.id}
                onClick={() => setActiveSpecialty(activeSpecialty === f.label ? null : f.label)}
                className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border transition-all whitespace-nowrap ${
                  activeSpecialty === f.label
                    ? "bg-teal-600 text-white border-teal-600"
                    : "bg-white text-stone-500 border-stone-200 hover:border-stone-400 hover:text-stone-700"
                }`}
              >
                <span>{f.emoji}</span> {f.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* ── Main split pane ── */}
      <div className="flex-1 flex overflow-hidden" style={{ height: "calc(100vh - 105px)" }}>

        {/* LEFT: Results list */}
        <div className={`flex flex-col ${view === "map" ? "hidden lg:flex" : "flex"} lg:flex w-full lg:w-[55%] xl:w-[52%] overflow-y-auto`}>

          {/* Results header */}
          <div className="sticky top-0 z-10 bg-stone-50 border-b border-stone-100 px-4 py-3 flex items-center justify-between">
            <div>
              {isLoading ? (
                <div className="h-4 w-32 bg-stone-200 rounded animate-pulse" />
              ) : (
                <p className="text-sm font-semibold text-stone-700">
                  {filtered.length} maker{filtered.length !== 1 ? "s" : ""} found
                  {activeSpecialty && <span className="text-stone-400 font-normal"> · {activeSpecialty}</span>}
                  {search && <span className="text-stone-400 font-normal"> · "{search}"</span>}
                </p>
              )}
              <p className="text-xs text-stone-400 mt-0.5">Descriptions are based on maker-provided details</p>
            </div>
            {/* Mobile: toggle list/map */}
            <div className="flex lg:hidden items-center gap-1 bg-white border border-stone-200 rounded-full p-0.5">
              <button
                onClick={() => setView("list")}
                className={`flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-full transition-colors ${view === "list" ? "bg-stone-900 text-white" : "text-stone-500"}`}
              >
                <List className="h-3 w-3" /> List
              </button>
              <button
                onClick={() => setView("map")}
                className={`flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-full transition-colors ${view === "map" ? "bg-stone-900 text-white" : "text-stone-500"}`}
              >
                <Map className="h-3 w-3" /> Map
              </button>
            </div>
          </div>

          {/* Cards */}
          <div className="px-4 py-4 space-y-3">
            {isLoading ? (
              [...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl border border-stone-100 overflow-hidden flex h-28 animate-pulse">
                  <div className="w-36 bg-stone-100 shrink-0" />
                  <div className="flex-1 p-3.5 space-y-2">
                    <div className="h-3.5 bg-stone-100 rounded w-2/3" />
                    <div className="h-3 bg-stone-100 rounded w-1/3" />
                    <div className="h-3 bg-stone-100 rounded w-3/4" />
                  </div>
                </div>
              ))
            ) : filtered.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-stone-400 text-sm mb-2">No makers match your search.</p>
                <button onClick={() => { setSearch(""); setActiveSpecialty(null); }} className="text-xs text-teal-600 underline">
                  Clear filters
                </button>
              </div>
            ) : (
              filtered.map((b, i) => (
                <BuilderCard
                  key={b.id}
                  builder={b}
                  index={i}
                  saved={savedBuilders.has(b.id)}
                  onSave={() => toggleSave(b.id)}
                />
              ))
            )}

            {/* CTA card at bottom */}
            {!isLoading && filtered.length > 0 && (
              <div className="mt-2 rounded-2xl bg-stone-900 text-white p-5 flex items-center gap-4">
                <Hammer className="h-8 w-8 text-stone-500 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm" style={{ fontFamily: "Playfair Display, serif" }}>
                    Have something in mind?
                  </p>
                  <p className="text-xs text-stone-400 mt-0.5 leading-relaxed">
                    Post a request — makers reach out to you.
                  </p>
                </div>
                <a
                  href="/create-order"
                  className="shrink-0 inline-flex items-center gap-1 bg-teal-500 hover:bg-teal-400 text-white text-xs font-semibold px-3 py-2 rounded-full transition-colors"
                >
                  Start <ArrowRight className="h-3 w-3" />
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Divider */}
        <div className="hidden lg:block w-px bg-stone-200 shrink-0" />

        {/* RIGHT: Map */}
        <div className={`${view === "map" ? "flex" : "hidden lg:flex"} flex-col flex-1 relative bg-stone-100`}>
          <SplitMap builders={filtered} />
        </div>
      </div>
    </div>
  );
}
