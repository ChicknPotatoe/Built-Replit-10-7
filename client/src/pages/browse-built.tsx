import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { UnifiedHeader } from "@/components/unified-header";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Search, Star, ArrowRight, Hammer, Package, Share2 } from "lucide-react";
import { Link } from "wouter";
import { SaveButton } from "@/components/save-button";
import { AuthGateModal } from "@/components/auth-gate-modal";
import { useAuth } from "@/hooks/useAuth";

export default function BrowseBuilt() {
  const [tab, setTab] = useState<"built" | "builders">("built");
  const [zip, setZip] = useState("");
  const [activeZip, setActiveZip] = useState("");
  const [search, setSearch] = useState("");

  const { data: listings, isLoading: listingsLoading } = useQuery<any[]>({
    queryKey: ["/api/marketplace/listings", activeZip],
    enabled: true,
  });

  const { data: builders, isLoading: buildersLoading } = useQuery<any[]>({
    queryKey: ["/api/builders", activeZip, search],
    enabled: true,
  });

  const handleSearch = () => {
    setActiveZip(zip);
  };

  const filteredBuilders = builders?.filter((b) =>
    search
      ? b.businessName?.toLowerCase().includes(search.toLowerCase()) ||
        b.bio?.toLowerCase().includes(search.toLowerCase())
      : true
  );

  return (
    <div className="min-h-screen bg-white">
      <UnifiedHeader />

      {/* Header */}
      <div className="border-b border-gray-100 bg-white">
        <div className="max-w-5xl mx-auto px-6 py-10">
          <p className="text-xs tracking-widest uppercase text-gray-400 mb-2">Explore</p>
          <h1 className="text-3xl md:text-4xl font-display text-neutral mb-6">Browse Built</h1>

          {/* Tabs */}
          <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit mb-6">
            <button
              onClick={() => setTab("built")}
              className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
                tab === "built"
                  ? "bg-white text-neutral shadow-sm"
                  : "text-gray-500 hover:text-neutral"
              }`}
            >
              <Package className="h-4 w-4 inline mr-1.5 -mt-0.5" />
              Already Built
            </button>
            <button
              onClick={() => setTab("builders")}
              className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
                tab === "builders"
                  ? "bg-white text-neutral shadow-sm"
                  : "text-gray-500 hover:text-neutral"
              }`}
            >
              <Hammer className="h-4 w-4 inline mr-1.5 -mt-0.5" />
              Find a Builder
            </button>
          </div>

          {/* Search bar */}
          <div className="flex gap-2 max-w-md">
            <div className="relative flex-1">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="ZIP code"
                value={zip}
                onChange={(e) => setZip(e.target.value.replace(/\D/g, '').slice(0, 5))}
                className="pl-9 rounded-xl border-gray-200 bg-gray-50"
                maxLength={5}
              />
            </div>
            {tab === "builders" && (
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search builders…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 rounded-xl border-gray-200 bg-gray-50"
                />
              </div>
            )}
            <Button onClick={handleSearch} className="rounded-xl bg-primary hover:bg-primary/90 text-white px-5">
              Search
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-10">

        {/* Already Built tab */}
        {tab === "built" && (
          <>
            {listingsLoading && (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="rounded-2xl bg-gray-100 h-64 animate-pulse" />
                ))}
              </div>
            )}

            {!listingsLoading && (!listings || listings.length === 0) && (
              <div className="text-center py-20">
                <Package className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 text-sm">No listings found in this area yet.</p>
                <p className="text-gray-400 text-xs mt-1">Try a different ZIP or check back soon.</p>
              </div>
            )}

            {!listingsLoading && listings && listings.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                {listings.map((listing: any) => (
                  <Link key={listing.id} href={`/marketplace/browse`}>
                    <div className="group rounded-2xl border border-gray-100 overflow-hidden hover:shadow-md transition-shadow cursor-pointer">
                      <div className="relative">
                        {listing.imageUrl ? (
                          <img src={listing.imageUrl} alt={listing.title} className="w-full h-44 object-cover" />
                        ) : (
                          <div className="w-full h-44 bg-gray-100 flex items-center justify-center">
                            <Package className="h-8 w-8 text-gray-300" />
                          </div>
                        )}
                        <div className="absolute top-2 right-2">
                          <SaveButton itemType="marketplace_listing" itemId={listing.id} size="sm" />
                        </div>
                      </div>
                      <div className="p-4">
                        <h3 className="font-medium text-neutral text-sm mb-1 line-clamp-1">{listing.title}</h3>
                        <p className="text-xs text-gray-500 mb-2 line-clamp-2">{listing.description}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-primary font-semibold text-sm">
                            {listing.price ? `$${Number(listing.price).toLocaleString()}` : 'Contact for price'}
                          </span>
                          <ArrowRight className="h-4 w-4 text-gray-400 group-hover:text-primary transition-colors" />
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            <div className="text-center mt-8">
              <Link href="/marketplace/browse">
                <Button variant="outline" className="rounded-xl border-gray-200 text-gray-600 hover:text-neutral">
                  View full marketplace <ArrowRight className="h-4 w-4 ml-1.5" />
                </Button>
              </Link>
            </div>
          </>
        )}

        {/* Find a Builder tab */}
        {tab === "builders" && (
          <>
            {buildersLoading && (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="rounded-2xl bg-gray-100 h-48 animate-pulse" />
                ))}
              </div>
            )}

            {!buildersLoading && (!filteredBuilders || filteredBuilders.length === 0) && (
              <div className="text-center py-20">
                <Hammer className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 text-sm">No builders found in this area.</p>
                <p className="text-gray-400 text-xs mt-1">Try a different ZIP or search term.</p>
              </div>
            )}

            {!buildersLoading && filteredBuilders && filteredBuilders.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                {filteredBuilders.map((builder: any) => (
                  <Link key={builder.id} href={`/builder/${builder.id}`}>
                    <div className="group rounded-2xl border border-gray-100 p-5 hover:shadow-md transition-shadow cursor-pointer">
                      <div className="flex items-center gap-3 mb-3">
                        {builder.profileImageUrl ? (
                          <img src={builder.profileImageUrl} alt={builder.businessName} className="w-10 h-10 rounded-full object-cover" />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <Hammer className="h-5 w-5 text-primary" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-neutral text-sm truncate">{builder.businessName}</h3>
                          {builder.location && (
                            <p className="text-xs text-gray-400 flex items-center gap-1">
                              <MapPin className="h-3 w-3" />{builder.location}
                            </p>
                          )}
                        </div>
                      </div>
                      {builder.bio && (
                        <p className="text-xs text-gray-500 line-clamp-2 mb-3">{builder.bio}</p>
                      )}
                      <div className="flex items-center justify-between">
                        {builder.rating ? (
                          <div className="flex items-center gap-1">
                            <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                            <span className="text-xs text-gray-600">{Number(builder.rating).toFixed(1)}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">New builder</span>
                        )}
                        <ArrowRight className="h-4 w-4 text-gray-400 group-hover:text-primary transition-colors" />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
