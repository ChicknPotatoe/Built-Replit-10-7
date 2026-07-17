import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Search, MapPin, ArrowRight, Hammer, Star, Heart, ChevronRight } from "lucide-react";

const SPECIALTIES = [
  { label: "Dining Tables", emoji: "🪵" },
  { label: "Seating", emoji: "🪑" },
  { label: "Bedroom", emoji: "🛏️" },
  { label: "Storage", emoji: "🗄️" },
  { label: "Outdoor", emoji: "🌿" },
  { label: "Shelving", emoji: "📚" },
  { label: "Desks", emoji: "💻" },
  { label: "Kitchen", emoji: "🍳" },
];

const GRADIENT_PALETTES = [
  "from-stone-200 to-stone-300",
  "from-amber-100 to-amber-200",
  "from-teal-100 to-teal-200",
  "from-slate-200 to-slate-300",
  "from-orange-100 to-orange-200",
  "from-emerald-100 to-emerald-200",
  "from-rose-100 to-rose-200",
  "from-sky-100 to-sky-200",
];

export default function NewHome() {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [savedBuilders, setSavedBuilders] = useState<Set<number>>(new Set());
  const [, navigate] = useLocation();

  const { data: buildersData } = useQuery<any>({ queryKey: ["/api/builders"] });
  const allBuilders: any[] = buildersData?.builders || [];

  const featuredBuilders = useMemo(() => {
    return allBuilders.filter(b => b.profileImageUrl || b.instagramUrl || b.websiteUrl).slice(0, 12);
  }, [allBuilders]);

  const nearbyBuilders = useMemo(() => allBuilders.slice(0, 8), [allBuilders]);

  const filtered = useMemo(() => {
    if (!search.trim()) return featuredBuilders;
    const q = search.toLowerCase();
    return allBuilders.filter(b =>
      (b.businessName || "").toLowerCase().includes(q) ||
      (b.location || "").toLowerCase().includes(q) ||
      (b.specialties || []).some((s: string) => s.toLowerCase().includes(q))
    ).slice(0, 12);
  }, [search, allBuilders, featuredBuilders]);

  function toggleSave(id: number) {
    setSavedBuilders(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  function BuilderCard({ builder, index }: { builder: any; index: number }) {
    const gradient = GRADIENT_PALETTES[index % GRADIENT_PALETTES.length];
    const initials = (builder.businessName || "??").split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase();
    const specialty = Array.isArray(builder.specialties) && builder.specialties.length > 0
      ? builder.specialties[0]
      : "Custom Furniture";
    const saved = savedBuilders.has(builder.id);

    return (
      <div
        className="flex-none w-44 cursor-pointer group"
        onClick={() => navigate(`/builder/${builder.id}`)}
      >
        <div className="relative rounded-2xl overflow-hidden mb-2.5">
          <div className={`w-full h-48 bg-gradient-to-br ${gradient} flex items-center justify-center`}>
            {builder.profileImageUrl ? (
              <img src={builder.profileImageUrl} alt={builder.businessName} className="w-full h-full object-cover" />
            ) : (
              <span className="text-4xl font-bold text-white/60">{initials}</span>
            )}
          </div>
          <button
            onClick={e => { e.stopPropagation(); toggleSave(builder.id); }}
            className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-white/80 backdrop-blur-sm hover:bg-white transition-colors"
          >
            <Heart className={`h-4 w-4 ${saved ? "fill-red-500 text-red-500" : "text-stone-400"}`} />
          </button>
          {builder.verified && (
            <span className="absolute bottom-2.5 left-2.5 text-[10px] font-semibold bg-white/90 text-stone-700 px-2 py-0.5 rounded-full">
              ✓ Verified
            </span>
          )}
        </div>
        <p className="text-sm font-semibold text-stone-800 leading-tight truncate">{builder.businessName}</p>
        <p className="text-xs text-stone-500 mt-0.5">{specialty}</p>
        <p className="text-xs text-stone-400 mt-0.5 flex items-center gap-0.5">
          <MapPin className="h-2.5 w-2.5 shrink-0" />
          {builder.nearestCity || builder.location || "—"}
        </p>
      </div>
    );
  }

  function LargeBuilderCard({ builder, index }: { builder: any; index: number }) {
    const gradient = GRADIENT_PALETTES[index % GRADIENT_PALETTES.length];
    const initials = (builder.businessName || "??").split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase();
    const specialty = Array.isArray(builder.specialties) && builder.specialties.length > 0
      ? builder.specialties.slice(0, 2).join(" · ")
      : "Custom Furniture";
    const saved = savedBuilders.has(builder.id);

    return (
      <div
        className="cursor-pointer group"
        onClick={() => navigate(`/builder/${builder.id}`)}
      >
        <div className="relative rounded-2xl overflow-hidden mb-3">
          <div className={`w-full h-52 bg-gradient-to-br ${gradient} flex items-center justify-center`}>
            {builder.profileImageUrl ? (
              <img src={builder.profileImageUrl} alt={builder.businessName} className="w-full h-full object-cover" />
            ) : (
              <span className="text-5xl font-bold text-white/50">{initials}</span>
            )}
          </div>
          <button
            onClick={e => { e.stopPropagation(); toggleSave(builder.id); }}
            className="absolute top-3 right-3 p-1.5 rounded-full bg-white/80 backdrop-blur-sm hover:bg-white transition-colors"
          >
            <Heart className={`h-4 w-4 ${saved ? "fill-red-500 text-red-500" : "text-stone-400"}`} />
          </button>
        </div>
        <div>
          <p className="font-semibold text-stone-800 text-sm leading-snug">{builder.businessName}</p>
          <p className="text-xs text-stone-500 mt-0.5">{specialty}</p>
          <div className="flex items-center justify-between mt-1">
            <span className="text-xs text-stone-400 flex items-center gap-0.5">
              <MapPin className="h-3 w-3" />
              {builder.nearestCity || builder.location || "—"}
            </span>
            {builder.maturity && (
              <span className="text-[10px] text-stone-400">{builder.maturity}</span>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Top bar */}
      <div className="sticky top-0 z-40 bg-white border-b border-stone-100 px-4 py-3">
        <div className="max-w-2xl mx-auto">
          {/* Logo + nav */}
          <div className="flex items-center justify-between mb-3">
            <a href="/" className="text-lg font-bold text-stone-800" style={{ fontFamily: "Playfair Display, serif" }}>
              Built <em className="text-teal-600 not-italic" style={{ fontFamily: "Dancing Script, cursive" }}>in by for</em>
            </a>
            <div className="flex items-center gap-3">
              <a href="/become-builder" className="text-xs font-medium text-stone-600 hover:text-stone-900 border border-stone-200 rounded-full px-3 py-1.5 transition-colors">
                Become a builder
              </a>
              <a href="/auth" className="text-xs font-medium text-white bg-stone-800 rounded-full px-3 py-1.5 hover:bg-stone-700 transition-colors">
                Sign in
              </a>
            </div>
          </div>

          {/* Search bar */}
          <div className="relative">
            <div className="flex items-center gap-3 bg-white border border-stone-200 rounded-full shadow-md px-4 py-3 hover:shadow-lg transition-shadow cursor-text"
              onClick={() => {}}>
              <Search className="h-4 w-4 text-stone-400 shrink-0" />
              <input
                type="text"
                placeholder="Find a furniture maker…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="flex-1 text-sm text-stone-700 placeholder:text-stone-400 outline-none bg-transparent"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="text-xs text-stone-400 hover:text-stone-600 bg-stone-100 rounded-full w-5 h-5 flex items-center justify-center shrink-0"
                >×</button>
              )}
              <div className="h-6 w-px bg-stone-200" />
              <button
                onClick={() => navigate("/builders")}
                className="bg-teal-600 hover:bg-teal-700 text-white rounded-full w-7 h-7 flex items-center justify-center shrink-0 transition-colors"
              >
                <Search className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Category tabs */}
      <div className="border-b border-stone-100 px-4 overflow-x-auto">
        <div className="max-w-2xl mx-auto">
          <div className="flex gap-1 py-3 min-w-max">
            {[
              { id: "all", label: "All", emoji: "✨" },
              { id: "builders", label: "Browse Builders", emoji: "🪚" },
              { id: "custom", label: "Get It Built", emoji: "🛠️" },
              { id: "browse", label: "Already Built", emoji: "🛋️" },
              { id: "map", label: "Map View", emoji: "🗺️" },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.id === "builders") navigate("/builders");
                  if (tab.id === "custom") navigate("/create-order");
                  if (tab.id === "browse") navigate("/browse");
                  if (tab.id === "map") navigate("/builders");
                }}
                className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? "bg-stone-900 text-white"
                    : "text-stone-500 hover:text-stone-800 hover:bg-stone-100"
                }`}
              >
                <span>{tab.emoji}</span> {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 pb-20">

        {/* Search results */}
        {search.trim() && (
          <div className="py-6">
            <h2 className="text-lg font-bold text-stone-800 mb-4">Results for "{search}"</h2>
            {filtered.length === 0 ? (
              <p className="text-stone-500 text-sm">No builders found. <a href="/builders" className="text-teal-600 underline">Browse all builders →</a></p>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                {filtered.map((b, i) => <LargeBuilderCard key={b.id} builder={b} index={i} />)}
              </div>
            )}
          </div>
        )}

        {!search.trim() && (
          <>
            {/* Builders near you — horizontal scroll */}
            <div className="py-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-stone-800">Builders near you</h2>
                <button
                  onClick={() => navigate("/builders")}
                  className="flex items-center gap-1 text-xs font-medium text-stone-600 hover:text-stone-900"
                >
                  See all <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
              {nearbyBuilders.length === 0 ? (
                <div className="flex gap-4 overflow-x-auto pb-2 -mx-4 px-4">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="flex-none w-44">
                      <div className="w-full h-48 rounded-2xl bg-stone-100 animate-pulse mb-2.5" />
                      <div className="h-3 bg-stone-100 rounded animate-pulse mb-1.5 w-3/4" />
                      <div className="h-3 bg-stone-100 rounded animate-pulse w-1/2" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex gap-4 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
                  {nearbyBuilders.map((b, i) => <BuilderCard key={b.id} builder={b} index={i} />)}
                </div>
              )}
            </div>

            {/* Browse by specialty */}
            <div className="py-2 border-t border-stone-100">
              <h2 className="text-lg font-bold text-stone-800 mb-4 pt-4">Browse by specialty</h2>
              <div className="grid grid-cols-4 gap-3">
                {SPECIALTIES.map(s => (
                  <button
                    key={s.label}
                    onClick={() => navigate(`/builders?specialty=${encodeURIComponent(s.label)}`)}
                    className="flex flex-col items-center gap-2 p-3 rounded-2xl border border-stone-200 hover:border-stone-400 hover:shadow-sm transition-all text-center"
                  >
                    <span className="text-2xl">{s.emoji}</span>
                    <span className="text-[10px] font-medium text-stone-600 leading-tight">{s.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Featured builders — 2-col grid */}
            <div className="py-6 border-t border-stone-100 mt-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-stone-800">Featured builders</h2>
                <button
                  onClick={() => navigate("/builders")}
                  className="flex items-center gap-1 text-xs font-medium text-stone-600 hover:text-stone-900"
                >
                  See all <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
              {featuredBuilders.length === 0 ? (
                <div className="grid grid-cols-2 gap-4">
                  {[...Array(4)].map((_, i) => (
                    <div key={i}>
                      <div className="w-full h-52 rounded-2xl bg-stone-100 animate-pulse mb-3" />
                      <div className="h-3 bg-stone-100 rounded animate-pulse mb-1.5 w-3/4" />
                      <div className="h-3 bg-stone-100 rounded animate-pulse w-1/2" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  {featuredBuilders.slice(0, 8).map((b, i) => <LargeBuilderCard key={b.id} builder={b} index={i} />)}
                </div>
              )}
            </div>

            {/* CTA banner — Get it built */}
            <div className="rounded-3xl bg-stone-900 text-white p-6 mb-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-xs font-semibold text-stone-400 uppercase tracking-widest mb-2">Custom builds</p>
                  <h3 className="text-xl font-bold mb-2" style={{ fontFamily: "Playfair Display, serif" }}>
                    Have something in mind?
                  </h3>
                  <p className="text-sm text-stone-400 leading-relaxed mb-4">
                    Describe what you're looking for and get quotes from makers in your area.
                  </p>
                  <button
                    onClick={() => navigate("/create-order")}
                    className="inline-flex items-center gap-2 bg-white text-stone-900 text-sm font-semibold px-4 py-2.5 rounded-full hover:bg-stone-100 transition-colors"
                  >
                    Start a request <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
                <Hammer className="h-12 w-12 text-stone-700 shrink-0 mt-1" />
              </div>
            </div>

            {/* Builder CTA */}
            <div className="rounded-3xl border border-stone-200 bg-stone-50 p-5 flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-full bg-teal-100 flex items-center justify-center shrink-0">
                <span className="text-2xl">🪚</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-stone-800 text-sm">Are you a furniture maker?</p>
                <p className="text-xs text-stone-500 mt-0.5">Join the platform — it's free to get listed.</p>
              </div>
              <a
                href="/become-builder"
                className="shrink-0 text-xs font-semibold text-stone-800 border border-stone-300 rounded-full px-3 py-1.5 hover:bg-white transition-colors"
              >
                Join
              </a>
            </div>
          </>
        )}
      </div>

      {/* Bottom tab bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-stone-100 z-40">
        <div className="max-w-2xl mx-auto flex items-center justify-around px-4 py-3">
          {[
            { icon: "🔍", label: "Explore", href: "/new-home", active: true },
            { icon: "🛋️", label: "Browse", href: "/browse" },
            { icon: "🛠️", label: "Get Built", href: "/create-order" },
            { icon: "💬", label: "Messages", href: "/orders" },
            { icon: "👤", label: "Profile", href: "/auth" },
          ].map(item => (
            <a
              key={item.label}
              href={item.href}
              className={`flex flex-col items-center gap-1 text-[10px] font-medium transition-colors ${
                item.active ? "text-teal-600" : "text-stone-400 hover:text-stone-700"
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              {item.label}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
