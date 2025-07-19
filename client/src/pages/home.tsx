import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/header";
import { OrderTimeline } from "@/components/order-timeline";
import { AirbnbStyleDashboard } from "@/components/airbnb-style-dashboard";
import { ReviewModal } from "@/components/review-system";
import { useAuth } from "@/hooks/useAuth";
import { Hammer, Plus, Clock, DollarSign } from "lucide-react";
import { Link, useLocation } from "wouter";

export default function Home() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const { data: orders, isLoading: ordersLoading } = useQuery({
    queryKey: ["/api/orders"],
  });

  const recentOrders = orders?.slice(0, 3) || [];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Always Show Airbnb-Style Dashboard */}
        <div className="space-y-8">
          <AirbnbStyleDashboard orders={orders || []} user={user} />
          
          {/* Show timeline if orders exist, otherwise show empty state */}
          {orders && orders.length > 0 ? (
            <OrderTimeline orders={orders} />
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
        </div>
      </div>
    </div>
  );
}