import { useQuery } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { useState } from "react";
import { UnifiedHeader } from "@/components/unified-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FurnitureRequestForm } from "@/components/furniture-request-form";
import { MapPin, DollarSign, Calendar, MessageCircle, Heart, CheckCircle2, XCircle, ThumbsUp, Minus, BadgeCheck, ShieldCheck, Clock } from "lucide-react";
import { LocationMap } from "@/components/location-map";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";

// ─── Trust level badge ────────────────────────────────────────────────────────
const TRUST_STYLES: Record<string, string> = {
  gray:  "bg-gray-100 text-gray-600 border-gray-200",
  blue:  "bg-blue-50 text-blue-700 border-blue-200",
  teal:  "bg-teal-50 text-teal-700 border-teal-200",
  green: "bg-green-50 text-green-700 border-green-200",
  gold:  "bg-amber-50 text-amber-700 border-amber-200",
};

function BuilderTrustBadge({ builderId }: { builderId: number }) {
  const { data } = useQuery<{ score: number; trustLevel: { label: string; color: string } }>({
    queryKey: ["/api/builders", builderId, "trust-level"],
    queryFn: () => fetch(`/api/builders/${builderId}/trust-level`).then(r => r.json()),
  });
  if (!data) return null;
  const style = TRUST_STYLES[data.trustLevel.color] ?? TRUST_STYLES.gray;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className={`inline-flex items-center gap-1 border text-xs font-semibold px-2 py-1 rounded-full cursor-default mt-1.5 flex-shrink-0 ${style}`}>
          <ShieldCheck className="h-3.5 w-3.5" />
          {data.trustLevel.label}
        </span>
      </TooltipTrigger>
      <TooltipContent side="right" className="max-w-xs">
        <p className="font-semibold mb-0.5">{data.trustLevel.label}</p>
        <p className="text-xs">Profile score: {data.score}/100. Based on bio, portfolio, verification, completed orders, and more.</p>
      </TooltipContent>
    </Tooltip>
  );
}

