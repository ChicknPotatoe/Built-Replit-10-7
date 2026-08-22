import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Package, DollarSign, Users, Clock, Settings } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { SupplierInventoryManager } from "@/components/supplier-inventory-manager";
import { SupplierRegistration } from "@/components/supplier-registration";

interface SupplierProfile {
  id: number;
  businessName: string;
  status: string;
  verified?: boolean;
  leadTime?: number;
}

interface SupplierInventoryItem {
  id: number;
  listingPrice: string;
  quantityInStock: string;
  isActive: boolean;
}

interface SupplierMaterialOrder {
  id: number;
  orderNumber: string;
  status: string;
  totalAmount: string;
  createdAt: string;
  builder?: {
    businessName?: string;
    firstName?: string;
    lastName?: string;
  };
}

export default function SupplierDashboard() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();

  // Get supplier profile for current user
  const { data: supplier, isLoading: supplierLoading } = useQuery<SupplierProfile>({
    queryKey: ["/api/supplier", user?.id],
    enabled: !!user?.id,
  });

  // Get supplier inventory
  const { data: inventory = [], isLoading: inventoryLoading } = useQuery<SupplierInventoryItem[]>({
    queryKey: ["/api/supplier/inventory", supplier?.id],
    enabled: !!supplier?.id,
  });

  // Get material orders
  const { data: materialOrders = [], isLoading: ordersLoading } = useQuery<SupplierMaterialOrder[]>({
    queryKey: ["/api/supplier/orders", supplier?.id],
    enabled: !!supplier?.id,
  });

  if (supplierLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
        </div>
      </div>
    );
  }

  // If user is not a supplier, show registration
  if (!supplier) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="container mx-auto px-6 py-12">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h1 className="font-serif text-4xl text-charcoal mb-4">
                Become a Material Supplier
              </h1>
              <p className="text-xl text-slate-600 max-w-2xl mx-auto">
                Connect with local furniture builders and expand your business by supplying quality materials.
              </p>
            </div>
            <SupplierRegistration />
          </div>
        </div>
      </div>
    );
  }

  // Supplier dashboard metrics
  const totalInventoryValue = inventory.reduce(
    (sum: number, item: any) => sum + (parseFloat(item.listingPrice) * parseFloat(item.quantityInStock)), 
    0
  );
  const activeListings = inventory.filter((item: any) => item.isActive).length;
  const pendingOrders = materialOrders.filter((order: any) => order.status === "pending").length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-serif text-3xl text-charcoal mb-2">
              {supplier.businessName}
            </h1>
            <div className="flex items-center gap-2">
              <Badge variant={supplier.status === "approved" ? "default" : "secondary"}>
                {supplier.status.charAt(0).toUpperCase() + supplier.status.slice(1)}
              </Badge>
              {supplier.verified && (
                <Badge variant="outline" className="text-green-600 border-green-600">
                  Verified
                </Badge>
              )}
            </div>
          </div>
          <Button asChild>
            <Link href="/supplier/settings">
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </Link>
          </Button>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Inventory Value</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${totalInventoryValue.toLocaleString()}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Listings</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeListings}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Orders</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pendingOrders}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Lead Time</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{supplier.leadTime || 7} days</div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="inventory" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="inventory">Inventory Management</TabsTrigger>
            <TabsTrigger value="orders">Material Orders</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>
          
          <TabsContent value="inventory" className="space-y-6">
            <SupplierInventoryManager supplierId={supplier.id} />
          </TabsContent>
          
          <TabsContent value="orders" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Orders</CardTitle>
                <CardDescription>Material orders from local builders</CardDescription>
              </CardHeader>
              <CardContent>
                {ordersLoading ? (
                  <div className="animate-pulse space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-16 bg-slate-200 rounded"></div>
                    ))}
                  </div>
                ) : materialOrders.length === 0 ? (
                  <div className="text-center py-8">
                    <Package className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                    <p className="text-slate-600">No orders yet</p>
                    <p className="text-sm text-slate-500 mt-2">
                      Orders will appear here when builders request your materials
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {materialOrders.map((order: any) => (
                      <div key={order.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="font-medium">Order #{order.orderNumber}</p>
                            <p className="text-sm text-slate-600">
                              {order.builder?.businessName || `${order.builder?.firstName} ${order.builder?.lastName}`}
                            </p>
                          </div>
                          <Badge variant={order.status === "confirmed" ? "default" : "secondary"}>
                            {order.status}
                          </Badge>
                        </div>
                        <div className="flex justify-between items-center text-sm text-slate-600">
                          <span>Total: ${parseFloat(order.totalAmount).toLocaleString()}</span>
                          <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="analytics" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Business Analytics</CardTitle>
                <CardDescription>Track your supplier performance and growth</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <p className="text-slate-600">Analytics coming soon</p>
                  <p className="text-sm text-slate-500 mt-2">
                    Track sales trends, popular materials, and business insights
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}