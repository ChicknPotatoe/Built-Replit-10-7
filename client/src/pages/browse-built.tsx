import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { UnifiedHeader } from "@/components/unified-header";
import { MapPin, Search, X, Heart, Share2, ArrowRight, ChevronLeft, ChevronRight, Hammer, Package } from "lucide-react";
import { Link } from "wouter";
import { SaveButton } from "@/components/save-button";
import { AuthGateModal } from "@/components/auth-gate-modal";
import { useAuth } from "@/hooks/useAuth";
import { Dialog, DialogContent } from "@/components/ui/dialog";

// ── Filter config ───────────────────────────────────────────────────────────
const CATEGORY_FILTERS = [
  "All", "Tables", "Seating", "Storage", "Beds", "Office", "Outdoor", "Kitchen",
];
const PRICE_FILTERS = [
  { label: "Any Price", min: 0, max: Infinity },
  { label: "Under $300", min: 0, max: 300 },
  { label: "$300–$700", min: 300, max: 700 },
  { label: "$700–$1.5K", min: 700, max: 1500 },
  { label: "$1.5K–$3K", min: 1500, max: 3000 },
  { label: "$3K–$6K", min: 3000, max: 6000 },
  { label: "$6K+", min: 6000, max: Infinity },
];

function getPriceRange(price: number): string {
  if (price < 300) return "Under $300";
  if (price < 700) return "$300–$700";
  if (price < 1500) return "$700–$1.5K";
  if (price < 3000) return "$1.5K–$3K";
  if (price < 6000) return "$3K–$6K";
  return "$6K+";
}

