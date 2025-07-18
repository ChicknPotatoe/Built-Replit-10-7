import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/header";
import { useAuth } from "@/hooks/useAuth";
import { Search, Hammer, Plus, Clock, DollarSign } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const { user } = useAuth();


  const { data: orders, isLoading: ordersLoading } = useQuery({
    queryKey: ["/api/orders"],
  });

  const recentOrders = orders?.slice(0, 3) || [];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral mb-2">
            Welcome back, {user?.firstName || "there"}!
          </h1>
          <p className="text-lg text-neutral-light">
            Find the perfect furniture maker for your next project
          </p>
        </div>



        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Recent Orders */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-neutral">Your Recent Orders</h2>
                <Link href="/orders">
                  <Button variant="outline" size="sm">
                    View All
                  </Button>
                </Link>
              </div>
              
              {ordersLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Card key={i} className="animate-pulse">
                      <CardContent className="p-4">
                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : recentOrders.length > 0 ? (
                <div className="space-y-4">
                  {recentOrders.map((order) => (
                    <Card key={order.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold text-neutral mb-1">{order.title}</h3>
                            <p className="text-sm text-neutral-light mb-2">{order.description}</p>
                            <div className="flex items-center space-x-4 text-sm text-neutral-light">
                              <span className="flex items-center">
                                <Clock className="h-4 w-4 mr-1" />
                                {new Date(order.createdAt).toLocaleDateString()}
                              </span>
                              {order.quotedPrice && (
                                <span className="flex items-center">
                                  <DollarSign className="h-4 w-4 mr-1" />
                                  ${order.quotedPrice}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge variant={
                              order.status === 'completed' ? 'default' :
                              order.status === 'in_progress' ? 'secondary' :
                              'outline'
                            }>
                              {order.status.replace('_', ' ')}
                            </Badge>
                            <Link href={`/orders/${order.id}`}>
                              <Button variant="outline" size="sm">
                                View
                              </Button>
                            </Link>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-8 text-center">
                    <Hammer className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-neutral mb-2">No orders yet</h3>
                    <p className="text-neutral-light mb-4">Start by creating your first furniture request</p>
                    <Button className="bg-primary hover:bg-primary/90">
                      <Plus className="h-4 w-4 mr-2" />
                      Create New Order
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>


          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full bg-primary hover:bg-primary/90">
                  <Plus className="h-4 w-4 mr-2" />
                  New Furniture Request
                </Button>
                <Link href="/builders">
                  <Button variant="outline" className="w-full">
                    <Search className="h-4 w-4 mr-2" />
                    Browse Builders
                  </Button>
                </Link>
                <Link href="/dashboard">
                  <Button variant="outline" className="w-full">
                    <Hammer className="h-4 w-4 mr-2" />
                    Builder Dashboard
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Popular Categories */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Popular Categories</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {[
                    "Dining Tables",
                    "Bookcases",
                    "Desks",
                    "Bedroom Furniture",
                    "Kitchen Cabinets",
                    "Storage Solutions"
                  ].map((category) => (
                    <div key={category} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                      <span className="text-sm text-neutral">{category}</span>
                      <Badge variant="secondary" className="text-xs">
                        {Math.floor(Math.random() * 20) + 5}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
