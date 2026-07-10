import { useState } from "react";
import { Compass, Store, Hammer, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import Builders from "./builders";
import MarketplaceBrowse from "./marketplace-browse";

export default function Explore() {
  const [, navigate] = useLocation();
  const [tab, setTab] = useState<"builders" | "marketplace">(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      return (params.get("tab") as "builders" | "marketplace") || "builders";
    }
    return "builders";
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");

  const handleTabChange = (value: "builders" | "marketplace") => {
    setTab(value);
    const url = new URL(window.location.href);
    url.searchParams.set("tab", value);
    window.history.replaceState(null, "", url.toString());
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSubmittedQuery(q);

    // Route to the right destination based on query intent
    const isBuyIntent = /buy|purchase|already built|ready|in stock|for sale/i.test(q);
    const isBuilderIntent = /builder|craftsman|maker|woodworker|who can|near me/i.test(q);

    if (isBuyIntent && !isBuilderIntent) {
      setTab("marketplace");
      const url = new URL(window.location.href);
      url.searchParams.set("tab", "marketplace");
      window.history.replaceState(null, "", url.toString());
    } else {
      setTab("builders");
      const url = new URL(window.location.href);
      url.searchParams.set("tab", "builders");
      window.history.replaceState(null, "", url.toString());
    }
  };

  const clearSearch = () => {
    setSearchQuery("");
    setSubmittedQuery("");
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4">

          {/* Top row: title + unified search */}
          <div className="flex items-center gap-4 py-3">
            <div className="flex items-center gap-2 flex-shrink-0">
              <Compass className="h-5 w-5 text-primary" />
              <h1 className="text-lg font-semibold text-neutral hidden sm:block">Explore</h1>
            </div>

            {/* Unified natural-language search */}
            <form onSubmit={handleSearch} className="flex-1 flex items-center gap-2 max-w-2xl">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-light pointer-events-none" />
                <Input
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search builders, styles, or already-built pieces…"
                  className="pl-9 pr-9 h-9 text-sm"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={clearSearch}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              <Button type="submit" size="sm" className="h-9 px-4 flex-shrink-0">
                Search
              </Button>
            </form>
          </div>

          {/* Tabs */}
          <div className="flex gap-0 -mb-px">
            <button
              onClick={() => handleTabChange("builders")}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                tab === "builders"
                  ? "border-primary text-primary"
                  : "border-transparent text-neutral-light hover:text-neutral"
              }`}
            >
              <Hammer className="h-4 w-4" />
              Builders
            </button>
            <button
              onClick={() => handleTabChange("marketplace")}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                tab === "marketplace"
                  ? "border-primary text-primary"
                  : "border-transparent text-neutral-light hover:text-neutral"
              }`}
            >
              <Store className="h-4 w-4" />
              Marketplace
            </button>

            {submittedQuery && (
              <div className="flex items-center gap-2 ml-4 py-3">
                <span className="text-xs text-neutral-light">
                  Results for <strong>"{submittedQuery}"</strong>
                </span>
                <button onClick={clearSearch} className="text-xs text-primary hover:underline">
                  Clear
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {tab === "builders" ? (
        <Builders embedded externalSearch={submittedQuery} />
      ) : (
        <MarketplaceBrowse embedded externalSearch={submittedQuery} />
      )}
    </div>
  );
}
