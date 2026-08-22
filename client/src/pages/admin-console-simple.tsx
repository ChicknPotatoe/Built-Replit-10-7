import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { UnifiedHeader } from "@/components/unified-header";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import { 
  Search, User, Phone, Mail, Calendar, Package, 
  DollarSign, Star, MapPin, Clock, AlertCircle,
  Shield, Users, ShoppingCart, BarChart3, Settings, Flag
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface MockUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  userType: string;
  profileImageUrl?: string | null;
}

interface MockOrder {
  id: string;
  title: string;
  status: string;
  budget: string;
  createdAt: string;
  description: string;
}

interface AdminSearchResult {
  user: MockUser;
  orders: MockOrder[];
  totalSpent: number;
  totalOrders: number;
  averageOrderValue: number;
}

interface FeatureFlag {
  id: number;
  key: string;
  name: string;
  description: string;
  enabled: boolean;
}

export default function AdminConsole() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<AdminSearchResult | null>(null);
  const [searchType, setSearchType] = useState<"email" | "phone">("email");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminCredentials, setAdminCredentials] = useState({ username: "", password: "" });
  const [activeTab, setActiveTab] = useState<"search" | "features">("search");
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // Check if admin is already authenticated - BLOCK ACCESS COMPLETELY
  useEffect(() => {
    const adminAuth = localStorage.getItem('adminAuthenticated');
    if (adminAuth === 'true') {
      setIsAuthenticated(true);
    } else {
      // Block access - redirect to home page
      setLocation('/');
      toast({
        title: "Access Denied",
        description: "Admin access is restricted",
        variant: "destructive",
      });
    }
  }, [setLocation, toast]);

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

  // Mock search function for demo
  const handleSearch = () => {
    if (!searchQuery.trim()) return;
    
    // Mock search result
    const mockResult: AdminSearchResult = {
      user: {
        id: "user_123",
        email: searchQuery.includes("@") ? searchQuery : "john.doe@example.com",
        firstName: "John",
        lastName: "Doe",
        userType: "buyer",
        profileImageUrl: null
      },
      orders: [
        {
          id: "order_1",
          title: "Custom Dining Table",
          status: "completed",
          budget: "$2,500",
          createdAt: "2024-01-15",
          description: "8-person oak dining table"
        },
        {
          id: "order_2", 
          title: "Kitchen Cabinets",
          status: "in_progress",
          budget: "$8,500",
          createdAt: "2024-02-01",
          description: "Complete kitchen cabinet set"
        }
      ],
      totalSpent: 11000,
      totalOrders: 2,
      averageOrderValue: 5500
    };

    setSelectedUser(mockResult);
    toast({
      title: "User Found",
      description: `Found user: ${mockResult.user.email}`,
    });
  };

  // Fetch feature flags
  const { data: featureFlagsData } = useQuery<{ flags?: FeatureFlag[] }>({
    queryKey: ["/api/feature-flags"],
    enabled: isAuthenticated
  });

  const featureFlags = featureFlagsData?.flags || [];

  const toggleFeatureFlagMutation = useMutation({
    mutationFn: async ({ key, enabled }: { key: string; enabled: boolean }) => {
      const res = await apiRequest("PUT", `/api/admin/feature-flags/${key}`, { enabled });
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Feature Flag Updated",
        description: "The feature flag has been updated successfully",
      });
      // Refetch feature flags
      window.location.reload();
    },
    onError: (error: Error) => {
      toast({
        title: "Update Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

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
                <div className="text-sm text-gray-500 mb-2">Demo credentials:</div>
                <div className="text-xs text-gray-400">Username: admin | Password: support2024</div>
                <Button 
                  variant="outline" 
                  onClick={() => setLocation("/")}
                  className="text-sm mt-3"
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

  return (
    <div className="min-h-screen bg-gray-50">
      <UnifiedHeader />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Admin Console Header */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Console</h1>
            <p className="text-gray-600">
              Manage users, feature flags, and system configuration
            </p>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={() => window.location.href = '/admin/analytics'}
              className="flex items-center gap-2"
            >
              <BarChart3 className="h-4 w-4" />
              Analytics Dashboard
            </Button>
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
        </div>

        {/* Navigation Tabs */}
        <div className="mb-6 flex gap-2">
          <Button
            variant={activeTab === "search" ? "default" : "outline"}
            onClick={() => setActiveTab("search")}
            className="flex items-center gap-2"
            data-testid="tab-user-search"
          >
            <Search className="h-4 w-4" />
            User Search
          </Button>
          <Button
            variant={activeTab === "features" ? "default" : "outline"}
            onClick={() => setActiveTab("features")}
            className="flex items-center gap-2"
            data-testid="tab-feature-flags"
          >
            <Flag className="h-4 w-4" />
            Manage Feature Flags
          </Button>
        </div>

        {/* User Search Tab */}
        {activeTab === "search" && (
          <>
        {/* Search Section */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              User Lookup
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex gap-2">
                <Button
                  variant={searchType === "email" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSearchType("email")}
                  data-testid="button-search-email"
                >
                  <Mail className="h-4 w-4 mr-1" />
                  Email
                </Button>
                <Button
                  variant={searchType === "phone" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSearchType("phone")}
                  data-testid="button-search-phone"
                >
                  <Phone className="h-4 w-4 mr-1" />
                  Phone
                </Button>
              </div>
              <div className="flex gap-2 flex-1">
                <Input
                  placeholder={`Enter ${searchType}...`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                  data-testid="input-search"
                  className="flex-1"
                />
                <Button onClick={handleSearch} data-testid="button-search">
                  <Search className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* User Information */}
        {selectedUser && (
          <div className="space-y-6">
            {/* User Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  User Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-start gap-4 mb-6">
                  <Avatar className="h-16 w-16">
                    <AvatarImage src={selectedUser.user.profileImageUrl || undefined} />
                    <AvatarFallback className="text-lg">
                      {selectedUser.user.firstName?.[0]}{selectedUser.user.lastName?.[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">
                      {selectedUser.user.firstName} {selectedUser.user.lastName}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600">
                      <p><strong>Email:</strong> {selectedUser.user.email}</p>
                      <p><strong>User Type:</strong> 
                        <Badge variant="secondary" className="ml-2">
                          {selectedUser.user.userType}
                        </Badge>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Statistics */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <ShoppingCart className="h-5 w-5 text-blue-600" />
                      <span className="font-medium">Total Orders</span>
                    </div>
                    <p className="text-2xl font-bold text-blue-700">{selectedUser.totalOrders}</p>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <DollarSign className="h-5 w-5 text-green-600" />
                      <span className="font-medium">Total Spent</span>
                    </div>
                    <p className="text-2xl font-bold text-green-700">
                      ${selectedUser.totalSpent.toLocaleString()}
                    </p>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Star className="h-5 w-5 text-purple-600" />
                      <span className="font-medium">Avg Order Value</span>
                    </div>
                    <p className="text-2xl font-bold text-purple-700">
                      ${selectedUser.averageOrderValue.toLocaleString()}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Order History */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Order History
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {selectedUser.orders.map((order) => (
                    <div key={order.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold">{order.title}</h4>
                        <Badge 
                          variant={order.status === "completed" ? "default" : "secondary"}
                        >
                          {order.status.replace("_", " ")}
                        </Badge>
                      </div>
                      <p className="text-gray-600 text-sm mb-2">{order.description}</p>
                      <div className="flex gap-4 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <DollarSign className="h-4 w-4" />
                          {order.budget}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {order.createdAt}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* No User Selected State */}
        {!selectedUser && (
          <Card>
            <CardContent className="text-center py-12">
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No User Selected</h3>
              <p className="text-gray-600">
                Search for a user by email or phone number to view their information and order history.
              </p>
            </CardContent>
          </Card>
        )}
          </>
        )}

        {/* Feature Flags Management Tab */}
        {activeTab === "features" && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Feature Flags Management
              </CardTitle>
              <p className="text-sm text-gray-600">
                Control which features are enabled across the platform
              </p>
            </CardHeader>
            <CardContent>
              {featureFlags.length === 0 ? (
                <div className="text-center py-8">
                  <Flag className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Feature Flags</h3>
                  <p className="text-gray-600">
                    No feature flags are currently configured.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {featureFlags.map((flag: FeatureFlag) => (
                    <div 
                      key={flag.id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <h4 className="font-medium text-gray-900">{flag.name}</h4>
                          <Badge variant={flag.enabled ? "default" : "secondary"}>
                            {flag.enabled ? "Enabled" : "Disabled"}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{flag.description}</p>
                        <p className="text-xs text-gray-400 mt-1">Key: {flag.key}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Switch
                          checked={flag.enabled}
                          onCheckedChange={(enabled) => 
                            toggleFeatureFlagMutation.mutate({ key: flag.key, enabled })
                          }
                          disabled={toggleFeatureFlagMutation.isPending}
                          data-testid={`switch-feature-flag-${flag.key}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}