// ── Detail bottom-sheet ─────────────────────────────────────────────────────
function DetailSheet({ item, onClose }: { item: any; onClose: () => void }) {
  const [photoIdx, setPhotoIdx] = useState(0);
  const [shareGate, setShareGate] = useState(false);
  const { isAuthenticated } = useAuth();

  const photos: string[] = [item.imageUrl, ...(item.additionalImages || [])].filter(Boolean);

  const handleShare = () => {
    if (!isAuthenticated) { setShareGate(true); return; }
    if (navigator.share) navigator.share({ title: item.title, url: window.location.href });
    else navigator.clipboard.writeText(window.location.href);
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="p-0 max-w-lg w-full rounded-2xl overflow-hidden">
        {/* Photo carousel */}
        <div className="relative bg-black aspect-[4/3]">
          {photos.length > 0 ? (
            <img src={photos[photoIdx]} alt={item.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-100">
              <Package className="h-12 w-12 text-gray-300" />
            </div>
          )}

          {photos.length > 1 && (
            <>
              <button
                onClick={() => setPhotoIdx(i => (i - 1 + photos.length) % photos.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/50 rounded-full flex items-center justify-center text-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => setPhotoIdx(i => (i + 1) % photos.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/50 rounded-full flex items-center justify-center text-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                {photos.map((_, i) => (
                  <button key={i} onClick={() => setPhotoIdx(i)}
                    className={`w-1.5 h-1.5 rounded-full transition-colors ${i === photoIdx ? 'bg-white' : 'bg-white/50'}`}
                  />
                ))}
              </div>
            </>
          )}

          {/* Overlay badges */}
          <div className="absolute top-3 left-3 flex gap-2">
            <span className="bg-black/60 text-white text-[11px] px-2 py-0.5 rounded-full">
              {item.itemType === 'portfolio_item' ? 'Built' : 'For Sale'}
            </span>
            {item.zipCode && (
              <span className="bg-black/60 text-white text-[11px] px-2 py-0.5 rounded-full flex items-center gap-1">
                <MapPin className="h-2.5 w-2.5" />{item.zipCode}
              </span>
            )}
          </div>

          {/* Actions */}
          <div className="absolute top-3 right-3 flex gap-2">
            <button onClick={handleShare}
              className="w-8 h-8 bg-black/50 rounded-full flex items-center justify-center text-white">
              <Share2 className="h-3.5 w-3.5" />
            </button>
            <div onClick={e => { e.stopPropagation(); }}>
              <SaveButton itemType={item.itemType} itemId={item.id} size="sm" />
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="p-5">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div>
              <h2 className="font-display text-lg text-neutral leading-tight">{item.title}</h2>
              {item.builderName && (
                <p className="text-xs text-gray-400 mt-0.5">by {item.builderName}</p>
              )}
            </div>
            {item.price && (
              <span className="text-primary font-semibold text-lg flex-shrink-0">
                {getPriceRange(Number(item.price))}
              </span>
            )}
          </div>

          {item.category && (
            <span className="inline-block text-[11px] bg-gray-100 text-gray-500 px-2.5 py-0.5 rounded-full mb-3">
              {item.category}
            </span>
          )}

          {item.description && (
            <p className="text-sm text-gray-500 leading-relaxed mb-5">{item.description}</p>
          )}

          <div className="flex gap-2">
            {item.itemType === 'marketplace_listing' ? (
              <Link href="/marketplace/browse" className="flex-1">
                <button className="w-full py-2.5 bg-primary text-white text-sm rounded-xl font-medium hover:bg-primary/90 transition-colors">
                  View listing
                </button>
              </Link>
            ) : item.builderId ? (
              <Link href={`/builder/${item.builderId}`} className="flex-1">
                <button className="w-full py-2.5 bg-primary text-white text-sm rounded-xl font-medium hover:bg-primary/90 transition-colors">
                  See builder
                </button>
              </Link>
            ) : (
              <Link href="/#what-do-you-need" className="flex-1">
                <button className="w-full py-2.5 bg-primary text-white text-sm rounded-xl font-medium hover:bg-primary/90 transition-colors">
                  Get it built
                </button>
              </Link>
            )}
            <button onClick={onClose}
              className="px-4 py-2.5 border border-gray-200 text-gray-500 text-sm rounded-xl hover:bg-gray-50 transition-colors">
              Close
            </button>
          </div>
        </div>
        <AuthGateModal open={shareGate} onClose={() => setShareGate(false)} action="share" />
      </DialogContent>
    </Dialog>
  );
}

// ── Single grid tile ────────────────────────────────────────────────────────
function GridTile({ item, onClick }: { item: any; onClick: () => void }) {
  const hasPrice = item.price && Number(item.price) > 0;

  return (
    <div
      onClick={onClick}
      className="relative overflow-hidden cursor-pointer group break-inside-avoid mb-0.5"
      style={{ display: 'block' }}
    >
      {item.imageUrl ? (
        <img
          src={item.imageUrl}
          alt={item.title}
          className="w-full object-cover block transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
          style={{ display: 'block' }}
        />
      ) : (
        <div className="w-full aspect-square bg-gray-100 flex items-center justify-center">
          <Package className="h-8 w-8 text-gray-300" />
        </div>
      )}

      {/* Bottom overlay with ZIP + price */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
      <div className="absolute bottom-0 left-0 right-0 p-2 translate-y-full group-hover:translate-y-0 transition-transform duration-200">
        <p className="text-white text-[11px] font-medium leading-tight line-clamp-1">{item.title}</p>
        <div className="flex items-center gap-1.5 mt-0.5">
          {item.zipCode && (
            <span className="text-white/80 text-[10px] flex items-center gap-0.5">
              <MapPin className="h-2.5 w-2.5" />{item.zipCode}
            </span>
          )}
          {hasPrice && (
            <span className="text-white/80 text-[10px]">· {getPriceRange(Number(item.price))}</span>
          )}
        </div>
      </div>

      {/* Always-visible badges for ZIP + price range */}
      <div className="absolute bottom-1.5 left-1.5 flex flex-wrap gap-1 pointer-events-none">
        {item.zipCode && (
          <span className="bg-black/55 text-white text-[9px] px-1.5 py-0.5 rounded-full flex items-center gap-0.5 group-hover:opacity-0 transition-opacity">
            <MapPin className="h-2 w-2" />{item.zipCode}
          </span>
        )}
        {hasPrice && (
          <span className="bg-black/55 text-white text-[9px] px-1.5 py-0.5 rounded-full group-hover:opacity-0 transition-opacity">
            {getPriceRange(Number(item.price))}
          </span>
        )}
      </div>

      {/* Heart top-right — always visible */}
      <div className="absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
        onClick={e => e.stopPropagation()}>
        <SaveButton itemType={item.itemType} itemId={item.id} size="sm" />
      </div>
    </div>
  );
}

// ── Main page ───────────────────────────────────────────────────────────────
export default function BrowseBuilt() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [activePriceIdx, setActivePriceIdx] = useState(0);
  const [searchZip, setSearchZip] = useState("");
  const [zipFilter, setZipFilter] = useState("");
  const [selected, setSelected] = useState<any | null>(null);

  const { data: items = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/discover"],
    queryFn: () => fetch("/api/discover?limit=80").then(r => r.json()),
    staleTime: 60000,
  });

  const priceRange = PRICE_FILTERS[activePriceIdx];

  const filtered = useMemo(() => {
    return items.filter(item => {
      if (activeCategory !== "All") {
        const cat = (item.category || "").toLowerCase();
        const filter = activeCategory.toLowerCase();
        // fuzzy match — e.g. "Seating" matches "chairs", "sofa", "bench"
        const catMap: Record<string, string[]> = {
          tables: ["table", "desk", "dining", "coffee"],
          seating: ["chair", "sofa", "bench", "stool", "seat", "couch"],
          storage: ["shelf", "shelving", "cabinet", "storage", "bookcase", "wardrobe", "dresser"],
          beds: ["bed", "headboard", "bedroom"],
          office: ["office", "desk", "workspace"],
          outdoor: ["outdoor", "patio", "garden", "exterior"],
          kitchen: ["kitchen", "island", "butcher"],
        };
        const synonyms = catMap[filter] || [filter];
        if (!synonyms.some(s => cat.includes(s))) return false;
      }
      if (zipFilter && item.zipCode && !item.zipCode.startsWith(zipFilter)) return false;
      const price = Number(item.price) || 0;
      if (item.itemType === 'marketplace_listing') {
        if (price < priceRange.min || price > priceRange.max) return false;
      }
      return true;
    });
  }, [items, activeCategory, activePriceIdx, zipFilter, priceRange]);

  return (
    <div className="min-h-screen bg-white">
      <UnifiedHeader />

      {/* Sticky filter bar */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-100">
        {/* ZIP search */}
        <div className="flex items-center gap-2 px-3 pt-3 pb-2">
          <div className="relative flex-1 max-w-xs">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
            <input
              placeholder="Filter by ZIP…"
              value={searchZip}
              onChange={e => {
                const v = e.target.value.replace(/\D/, '').slice(0, 5);
                setSearchZip(v);
                if (v.length === 0 || v.length === 5) setZipFilter(v);
              }}
              className="w-full bg-gray-50 text-neutral placeholder:text-gray-400 text-sm rounded-full pl-8 pr-8 py-1.5 outline-none border border-gray-200 focus:ring-1 focus:ring-primary/30 focus:border-primary/40"
            />
            {searchZip && (
              <button onClick={() => { setSearchZip(""); setZipFilter(""); }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-neutral">
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <span className="text-gray-400 text-xs">{filtered.length} items</span>
        </div>

        {/* Category chips */}
        <div className="flex gap-2 px-3 pb-2 overflow-x-auto scrollbar-none">
          {CATEGORY_FILTERS.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`flex-shrink-0 text-xs px-3 py-1 rounded-full border transition-colors ${
                activeCategory === cat
                  ? 'bg-neutral text-white border-neutral font-medium'
                  : 'bg-transparent text-gray-500 border-gray-200 hover:border-gray-400'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Price chips */}
        <div className="flex gap-2 px-3 pb-3 overflow-x-auto scrollbar-none">
          {PRICE_FILTERS.map((pf, idx) => (
            <button
              key={pf.label}
              onClick={() => setActivePriceIdx(idx)}
              className={`flex-shrink-0 text-[11px] px-2.5 py-0.5 rounded-full border transition-colors ${
                activePriceIdx === idx
                  ? 'bg-primary text-white border-primary'
                  : 'bg-transparent text-gray-400 border-gray-200 hover:border-gray-400'
              }`}
            >
              {pf.label}
            </button>
          ))}
        </div>
      </div>

      {/* Masonry grid */}
      {isLoading ? (
        <div className="columns-2 sm:columns-3 gap-0.5 p-0.5">
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className="break-inside-avoid mb-0.5 bg-gray-100 animate-pulse"
              style={{ height: `${[180, 240, 200, 160, 280, 220][i % 6]}px` }}
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center px-6">
          <Package className="h-10 w-10 text-gray-300 mb-3" />
          <p className="text-gray-400 text-sm">No pieces match these filters.</p>
          <button
            onClick={() => { setActiveCategory("All"); setActivePriceIdx(0); setSearchZip(""); setZipFilter(""); }}
            className="mt-4 text-xs text-primary hover:underline"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="columns-2 sm:columns-3 gap-0.5 p-0.5">
          {filtered.map(item => (
            <GridTile
              key={`${item.itemType}-${item.id}`}
              item={item}
              onClick={() => setSelected(item)}
            />
          ))}
        </div>
      )}

      {/* Detail sheet */}
      {selected && <DetailSheet item={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
