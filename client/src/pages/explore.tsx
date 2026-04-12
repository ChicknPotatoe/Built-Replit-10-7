import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Compass, Store, Hammer } from "lucide-react";
import Builders from "./builders";
import MarketplaceBrowse from "./marketplace-browse";

export default function Explore() {
  const [location] = useLocation();
  const [tab, setTab] = useState<"builders" | "marketplace">(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      return (params.get("tab") as "builders" | "marketplace") || "builders";
    }
    return "builders";
  });

  const handleTabChange = (value: string) => {
    setTab(value as "builders" | "marketplace");
    const url = new URL(window.location.href);
    url.searchParams.set("tab", value);
    window.history.replaceState(null, "", url.toString());
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center gap-3 py-4">
            <Compass className="h-5 w-5 text-primary" />
            <h1 className="text-lg font-semibold text-neutral">Explore</h1>
          </div>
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
          </div>
        </div>
      </div>

      <div>
        {tab === "builders" ? (
          <div id="explore-builders">
            <Builders embedded />
          </div>
        ) : (
          <div id="explore-marketplace">
            <MarketplaceBrowse embedded />
          </div>
        )}
      </div>
    </div>
  );
}
