import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UnifiedHeader } from "@/components/unified-header";
import { OrderTimeline } from "@/components/order-timeline";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { 
  Search, User, Phone, Mail, Calendar, Package, 
  DollarSign, Star, MapPin, Clock, AlertCircle,
  TrendingUp, Activity, Users, ShoppingCart, Shield
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { User as UserType } from "@shared/schema";

interface AdminBuilder {
  id: number;
  businessName?: string | null;
  specialties?: string[] | null;
  city?: string | null;
  state?: string | null;
  averageRating?: number | null;
  yearsExperience?: number | null;
  insurance?: boolean | null;
}

interface AdminOrder {
  id: string | number;
  title: string;
  status?: string | null;
  description?: string | null;
  finalPrice?: number | string | null;
  budget?: number | string | null;
  builderName?: string | null;
  createdAt?: string | Date | null;
  targetCompletion?: string | Date | null;
}

interface UserSearchResult {
  user: UserType;
  builder?: AdminBuilder;
  orders: AdminOrder[];
  totalSpent: number;
  totalOrders: number;
  averageOrderValue: number;
  lastOrderDate: string;
  accountCreated: string;
}

export default function AdminConsole() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<UserSearchResult | null>(null);
  const [searchType, setSearchType] = useState<"email" | "phone">("email");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminCredentials, setAdminCredentials] = useState({ username: "", password: "" });
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // Check if admin is already authenticated (check localStorage)
  useEffect(() => {
    const adminAuth = localStorage.getItem('adminAuthenticated');
    if (adminAuth === 'true') {
      setIsAuthenticated(true);
    }
  }, []);

  // Admin login function
  const adminLoginMutation = useMutation({
    mutationFn: async ({ username, password }: { username: string; password: string }) => {
      const res = await apiRequest("POST", "/api/admin/login", { username, password });
      return await res.json();
    },
    onSuccess: () => {
      setIsAuthenticated(true);
      localStorage.setItem('adminAuthenticated', 'true');
      toast({
        title: "Admin Access Granted",
        description: "Welcome to the admin console",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Access Denied",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleAdminLogin = () => {
    if (!adminCredentials.username || !adminCredentials.password) {
      toast({
        title: "Credentials Required",
        description: "Please enter both username and password",
        variant: "destructive",
      });
      return;
    }
    adminLoginMutation.mutate(adminCredentials);
  };

  const handleAdminLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('adminAuthenticated');
    setSelectedUser(null);
    setSearchQuery("");
    toast({
      title: "Logged Out",
      description: "Admin session ended",
    });
  };

  // If not authenticated, show login form
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50">
        <UnifiedHeader />
        
        <div className="max-w-md mx-auto px-4 pt-20">
          <Card className="shadow-lg">
            <CardHeader className="text-center">
              <div className="mx-auto w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <Shield className="h-6 w-6 text-blue-600" />
              </div>
              <CardTitle className="text-2xl font-bold">Admin Access</CardTitle>
              <p className="text-gray-600">Enter your credentials to access the admin console</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Username</label>
                <Input
                  type="text"
                  placeholder="Enter admin username"
                  value={adminCredentials.username}
                  onChange={(e) => setAdminCredentials(prev => ({ ...prev, username: e.target.value }))}
                  data-testid="input-admin-username"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Password</label>
                <Input
                  type="password"
                  placeholder="Enter admin password"
                  value={adminCredentials.password}
                  onChange={(e) => setAdminCredentials(prev => ({ ...prev, password: e.target.value }))}
                  onKeyPress={(e) => e.key === "Enter" && handleAdminLogin()}
                  data-testid="input-admin-password"
                />
              </div>
              <Button 
                onClick={handleAdminLogin}
                disabled={adminLoginMutation.isPending}
                className="w-full"
                data-testid="button-admin-login"
              >
                {adminLoginMutation.isPending ? "Authenticating..." : "Access Admin Console"}
              </Button>
              <div className="text-center pt-4">
                <Button 
                  variant="outline" 
                  onClick={() => setLocation("/")}
                  className="text-sm"
                >
                  ← Back to Home
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Search for users
  const searchUserMutation = useMutation({
    mutationFn: async ({ query, type }: { query: string; type: "email" | "phone" }) => {
      const res = await apiRequest("POST", "/api/admin/search-user", { query, type });
      return await res.json();
    },
    onSuccess: (data: UserSearchResult) => {
      setSelectedUser(data);
      toast({
        title: "User Found",
        description: `Found user: ${data.user.email || "User"}`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Search Failed",
        description: error.message,
        variant: "destructive",
      });
      setSelectedUser(null);
    },
  });

  const handleSearch = () => {
    if (!searchQuery.trim()) return;
    searchUserMutation.mutate({ query: searchQuery.trim(), type: searchType });
  };

  const getUserInitials = (user: UserType) => {
    if (user.firstName && user.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    return user.email?.[0]?.toUpperCase() || "U";
  };

  const formatCurrency = (amount?: number | string | null) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(Number(amount ?? 0));
  };

  const formatDate = (dateString?: string | Date | null) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <UnifiedHeader />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Admin Console Header */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Console</h1>
            <p className="text-gray-600">
              Look up buyers and builders to view their order history and provide support
            </p>
          </div>
          <Button 
            variant="outline" 
            onClick={handleAdminLogout}
            data-testid="button-admin-logout"
            className="flex items-center gap-2"
          >
            <Shield className="h-4 w-4" />
            Logout Admin
          </Button>
        </div>

        {/* Search Section */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              User Lookup
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 items-end">
              <div className="flex-1">
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Search by {searchType === "email" ? "Email" : "Phone"}
                </label>
                <div className="flex gap-2">
                  <Button
                    variant={searchType === "email" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSearchType("email")}
                    data-testid="search-type-email"
                  >
                    <Mail className="h-4 w-4 mr-1" />
                    Email
                  </Button>
                  <Button
                    variant={searchType === "phone" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSearchType("phone")}
                    data-testid="search-type-phone"
                  >
                    <Phone className="h-4 w-4 mr-1" />
                    Phone
                  </Button>
                </div>
              </div>
              <div className="flex-2">
                <Input
                  placeholder={searchType === "email" ? "Enter email address..." : "Enter phone number..."}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                  data-testid="input-search-user"
                />
              </div>
              <Button 
                onClick={handleSearch}
                disabled={searchUserMutation.isPending || !searchQuery.trim()}
                data-testid="button-search-user"
              >
                {searchUserMutation.isPending ? "Searching..." : "Search"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* User Details */}
        {selectedUser && (
          <div className="space-y-6">
            {/* User Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={selectedUser.user.profileImageUrl ?? undefined} />
                    <AvatarFallback className="bg-blue-100 text-blue-600">
                      {getUserInitials(selectedUser.user)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h2 className="text-xl font-semibold">
                      {selectedUser.user.firstName} {selectedUser.user.lastName}
                    </h2>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      {selectedUser.user.email && (
                        <span className="flex items-center gap-1">
                          <Mail className="h-4 w-4" />
                          {selectedUser.user.email}
                        </span>
                      )}
                      {selectedUser.builder && (
                        <Badge variant="secondary" className="bg-green-100 text-green-800">
                          Builder
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{selectedUser.totalOrders}</div>
                    <div className="text-sm text-gray-600 flex items-center justify-center gap-1">
                      <ShoppingCart className="h-4 w-4" />
                      Total Orders
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {formatCurrency(selectedUser.totalSpent)}
                    </div>
                    <div className="text-sm text-gray-600 flex items-center justify-center gap-1">
                      <DollarSign className="h-4 w-4" />
                      Total Spent
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">
                      {formatCurrency(selectedUser.averageOrderValue)}
                    </div>
                    <div className="text-sm text-gray-600 flex items-center justify-center gap-1">
                      <TrendingUp className="h-4 w-4" />
                      Avg Order Value
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">
                      {selectedUser.lastOrderDate ? formatDate(selectedUser.lastOrderDate) : "N/A"}
                    </div>
                    <div className="text-sm text-gray-600 flex items-center justify-center gap-1">
                      <Clock className="h-4 w-4" />
                      Last Order
                    </div>
                  </div>
                </div>
                
                <Separator className="my-4" />
                
                <div className="text-sm text-gray-600">
                  <p className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Account created: {formatDate(selectedUser.accountCreated)}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Builder Details */}
            {selectedUser.builder && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Builder Information
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Business Details</h4>
                      <div className="space-y-2 text-sm">
                        <p><strong>Business Name:</strong> {selectedUser.builder.businessName}</p>
                        <p><strong>Specialties:</strong> {selectedUser.builder.specialties?.join(", ") || "Not specified"}</p>
                        <p className="flex items-center gap-1">
                          <MapPin className="h-4 w-4" />
                          <strong>Location:</strong> {selectedUser.builder.city}, {selectedUser.builder.state}
                        </p>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Performance</h4>
                      <div className="space-y-2 text-sm">
                        <p className="flex items-center gap-1">
                          <Star className="h-4 w-4 text-yellow-500" />
                          <strong>Rating:</strong> {selectedUser.builder.averageRating?.toFixed(1) || "No ratings"}/5.0
                        </p>
                        <p><strong>Years Experience:</strong> {selectedUser.builder.yearsExperience || "Not specified"}</p>
                        <p><strong>Insurance:</strong> {selectedUser.builder.insurance ? "✅ Yes" : "❌ No"}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Order Management Tabs */}
            <Tabs defaultValue="timeline" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="timeline" data-testid="tab-timeline">
                  <Activity className="h-4 w-4 mr-2" />
                  Timeline View
                </TabsTrigger>
                <TabsTrigger value="summary" data-testid="tab-summary">
                  <Package className="h-4 w-4 mr-2" />
                  Order Summary
                </TabsTrigger>
              </TabsList>

              <TabsContent value="timeline" className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Order Timeline</CardTitle>
                    <p className="text-sm text-gray-600">
                      Chronological view of all orders and activities
                    </p>
                  </CardHeader>
                  <CardContent>
                    {selectedUser.orders.length > 0 ? (
                      <OrderTimeline orders={selectedUser.orders} />
                    ) : (
                      <div className="text-center py-8">
                        <Package className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-600">No orders found for this user</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="summary" className="mt-6">
                <div className="grid gap-6">
                  {selectedUser.orders.length > 0 ? (
                    selectedUser.orders.map((order) => (
                      <Card key={order.id} className="hover:shadow-md transition-shadow">
                        <CardContent className="p-6">
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <h3 className="font-semibold text-lg">{order.title}</h3>
                              <p className="text-sm text-gray-600">Order #{order.id}</p>
                            </div>
                            <div className="text-right">
                              <Badge
                                variant={
                                  order.status === "completed" ? "default" :
                                  order.status === "in_progress" ? "secondary" :
                                  order.status === "pending" ? "outline" : "destructive"
                                }
                                data-testid={`status-${order.id}`}
                              >
                                {order.status?.replace("_", " ").toUpperCase()}
                              </Badge>
                              <p className="text-lg font-bold text-green-600 mt-1">
                                {formatCurrency(order.finalPrice || order.budget)}
                              </p>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                            <div>
                              <p className="text-gray-600">Builder</p>
                              <p className="font-medium">{order.builderName || "Not assigned"}</p>
                            </div>
                            <div>
                              <p className="text-gray-600">Created</p>
                              <p className="font-medium">{formatDate(order.createdAt)}</p>
                            </div>
                            <div>
                              <p className="text-gray-600">Deadline</p>
                              <p className="font-medium">
                                {order.targetCompletion ? formatDate(order.targetCompletion) : "Not set"}
                              </p>
                            </div>
                          </div>
                          
                          {order.description && (
                            <div className="mt-4 pt-4 border-t">
                              <p className="text-sm text-gray-700">{order.description}</p>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    <Card>
                      <CardContent className="p-12 text-center">
                        <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">No Orders</h3>
                        <p className="text-gray-600">This user hasn't placed any orders yet.</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        )}

        {/* Empty State */}
        {!selectedUser && !searchUserMutation.isPending && (
          <Card className="border-dashed">
            <CardContent className="p-12 text-center">
              <Search className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Search for Users</h3>
              <p className="text-gray-600 mb-4">
                Enter an email address or phone number to look up buyer or builder information
              </p>
              <div className="flex items-center justify-center gap-4 text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  User profiles
                </span>
                <span className="flex items-center gap-1">
                  <Package className="h-4 w-4" />
                  Order history
                </span>
                <span className="flex items-center gap-1">
                  <Activity className="h-4 w-4" />
                  Activity timeline
                </span>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}