// ─── Trust display helpers ────────────────────────────────────────────────────
function TrustPill({ pct, label }: { pct: number | null; label: string }) {
  if (pct === null) return null;
  const color = pct >= 80 ? "bg-emerald-100 text-emerald-800" : pct >= 60 ? "bg-yellow-100 text-yellow-800" : "bg-red-100 text-red-800";
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${color}`}>
      {pct}% {label}
    </span>
  );
}

function ReviewCard({ review }: { review: any }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Avatar className="h-9 w-9">
            <AvatarFallback>{review.buyer?.firstName?.[0]}{review.buyer?.lastName?.[0]}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="font-semibold text-sm">{review.buyer?.firstName} {review.buyer?.lastName}</span>
              <span className="text-xs text-neutral-light">{new Date(review.createdAt).toLocaleDateString()}</span>
            </div>

            <div className="flex flex-wrap gap-2 mb-2">
              <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${review.quality ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
                {review.quality ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                Quality
              </span>
              <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${review.timing ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
                {review.timing ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                On time
              </span>
              <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${
                review.recommend === "yes" ? "bg-emerald-100 text-emerald-700" :
                review.recommend === "depends" ? "bg-yellow-100 text-yellow-700" :
                "bg-red-100 text-red-700"
              }`}>
                {review.recommend === "yes" ? <ThumbsUp className="h-3 w-3" /> : review.recommend === "depends" ? <Minus className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                {review.recommend === "yes" ? "Recommends" : review.recommend === "depends" ? "Depends" : "Doesn't recommend"}
              </span>
            </div>

            {review.body && <p className="text-sm text-neutral-light">{review.body}</p>}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function BuilderProfile() {
  const params = useParams();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [showRequestForm, setShowRequestForm] = useState(false);

  const builderId = parseInt(params.id as string);

  const { data: builder, isLoading } = useQuery({
    queryKey: ["/api/builders", builderId],
    queryFn: async () => {
      const r = await fetch(`/api/builders/${builderId}`);
      if (!r.ok) throw new Error("Builder not found");
      return r.json();
    },
  });

  const { data: portfolio } = useQuery({
    queryKey: ["/api/builders", builderId, "portfolio"],
    queryFn: async () => { const r = await fetch(`/api/builders/${builderId}/portfolio`); return r.json(); },
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ["/api/builders", builderId, "reviews"],
    queryFn: async () => { const r = await fetch(`/api/builders/${builderId}/reviews`); return r.ok ? r.json() : []; },
  });

  // Compute trust stats from reviews
  const trustStats = (() => {
    const n = reviews.length;
    if (n === 0) return null;
    const qualityPct = Math.round(reviews.filter((r: any) => r.quality).length / n * 100);
    const timingPct  = Math.round(reviews.filter((r: any) => r.timing).length / n * 100);
    const recPct     = Math.round(reviews.filter((r: any) => r.recommend === "yes").length / n * 100);
    return { n, qualityPct, timingPct, recPct };
  })();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white">
        <UnifiedHeader />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3 mb-8"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2"><div className="h-64 bg-gray-200 rounded-lg mb-8"></div><div className="h-32 bg-gray-200 rounded-lg"></div></div>
              <div className="h-96 bg-gray-200 rounded-lg"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!builder) {
    return (
      <div className="min-h-screen bg-white">
        <UnifiedHeader />
        <div className="max-w-7xl mx-auto px-4 py-8 text-center">
          <h1 className="text-2xl font-bold text-neutral mb-4">Builder Not Found</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <UnifiedHeader />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* ── Main content ───────────────────────────────────────────── */}
          <div className="lg:col-span-2">
            {/* Builder header */}
            <div className="mb-8">
              <div className="flex items-start space-x-6">
                <Avatar className="h-24 w-24">
                  <AvatarImage src={builder.user?.profileImageUrl} />
                  <AvatarFallback className="text-2xl">{builder.businessName?.[0] || builder.user?.firstName?.[0]}</AvatarFallback>
                </Avatar>

                <div className="flex-1">
                  <div className="flex items-start gap-2 mb-2 flex-wrap">
                    <h1 className="text-3xl font-bold text-neutral">
                      {builder.verified
                        ? (builder.businessName || `${builder.user?.firstName} ${builder.user?.lastName}`)
                        : ((builder as any).aliasName || builder.businessName || `${builder.maturity || "Custom"} Furniture Maker`)
                      }
                    </h1>
                    {/* Trust level badge */}
                    <TooltipProvider>
                      <BuilderTrustBadge builderId={builder.id} />
                    </TooltipProvider>

                    {/* Verified badge with tooltip */}
                    <TooltipProvider>
                      {(trustStats?.n ?? 0) >= 3 && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="flex items-center gap-1 bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold px-2 py-1 rounded-full cursor-default mt-1.5 flex-shrink-0">
                              <BadgeCheck className="h-3.5 w-3.5" />
                              Verified Builder
                            </span>
                          </TooltipTrigger>
                          <TooltipContent side="right" className="max-w-xs">
                            <p className="font-semibold mb-0.5">Verified Builder</p>
                            <p className="text-xs">Has completed 3+ reviewed orders on Built In By For. Identity and work quality confirmed.</p>
                          </TooltipContent>
                        </Tooltip>
                      )}
                      {builder.isInsured && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold px-2 py-1 rounded-full cursor-default mt-1.5 flex-shrink-0">
                              <ShieldCheck className="h-3.5 w-3.5" />
                              Insured
                            </span>
                          </TooltipTrigger>
                          <TooltipContent side="right" className="max-w-xs">
                            <p className="font-semibold mb-0.5">Insured & Liability Covered</p>
                            <p className="text-xs">This builder carries general liability insurance. Your project is protected against accidental damage.</p>
                          </TooltipContent>
                        </Tooltip>
                      )}
                      {builder.yearsExperience && Number(builder.yearsExperience) >= 5 && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="flex items-center gap-1 bg-amber-50 text-amber-700 border border-amber-200 text-xs font-semibold px-2 py-1 rounded-full cursor-default mt-1.5 flex-shrink-0">
                              <Clock className="h-3.5 w-3.5" />
                              {builder.yearsExperience}yr exp
                            </span>
                          </TooltipTrigger>
                          <TooltipContent side="right" className="max-w-xs">
                            <p className="font-semibold mb-0.5">Experienced Craftsperson</p>
                            <p className="text-xs">{builder.yearsExperience} years of professional woodworking experience.</p>
                          </TooltipContent>
                        </Tooltip>
                      )}
                    </TooltipProvider>
                  </div>

                  {/* Trust pills from reviews */}
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    {trustStats ? (
                      <>
                        <TrustPill pct={trustStats.qualityPct} label="quality" />
                        <TrustPill pct={trustStats.timingPct}  label="on time" />
                        <TrustPill pct={trustStats.recPct}     label="recommend" />
                        <span className="text-xs text-neutral-light">{trustStats.n} {trustStats.n === 1 ? "review" : "reviews"}</span>
                      </>
                    ) : (
                      <span className="text-xs text-neutral-light italic">New to Built In By For</span>
                    )}
                  </div>

                  <div className="flex items-center text-neutral-light mb-3">
                    <MapPin className="h-4 w-4 mr-1" />
                    <span className="text-sm">{builder.location}</span>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-3">
                    {builder.specialties?.map((s: string, i: number) => (
                      <Badge key={i} variant="secondary">{s}</Badge>
                    ))}
                  </div>

                </div>
              </div>
            </div>

            {/* About */}
            {builder.bio && (
              <Card className="mb-8">
                <CardHeader><CardTitle>About</CardTitle></CardHeader>
                <CardContent><p className="text-neutral-light leading-relaxed">{builder.bio}</p></CardContent>
              </Card>
            )}

            {/* Portfolio & Reviews */}
            <Tabs defaultValue="portfolio" className="mb-8">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="portfolio">Portfolio</TabsTrigger>
                <TabsTrigger value="reviews">Reviews {trustStats && `(${trustStats.n})`}</TabsTrigger>
              </TabsList>

              <TabsContent value="portfolio" className="space-y-4">
                {portfolio?.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {portfolio.map((item: any) => (
                      <Card key={item.id} className="overflow-hidden">
                        <img src={item.imageUrl} alt={item.title} className="w-full h-48 object-cover" />
                        <CardContent className="p-4">
                          <h3 className="font-semibold text-neutral mb-1">{item.title}</h3>
                          <p className="text-sm text-neutral-light mb-2">{item.description}</p>
                          {item.price && (
                            <div className="flex items-center text-sm font-semibold text-neutral">
                              <DollarSign className="h-4 w-4 mr-1" />{item.price}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8"><p className="text-neutral-light">No portfolio items yet</p></div>
                )}
              </TabsContent>

              <TabsContent value="reviews" className="space-y-4">
                {reviews.length > 0 ? (
                  <>
                    {/* Trust summary bar */}
                    {trustStats && (
                      <Card className="bg-gray-50 border-0">
                        <CardContent className="p-4">
                          <div className="grid grid-cols-3 gap-4 text-center text-sm">
                            <div>
                              <p className="text-2xl font-bold text-neutral">{trustStats.qualityPct}%</p>
                              <p className="text-neutral-light text-xs">quality met expectations</p>
                            </div>
                            <div>
                              <p className="text-2xl font-bold text-neutral">{trustStats.timingPct}%</p>
                              <p className="text-neutral-light text-xs">delivered on time</p>
                            </div>
                            <div>
                              <p className="text-2xl font-bold text-neutral">{trustStats.recPct}%</p>
                              <p className="text-neutral-light text-xs">would recommend</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}
                    {reviews.map((r: any) => <ReviewCard key={r.id} review={r} />)}
                  </>
                ) : (
                  <div className="text-center py-8"><p className="text-neutral-light">No reviews yet</p></div>
                )}
              </TabsContent>
            </Tabs>
          </div>

          {/* ── Sidebar ────────────────────────────────────────────────── */}
          <div className="space-y-6">
            <Card>
              <CardContent className="p-6 space-y-3">
                <Button
                  onClick={() => setShowRequestForm(true)}
                  className="w-full bg-primary hover:bg-primary/90"
                  size="lg"
                >
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Request this builder
                </Button>
                <Button variant="outline" className="w-full">
                  <Heart className="h-4 w-4 mr-2" /> Save Builder
                </Button>
              </CardContent>
            </Card>

            {/* Location map */}
            {(builder.zipCode || builder.location) && (
              <Card className="overflow-hidden">
                <LocationMap
                  zipCode={builder.zipCode}
                  location={builder.location}
                  height={200}
                  zoom={12}
                />
                <CardContent className="py-3 px-4">
                  <div className="flex items-center gap-1.5 text-sm text-neutral-light">
                    <MapPin className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                    <span>{builder.location}{builder.zipCode ? ` · ${builder.zipCode}` : ''}</span>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Stats */}
            <Card>
              <CardHeader><CardTitle className="text-lg">Builder Stats</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-neutral-light">Member since</span>
                  <span className="font-semibold">{new Date(builder.createdAt).getFullYear()}</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="text-neutral-light">Completed projects</span>
                  <span className="font-semibold">{reviews.length}</span>
                </div>
                {trustStats && (
                  <>
                    <Separator />
                    <div className="flex items-center justify-between">
                      <span className="text-neutral-light">Quality</span>
                      <span className="font-semibold">{trustStats.qualityPct}%</span>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                      <span className="text-neutral-light">On time</span>
                      <span className="font-semibold">{trustStats.timingPct}%</span>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                      <span className="text-neutral-light">Recommend</span>
                      <span className="font-semibold">{trustStats.recPct}%</span>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Request form modal */}
      {showRequestForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-neutral">Request this builder</h2>
                <Button variant="ghost" onClick={() => setShowRequestForm(false)}>×</Button>
              </div>
              <FurnitureRequestForm
                builderId={builderId}
                onSuccess={() => {
                  setShowRequestForm(false);
                  toast({ title: "Request sent!", description: "Your request has been sent to the builder." });
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
