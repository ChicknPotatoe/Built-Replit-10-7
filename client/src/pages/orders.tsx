import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/header";
import { OrderTimeline } from "@/components/order-timeline";
import { OrderMilestoneTracker } from "@/components/order-milestone-tracker";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { ShoppingCart, Calendar, DollarSign, User, MapPin, Clock } from "lucide-react";
import { Link } from "wouter";

export default function Orders() {
  const { user, isAuthenticated } = useAuth();

  const { data: orders, isLoading } = useQuery({
    queryKey: ["/api/orders"],
    queryFn: async () => {
      const response = await fetch("/api/orders");
      if (!response.ok) throw new Error("Failed to fetch orders");
      return response.json();
    },
    enabled: isAuthenticated,
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <ShoppingCart className="h-16 w-16 text-wood mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-neutral mb-2">Sign In to View Orders</h1>
            <p className="text-neutral-light mb-6">
              Please sign in to view your furniture orders and track their progress.
            </p>
            <Button onClick={() => window.location.href = "/api/login"}>
              Sign In
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-neutral mb-2">My Orders</h1>
            <p className="text-lg text-neutral-light">
              Track your furniture orders and communicate with builders.
            </p>
          </div>
          <Link href="/create-order">
            <Button className="bg-primary hover:bg-primary/90">
              <ShoppingCart className="h-4 w-4 mr-2" />
              Create New Order
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
          </div>
        ) : orders?.length === 0 ? (
          <div className="text-center py-12">
            <ShoppingCart className="h-16 w-16 text-neutral-light mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-neutral mb-2">No Orders Yet</h2>
            <p className="text-neutral-light mb-6">
              You haven't placed any furniture orders yet. Start by finding a builder and creating your first order.
            </p>
            <div className="flex gap-4 justify-center">
              <Link href="/builders">
                <Button variant="outline">
                  <User className="h-4 w-4 mr-2" />
                  Find Builders
                </Button>
              </Link>
              <Link href="/create-order">
                <Button className="bg-primary hover:bg-primary/90">
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Create Order
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Order Timeline */}
            <OrderTimeline orders={orders} />
            
            {/* Order List */}
            <div className="grid gap-6">
              {orders?.map((order: any) => (
              <Card key={order.id} className="overflow-hidden">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{order.title}</CardTitle>
                      <CardDescription className="flex items-center gap-2 mt-1">
                        <Calendar className="h-4 w-4" />
                        Ordered {new Date(order.createdAt).toLocaleDateString()}
                      </CardDescription>
                    </div>
                    <Badge 
                      variant={order.status === "completed" ? "default" : 
                              order.status === "in_progress" ? "secondary" : 
                              "outline"}
                    >
                      {order.status.replace("_", " ")}
                    </Badge>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <User className="h-4 w-4 text-neutral-light" />
                        <span className="font-medium">Builder:</span>
                        <span>{order.builder?.businessName || "TBD"}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="h-4 w-4 text-neutral-light" />
                        <span className="font-medium">Location:</span>
                        <span>{order.builder?.location || "TBD"}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <DollarSign className="h-4 w-4 text-neutral-light" />
                        <span className="font-medium">Budget:</span>
                        <span>${order.budget}</span>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="h-4 w-4 text-neutral-light" />
                        <span className="font-medium">Timeline:</span>
                        <span>{order.timeline}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <span className="font-medium">Category:</span>
                        <span>{order.category}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium text-neutral mb-2">Description</h4>
                    <p className="text-sm text-neutral-light">{order.description}</p>
                  </div>
                  
                  {/* Order Progress Tracker */}
                  <div className="border-t pt-4">
                    <OrderMilestoneTracker
                      orderId={order.id}
                      totalAmount={order.budget}
                      milestones={[
                        { 
                          id: 'order', 
                          title: 'Order Placed', 
                          description: 'Order submitted and confirmed',
                          amount: Math.round(order.budget * 0.25),
                          status: 'completed', 
                          estimatedDays: 1,
                          completedAt: new Date(order.createdAt)
                        },
                        { 
                          id: 'design', 
                          title: 'Design & Quote', 
                          description: 'Design review and quote approval',
                          amount: Math.round(order.budget * 0.25),
                          status: order.status === 'pending' ? 'pending' : 'completed',
                          estimatedDays: 3
                        },
                        { 
                          id: 'production', 
                          title: 'Production', 
                          description: 'Furniture construction in progress',
                          amount: Math.round(order.budget * 0.4),
                          status: order.status === 'in_progress' ? 'in_progress' : order.status === 'completed' ? 'completed' : 'pending',
                          estimatedDays: 14
                        },
                        { 
                          id: 'delivery', 
                          title: 'Delivery', 
                          description: 'Final delivery and completion',
                          amount: Math.round(order.budget * 0.1),
                          status: order.status === 'completed' ? 'completed' : 'pending',
                          estimatedDays: 1
                        }
                      ]}
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Link href={`/orders/${order.id}`}>
                      <Button variant="outline" size="sm">
                        View Details
                      </Button>
                    </Link>
                    {order.status === "pending" && (
                      <Button variant="outline" size="sm">
                        Edit Order
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}