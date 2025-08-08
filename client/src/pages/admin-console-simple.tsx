import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { UnifiedHeader } from "@/components/unified-header";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Search, User, Phone, Mail, Calendar, Package, 
  DollarSign, Star, MapPin, Clock, AlertCircle,
  Shield, Users, ShoppingCart, BarChart3
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface MockUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  userType: "buyer" | "builder";
  profileImageUrl?: string;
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

export default function AdminConsole() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<AdminSearchResult | null>(null);
  const [searchType, setSearchType] = useState<"email" | "phone">("email");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminCredentials, setAdminCredentials] = useState({ username: "", password: "" });
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // Check if admin is already authenticated
  useEffect(() => {
    const adminAuth = localStorage.getItem('adminAuthenticated');
    if (adminAuth === 'true') {
      setIsAuthenticated(true);
    } else {
      // Redirect to /admin if not authenticated
      setLocation('/admin');
    }
  }, [setLocation]);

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
        profileImageUrl: undefined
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
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Main admin console interface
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
                  data-testid="input-user-search"
                  className="flex-1"
                />
                <Button 
                  onClick={handleSearch} 
                  disabled={!searchQuery.trim()}
                  data-testid="button-search-submit"
                >
                  <Search className="h-4 w-4 mr-2" />
                  Search
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* User Details Section */}
        {selectedUser && (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* User Profile Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  User Profile
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 mb-6">
                  <Avatar className="h-16 w-16">
                    <AvatarImage src={selectedUser.user.profileImageUrl} />
                    <AvatarFallback className="bg-blue-100 text-blue-600 text-lg">
                      {selectedUser.user.firstName[0]}{selectedUser.user.lastName[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold text-lg">
                      {selectedUser.user.firstName} {selectedUser.user.lastName}
                    </h3>
                    <Badge variant={selectedUser.user.userType === "builder" ? "default" : "secondary"}>
                      {selectedUser.user.userType}
                    </Badge>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-gray-500" />
                    <span className="text-sm">{selectedUser.user.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-gray-500" />
                    <span className="text-sm">User ID: {selectedUser.user.id}</span>
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="mt-6 pt-6 border-t">
                  <h4 className="font-semibold mb-3">Account Summary</h4>
                  <div className="grid grid-cols-1 gap-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Total Orders</span>
                      <span className="font-medium">{selectedUser.totalOrders}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Total Spent</span>
                      <span className="font-medium">${selectedUser.totalSpent.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Average Order</span>
                      <span className="font-medium">${selectedUser.averageOrderValue.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Orders History */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ShoppingCart className="h-5 w-5" />
                    Order History
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {selectedUser.orders.map((order) => (
                      <div key={order.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h4 className="font-semibold">{order.title}</h4>
                            <p className="text-sm text-gray-600">{order.description}</p>
                          </div>
                          <Badge variant={
                            order.status === "completed" ? "default" : 
                            order.status === "in_progress" ? "secondary" : "outline"
                          }>
                            {order.status.replace("_", " ")}
                          </Badge>
                        </div>
                        
                        <div className="flex justify-between items-center text-sm">
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-1">
                              <DollarSign className="h-4 w-4 text-gray-500" />
                              <span>{order.budget}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Calendar className="h-4 w-4 text-gray-500" />
                              <span>{order.createdAt}</span>
                            </div>
                          </div>
                          <Button variant="outline" size="sm">
                            View Details
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!selectedUser && (
          <Card>
            <CardContent className="text-center py-12">
              <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Search for a User</h3>
              <p className="text-gray-600">
                Search for a user by email or phone number to view their information and order history.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}