import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { UnifiedHeader } from "@/components/unified-header";
import { OrderTimeline } from "@/components/order-timeline";
import { AirbnbStyleDashboard } from "@/components/airbnb-style-dashboard";
import { ReviewModal } from "@/components/review-system";
import { useAuth } from "@/hooks/useAuth";
import { Hammer, Plus, Clock, DollarSign, ShoppingBag, Tag, Search, X, ArrowRight } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Order, MarketplaceListing } from "@shared/schema";

function BuyerOnboardingBanner() {
  const [dismissed, setDismissed] = useState(() => {
    return localStorage.getItem("buyer-onboarding-dismissed") === "true";
  });

  if (dismissed) return null;

  const steps = [
    { icon: Search, label: "Find Builders", description: "Browse verified local craftspeople" },
    { icon: Hammer, label: "Request a Build", description: "Describe your dream piece" },
    { icon: Clock, label: "Track Progress", description: "Follow your order in real time" },
  ];

  return (
    <Card className="border border-primary/20 bg-gradient-to-r from-primary/5 to-transparent relative">
      <button
        onClick={() => {
          setDismissed(true);
          localStorage.setItem("buyer-onboarding-dismissed", "true");
        }}
        className="absolute top-3 right-3 p-1 rounded-full text-neutral-light hover:text-neutral hover:bg-gray-100 transition-colors"
        aria-label="Dismiss"
      >
        <X className="h-4 w-4" />
      </button>
      <CardContent className="p-5">
        <p className="text-sm font-medium text-primary mb-3">How it works</p>
        <div className="grid grid-cols-3 gap-3">
          {steps.map((step, i) => {
            const Icon = step.icon;
            return (
              <div key={i} className="flex flex-col items-center text-center gap-1.5">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <Icon className="h-4 w-4 text-primary" />
                </div>
                <span className="text-xs font-semibold text-neutral">{step.label}</span>
                <span className="text-[10px] text-neutral-light hidden sm:block">{step.description}</span>
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex gap-2">
          <Link href="/builders">
            <Button size="sm" className="bg-primary hover:bg-primary/90 text-white text-xs">
              Browse Builders <ArrowRight className="h-3 w-3 ml-1" />
            </Button>
          </Link>
          <Link href="/create-order">
            <Button size="sm" variant="outline" className="text-xs">
              Create a Request
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Home() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const { data: orders = [], isLoading: ordersLoading } = useQuery<Order[]>({
    queryKey: ["/api/orders"],
  });

  const { data: builtPieces = [], isLoading: builtPiecesLoading } = useQuery<any[]>({
    queryKey: ["/api/built-pieces"],
  });

  const { data: userListings = [], isLoading: userListingsLoading } = useQuery<MarketplaceListing[]>({
    queryKey: ["/api/marketplace/listings/user"],
  });

  const recentOrders = orders.slice(0, 3);

  return (
    <div className="min-h-screen bg-background">
      <UnifiedHeader />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Onboarding banner for new buyers (no orders yet) */}
          {orders.length === 0 && !ordersLoading && <BuyerOnboardingBanner />}

          {/* Always Show Airbnb-Style Dashboard */}
          <AirbnbStyleDashboard orders={orders} user={user} />
          
          {/* Show timeline if orders exist, otherwise show empty state */}
          {orders.length > 0 ? (
            <OrderTimeline orders={orders as any} />
          ) : (
            /* Empty State for Orders */
            <Card className="border-0 shadow-sm">
              <CardContent className="p-12 text-center">
                <div className="mb-6">
                  <Hammer className="h-16 w-16 text-neutral-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-neutral mb-2">No orders yet</h3>
                  <p className="text-neutral-light mb-6">
                    Start by creating your first furniture request
                  </p>
                  <Link href="/create-order">
                    <Button className="bg-primary hover:bg-primary-dark">
                      <Plus className="h-4 w-4 mr-2" />
                      Create New Order
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Your Built Pieces Section */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="font-display text-2xl text-neutral flex items-center">
                <ShoppingBag className="h-6 w-6 mr-3 text-primary" />
                Your Built Pieces
              </CardTitle>
              <p className="text-neutral-light">
                Furniture pieces you own with estimated resale values
              </p>
            </CardHeader>
            <CardContent>
              {builtPiecesLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
                </div>
              ) : builtPieces.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {builtPieces.map((piece: Order) => (
                    <Card key={piece.id} className="border border-gray-200">
                      <CardContent className="p-4">
                        <div className="space-y-2">
                          <h4 className="font-medium text-neutral">{piece.title}</h4>
                          <div className="text-sm text-neutral-light">
                            {piece.category && (
                              <Badge variant="outline" className="mr-2">{piece.category}</Badge>
                            )}
                            Completed {new Date(piece.actualCompletion || '').toLocaleDateString()}
                          </div>
                          <div className="flex justify-between items-center pt-2">
                            <div>
                              <p className="text-sm text-neutral-light">Paid</p>
                              <p className="font-semibold text-neutral">${piece.finalPrice}</p>
                            </div>
                            <div>
                              <p className="text-sm text-neutral-light">Est. Value</p>
                              <p className="font-semibold text-wood">${(parseFloat(piece.finalPrice || '0') * 0.7).toFixed(0)}</p>
                            </div>
                          </div>
                          <div className="pt-2 space-y-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="w-full"
                              onClick={() => setLocation(`/marketplace/list?orderId=${piece.id}`)}
                            >
                              <Tag className="h-4 w-4 mr-2" />
                              List for Sale
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <ShoppingBag className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
                  <p className="text-neutral-light">No completed furniture pieces yet</p>
                  <p className="text-sm text-neutral-light mt-1">
                    Completed orders will appear here with resale value estimates
                  </p>
                </div>
              )}

              {/* Active Listings */}
              {userListings.length > 0 && (
                <div className="mt-8 pt-6 border-t">
                  <h5 className="font-medium text-neutral mb-4">Your Active Listings</h5>
                  <div className="grid gap-3 md:grid-cols-2">
                    {userListings.slice(0, 4).map((listing: MarketplaceListing) => (
                      <div key={listing.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-sm text-neutral">{listing.title}</p>
                          <p className="text-xs text-neutral-light">${listing.askingPrice}</p>
                        </div>
                        <Badge variant={listing.status === 'active' ? 'default' : 'secondary'}>
                          {listing.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                  {userListings.length > 4 && (
                    <Link href="/marketplace/my-listings">
                      <Button variant="ghost" size="sm" className="mt-3 w-full">
                        View All Listings ({userListings.length})
                      </Button>
                    </Link>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
