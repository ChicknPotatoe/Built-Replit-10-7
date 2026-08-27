import { useState, useEffect } from "react";
import { UnifiedHeader } from "@/components/unified-header";
import FilterableBuilderMap, { FURNITURE_TAXONOMY, MATERIAL_OPTIONS } from "@/components/filterable-builder-map";
import { MapPin, ArrowRight, ChevronRight } from "lucide-react";

const BUDGETS = [
  { id: "under1k", label: "Under $1k" },
  { id: "1k3k",   label: "$1k – $3k" },
  { id: "3k7k",   label: "$3k – $7k" },
  { id: "7kplus", label: "$7k+" },
];

export default function GetStarted() {
  const urlZip = new URLSearchParams(window.location.search).get("zip") || "";

  const [activeType,    setActiveType]    = useState<string | null>(null);
  const [activeSubtype, setActiveSubtype] = useState<string | null>(null);
  const [activeMaterials, setActiveMaterials] = useState<string[]>([]);
  const [budget, setBudget] = useState<string | null>(null);
  const [mapH, setMapH]   = useState(600);
  const [showMap, setShowMap] = useState(false); // mobile toggle
  const [isNarrow, setIsNarrow] = useState(() => window.innerWidth < 1024);

  useEffect(() => {
    function update() {
      setMapH(window.innerHeight - 80);
      setIsNarrow(window.innerWidth < 1024);
    }
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const taxonomy = FURNITURE_TAXONOMY.find(f => f.label === activeType);

  function toggleMaterial(m: string) {
    setActiveMaterials(prev => prev.includes(m) ? prev.filter(x => x !== m) : [...prev, m]);
  }

  const activeCount = [activeType, activeSubtype, ...activeMaterials, budget].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-[#fafaf9] flex flex-col">
      <UnifiedHeader />

      {/* Mobile tab bar */}
      <div className="lg:hidden flex border-b border-gray-100 bg-white sticky top-[80px] z-30">
        <button
          onClick={() => setShowMap(false)}
          className={`flex-1 py-2.5 text-sm font-medium transition-colors ${!showMap ? "text-teal-600 border-b-2 border-teal-600" : "text-gray-400"}`}
        >
          Filters
        </button>
        <button
          onClick={() => setShowMap(true)}
          className={`flex-1 py-2.5 text-sm font-medium transition-colors ${showMap ? "text-teal-600 border-b-2 border-teal-600" : "text-gray-400"}`}
        >
          Map {activeCount > 0 && <span className="ml-1 text-xs bg-teal-100 text-teal-700 rounded-full px-1.5 py-0.5">{activeCount}</span>}
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden">

        {/* ── Left panel: form ── */}
        <div className={`w-full lg:w-[400px] lg:flex-shrink-0 overflow-y-auto bg-white border-r border-gray-100 ${showMap ? "hidden lg:block" : "block"}`}>
          <div className="p-6 pb-10">

            {/* Location tag */}
            {urlZip && (
              <div className="inline-flex items-center gap-1.5 text-xs text-gray-400 bg-gray-50 border border-gray-100 rounded-full px-3 py-1 mb-5">
                <MapPin className="h-3 w-3" />
                Near <strong className="text-gray-600 ml-0.5">{urlZip}</strong>
              </div>
            )}

            <h1 className="text-2xl font-display text-neutral mb-1 leading-tight">Find your maker</h1>
            <p className="text-sm text-gray-400 mb-7 leading-relaxed">Narrow the map by what you need — the more you tell us, the better the match.</p>

            {/* ── Furniture type ── */}
            <div className="mb-6">
              <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2.5">What are you looking for?</p>
              <div className="flex flex-wrap gap-2">
                {FURNITURE_TAXONOMY.map(f => (
                  <button key={f.id}
                    onClick={() => { setActiveType(activeType === f.label ? null : f.label); setActiveSubtype(null); }}
                    className={`text-xs font-medium px-3 py-1.5 rounded-full border transition-all ${
                      activeType === f.label
                        ? "bg-stone-800 text-white border-stone-800"
                        : "bg-white text-stone-600 border-stone-200 hover:border-stone-400"
                    }`}
                  >
                    {f.emoji} {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* ── Style / sub-type ── */}
            {taxonomy && (
              <div className="mb-6">
                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2.5">Style</p>
                <div className="flex flex-wrap gap-2">
                  {taxonomy.subtypes.map((st: string) => (
                    <button key={st}
                      onClick={() => setActiveSubtype(activeSubtype === st ? null : st)}
                      className={`text-xs font-medium px-3 py-1.5 rounded-full border transition-all ${
                        activeSubtype === st
                          ? "bg-amber-500 text-white border-amber-500"
                          : "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100"
                      }`}
                    >{st}</button>
                  ))}
                </div>
              </div>
            )}

            {/* ── Materials ── */}
            <div className="mb-6">
              <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2.5">Material</p>
              <div className="flex flex-wrap gap-2">
                {MATERIAL_OPTIONS.map(m => (
                  <button key={m} onClick={() => toggleMaterial(m)}
                    className={`text-xs font-medium px-3 py-1.5 rounded-full border transition-all ${
                      activeMaterials.includes(m)
                        ? "bg-teal-600 text-white border-teal-600"
                        : "bg-white text-stone-600 border-stone-200 hover:border-stone-400"
                    }`}
                  >{m}</button>
                ))}
              </div>
            </div>

            {/* ── Budget ── */}
            <div className="mb-8">
              <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2.5">Budget</p>
              <div className="grid grid-cols-2 gap-2">
                {BUDGETS.map(b => (
                  <button key={b.id} onClick={() => setBudget(budget === b.id ? null : b.id)}
                    className={`text-xs font-medium py-2.5 rounded-xl border transition-all ${
                      budget === b.id
                        ? "bg-stone-800 text-white border-stone-800"
                        : "bg-white text-stone-600 border-stone-200 hover:border-stone-400"
                    }`}
                  >{b.label}</button>
                ))}
              </div>
            </div>

            {/* ── Divider ── */}
            <div className="border-t border-gray-100 pt-6 space-y-3">
              <a href={urlZip ? `/create-order?zipCode=${encodeURIComponent(urlZip)}` : "/create-order"}
                className="flex items-center justify-center gap-2 w-full bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold py-3 rounded-xl transition-colors"
              >
                Start a custom order <ArrowRight className="h-4 w-4" />
              </a>
              <a href="/builders"
                className="flex items-center justify-center gap-2 w-full bg-white border border-stone-200 text-stone-700 text-sm font-medium py-3 rounded-xl hover:bg-stone-50 transition-colors"
              >
                Browse all builders <ChevronRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        {/* ── Right panel: map (desktop always visible, mobile on tab) ── */}
        <div className={`flex-1 ${showMap ? "block" : "hidden lg:block"}`} style={{ height: mapH }}>
          {(!isNarrow || showMap) && (
            <FilterableBuilderMap
              mapHeight={mapH}
              controlledType={activeType}
              controlledSubtype={activeSubtype}
              controlledMaterials={activeMaterials}
              controlledZip={urlZip}
              hideFilterBar
            />
          )}
        </div>

      </div>
    </div>
  );
}
