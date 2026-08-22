import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UnifiedHeader } from "@/components/unified-header";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";
import { 
  DollarSign, TrendingUp, Users, Package, Star, Calendar,
  FileText, Download, Eye, Edit3, Plus, Trash2, Share2,
  Clock, MessageCircle, Target, Award, Briefcase, Settings,
  BarChart3, PieChart as PieChartIcon, Activity, Bell, AlertTriangle
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";

interface BuilderEarnings {
  month: string;
  gross: number;
  commissions: number;
  net: number;
  orders: number;
}

interface PerformanceMetric {
  metric: string;
  current: number;
  target: number;
  trend: "up" | "down" | "stable";
}

interface MarketingCampaign {
  id: string;
  name: string;
  type: "featured" | "discount" | "promotion";
  status: "active" | "paused" | "completed";
  budget: number;
  impressions: number;
  clicks: number;
  conversions: number;
  startDate: string;
  endDate: string;
}

interface InventoryItem {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  status: "in_stock" | "low_stock" | "out_of_stock";
  images: string[];
  description: string;
}

export default function BuilderBusinessTools() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [timeRange, setTimeRange] = useState<"7d" | "30d" | "90d" | "1y">("30d");
  const { toast } = useToast();
  const { user } = useAuth();

  // Check if user is a builder
  useEffect(() => {
    if (user && user.userType !== "builder") {
      toast({
        title: "Access Denied",
        description: "This page is only available to builders",
        variant: "destructive",
      });
      window.location.href = "/";
    } else if (user) {
      setIsAuthenticated(true);
    }
  }, [user, toast]);

  // Mock financial data
  const earningsData: BuilderEarnings[] = [
    { month: "Jan", gross: 12500, commissions: 1250, net: 11250, orders: 8 },
    { month: "Feb", gross: 15800, commissions: 1580, net: 14220, orders: 12 },
    { month: "Mar", gross: 18200, commissions: 1820, net: 16380, orders: 15 },
    { month: "Apr", gross: 22400, commissions: 2240, net: 20160, orders: 18 },
    { month: "May", gross: 28600, commissions: 2860, net: 25740, orders: 22 },
    { month: "Jun", gross: 31200, commissions: 3120, net: 28080, orders: 26 }
  ];

  const performanceMetrics: PerformanceMetric[] = [
    { metric: "Conversion Rate", current: 24.5, target: 30.0, trend: "up" },
    { metric: "Avg Response Time (hrs)", current: 1.8, target: 2.0, trend: "up" },
    { metric: "Customer Satisfaction", current: 4.7, target: 4.5, trend: "up" },
    { metric: "Project Completion Rate", current: 94.2, target: 95.0, trend: "stable" },
    { metric: "Repeat Customer Rate", current: 32.1, target: 35.0, trend: "down" },
    { metric: "Average Order Value", current: 1247, target: 1200, trend: "up" }
  ];

  const marketingCampaigns: MarketingCampaign[] = [
    {
      id: "1",
      name: "Spring Kitchen Sale",
      type: "discount",
      status: "active",
      budget: 500,
      impressions: 12500,
      clicks: 340,
      conversions: 8,
      startDate: "2024-01-01",
      endDate: "2024-01-31"
    },
    {
      id: "2",
      name: "Featured Listing - Dining Tables",
      type: "featured",
      status: "active",
      budget: 200,
      impressions: 8900,
      clicks: 156,
      conversions: 3,
      startDate: "2024-01-15",
      endDate: "2024-02-15"
    }
  ];

  const inventoryItems: InventoryItem[] = [
    {
      id: "1",
      name: "Custom Oak Dining Table",
      category: "Dining Tables",
      price: 2800,
      stock: 3,
      status: "in_stock",
      images: ["/api/placeholder/300/200"],
      description: "Handcrafted solid oak dining table, seats 8 people"
    },
    {
      id: "2",
      name: "Maple Kitchen Cabinets Set",
      category: "Kitchen Cabinets",
      price: 8500,
      stock: 1,
      status: "low_stock",
      images: ["/api/placeholder/300/200"],
      description: "Complete maple kitchen cabinet set with soft-close hinges"
    },
    {
      id: "3",
      name: "Custom Bookshelf Unit",
      category: "Shelving",
      price: 1200,
      stock: 0,
      status: "out_of_stock",
      images: ["/api/placeholder/300/200"],
      description: "Floor-to-ceiling bookshelf with adjustable shelves"
    }
  ];

  const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7c7c'];

  if (!isAuthenticated) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <UnifiedHeader />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Builder Business Tools</h1>
          <p className="text-gray-600">
            Comprehensive tools for managing your furniture building business
          </p>
        </div>

        <Tabs defaultValue="financial" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="financial">Financial Dashboard</TabsTrigger>
            <TabsTrigger value="performance">Performance Insights</TabsTrigger>
            <TabsTrigger value="marketing">Marketing Tools</TabsTrigger>
            <TabsTrigger value="inventory">Inventory Management</TabsTrigger>
          </TabsList>

          {/* Financial Dashboard Tab */}
          <TabsContent value="financial" className="space-y-6">
            {/* Financial KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <DollarSign className="h-5 w-5 text-green-600" />
                    <span className="font-medium">Total Earnings</span>
                  </div>
                  <p className="text-2xl font-bold text-green-700">$128.7K</p>
                  <p className="text-sm text-gray-500">+23% from last period</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Package className="h-5 w-5 text-blue-600" />
                    <span className="font-medium">Completed Orders</span>
                  </div>
                  <p className="text-2xl font-bold text-blue-700">101</p>
                  <p className="text-sm text-gray-500">+18% from last period</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="h-5 w-5 text-purple-600" />
                    <span className="font-medium">Avg Order Value</span>
                  </div>
                  <p className="text-2xl font-bold text-purple-700">$1,274</p>
                  <p className="text-sm text-gray-500">+12% from last period</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Star className="h-5 w-5 text-yellow-600" />
                    <span className="font-medium">Rating</span>
                  </div>
                  <p className="text-2xl font-bold text-yellow-700">4.8</p>
                  <p className="text-sm text-gray-500">Based on 89 reviews</p>
                </CardContent>
              </Card>
            </div>

            {/* Earnings Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Earnings Overview</span>
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-2" />
                    Tax Documents
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={earningsData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip formatter={(value) => [`$${Number(value).toLocaleString()}`, "Amount"]} />
                      <Legend />
                      <Bar dataKey="gross" fill="#8884d8" name="Gross Earnings" />
                      <Bar dataKey="commissions" fill="#82ca9d" name="Platform Fees" />
                      <Bar dataKey="net" fill="#ffc658" name="Net Earnings" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Payment History */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Payments</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[1, 2, 3, 4, 5].map((payment) => (
                    <div key={payment} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <Calendar className="h-4 w-4 text-gray-500" />
                        <div>
                          <p className="font-medium">Payment #{1000 + payment}</p>
                          <p className="text-sm text-gray-600">Jan {payment + 10}, 2024</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">${(Math.random() * 5000 + 1000).toFixed(0)}</p>
                        <Badge variant="default" className="text-xs">Paid</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Performance Insights Tab */}
          <TabsContent value="performance" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Performance Metrics */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Performance Metrics
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {performanceMetrics.map((metric) => (
                    <div key={metric.metric} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">{metric.metric}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm">{metric.current}{metric.metric.includes("Rate") ? "%" : metric.metric.includes("hrs") ? "h" : ""}</span>
                          <TrendingUp className={`h-3 w-3 ${metric.trend === "up" ? "text-green-500" : metric.trend === "down" ? "text-red-500" : "text-gray-500"}`} />
                        </div>
                      </div>
                      <Progress 
                        value={metric.current} 
                        max={metric.target > metric.current ? metric.target : metric.current * 1.2}
                        className="h-2"
                      />
                      <p className="text-xs text-gray-500">Target: {metric.target}{metric.metric.includes("Rate") ? "%" : metric.metric.includes("hrs") ? "h" : ""}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Conversion Funnel */}
              <Card>
                <CardHeader>
                  <CardTitle>Conversion Funnel</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span>Profile Views</span>
                      <span className="font-semibold">2,450</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div className="bg-blue-600 h-3 rounded-full" style={{ width: "100%" }}></div>
                    </div>

                    <div className="flex items-center justify-between">
                      <span>Inquiries</span>
                      <span className="font-semibold">980</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div className="bg-blue-600 h-3 rounded-full" style={{ width: "40%" }}></div>
                    </div>

                    <div className="flex items-center justify-between">
                      <span>Quotes Sent</span>
                      <span className="font-semibold">450</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div className="bg-blue-600 h-3 rounded-full" style={{ width: "18%" }}></div>
                    </div>

                    <div className="flex items-center justify-between">
                      <span>Orders Placed</span>
                      <span className="font-semibold">240</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div className="bg-green-600 h-3 rounded-full" style={{ width: "10%" }}></div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Response Time Analysis */}
            <Card>
              <CardHeader>
                <CardTitle>Response Time Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={earningsData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="orders" stroke="#8884d8" strokeWidth={2} name="Orders" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Marketing Tools Tab */}
          <TabsContent value="marketing" className="space-y-6">
            {/* Active Campaigns */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Marketing Campaigns</span>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    New Campaign
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {marketingCampaigns.map((campaign) => (
                    <div key={campaign.id} className="p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h4 className="font-semibold">{campaign.name}</h4>
                          <div className="flex gap-2 mt-1">
                            <Badge variant={campaign.status === "active" ? "default" : "secondary"}>
                              {campaign.status}
                            </Badge>
                            <Badge variant="outline">{campaign.type}</Badge>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline">
                            <Eye className="h-3 w-3" />
                          </Button>
                          <Button size="sm" variant="outline">
                            <Edit3 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-gray-600">Budget</p>
                          <p className="font-semibold">${campaign.budget}</p>
                        </div>
                        <div>
                          <p className="text-gray-600">Impressions</p>
                          <p className="font-semibold">{campaign.impressions.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-gray-600">Clicks</p>
                          <p className="font-semibold">{campaign.clicks}</p>
                        </div>
                        <div>
                          <p className="text-gray-600">Conversions</p>
                          <p className="font-semibold">{campaign.conversions}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Featured Listings */}
            <Card>
              <CardHeader>
                <CardTitle>Featured Listings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-16 h-16 bg-gray-200 rounded-lg"></div>
                      <div>
                        <h4 className="font-medium">Custom Oak Dining Table</h4>
                        <p className="text-sm text-gray-600">Featured until Jan 31</p>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <Badge variant="default">Active</Badge>
                      <span className="text-sm text-gray-600">234 views</span>
                    </div>
                  </div>

                  <div className="p-4 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                    <Button variant="outline">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Featured Listing
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Inventory Management Tab */}
          <TabsContent value="inventory" className="space-y-6">
            {/* Inventory Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Package className="h-5 w-5 text-blue-600" />
                    <span className="font-medium">Total Items</span>
                  </div>
                  <p className="text-2xl font-bold text-blue-700">{inventoryItems.length}</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="h-5 w-5 text-green-600" />
                    <span className="font-medium">In Stock</span>
                  </div>
                  <p className="text-2xl font-bold text-green-700">
                    {inventoryItems.filter(item => item.status === "in_stock").length}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="h-5 w-5 text-yellow-600" />
                    <span className="font-medium">Low Stock</span>
                  </div>
                  <p className="text-2xl font-bold text-yellow-700">
                    {inventoryItems.filter(item => item.status === "low_stock").length}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Trash2 className="h-5 w-5 text-red-600" />
                    <span className="font-medium">Out of Stock</span>
                  </div>
                  <p className="text-2xl font-bold text-red-700">
                    {inventoryItems.filter(item => item.status === "out_of_stock").length}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Inventory Items */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Inventory Items</span>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Item
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {inventoryItems.map((item) => (
                    <div key={item.id} className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg">
                      <div className="w-20 h-20 bg-gray-200 rounded-lg flex-shrink-0"></div>
                      
                      <div className="flex-1">
                        <h4 className="font-semibold">{item.name}</h4>
                        <p className="text-sm text-gray-600 mb-2">{item.description}</p>
                        <div className="flex items-center gap-4">
                          <Badge variant="outline">{item.category}</Badge>
                          <span className="text-sm font-medium">${item.price.toLocaleString()}</span>
                          <Badge 
                            variant={
                              item.status === "in_stock" ? "default" : 
                              item.status === "low_stock" ? "secondary" : "destructive"
                            }
                          >
                            {item.stock} in stock
                          </Badge>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          <Edit3 className="h-3 w-3" />
                        </Button>
                        <Button size="sm" variant="outline">
                          <Eye className="h-3 w-3" />
                        </Button>
                        <Button size="sm" variant="outline">
                          <Share2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}