import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UnifiedHeader } from "@/components/unified-header";
import { 
  BarChart, Bar, LineChart, Line, AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";
import { 
  DollarSign, TrendingUp, Users, Package, AlertTriangle,
  Calendar, Star, MapPin, Activity, ShoppingCart, Shield,
  FileText, Download, Filter, Search, Eye, Bell
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface RevenueData {
  month: string;
  revenue: number;
  commissions: number;
  platformFees: number;
  orders: number;
}

interface MarketData {
  category: string;
  orders: number;
  revenue: number;
  averagePrice: number;
}

interface RegionalData {
  region: string;
  orders: number;
  revenue: number;
}

interface FraudAlert {
  id: string;
  type: string;
  description: string;
  severity: "low" | "medium" | "high";
  timestamp: string;
  userId?: string;
  builderId?: string;
}

export default function AdminAnalytics() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [timeRange, setTimeRange] = useState<"7d" | "30d" | "90d" | "1y">("30d");
  const { toast } = useToast();

  // Check admin authentication
  useEffect(() => {
    const adminAuth = localStorage.getItem('adminAuthenticated');
    if (adminAuth !== 'true') {
      window.location.href = '/admin-console';
    } else {
      setIsAuthenticated(true);
    }
  }, []);

  // Mock data for demonstration
  const revenueData: RevenueData[] = [
    { month: "Jan", revenue: 85000, commissions: 8500, platformFees: 4250, orders: 45 },
    { month: "Feb", revenue: 92000, commissions: 9200, platformFees: 4600, orders: 52 },
    { month: "Mar", revenue: 78000, commissions: 7800, platformFees: 3900, orders: 38 },
    { month: "Apr", revenue: 105000, commissions: 10500, platformFees: 5250, orders: 63 },
    { month: "May", revenue: 118000, commissions: 11800, platformFees: 5900, orders: 71 },
    { month: "Jun", revenue: 134000, commissions: 13400, platformFees: 6700, orders: 82 }
  ];

  const marketData: MarketData[] = [
    { category: "Dining Tables", orders: 145, revenue: 287000, averagePrice: 1980 },
    { category: "Kitchen Cabinets", orders: 89, revenue: 534000, averagePrice: 6000 },
    { category: "Bedroom Sets", orders: 67, revenue: 402000, averagePrice: 6000 },
    { category: "Living Room", orders: 123, revenue: 369000, averagePrice: 3000 },
    { category: "Office Furniture", orders: 45, revenue: 135000, averagePrice: 3000 },
    { category: "Custom Shelving", orders: 78, revenue: 156000, averagePrice: 2000 }
  ];

  const regionalData: RegionalData[] = [
    { region: "California", orders: 156, revenue: 468000 },
    { region: "Texas", orders: 89, revenue: 267000 },
    { region: "New York", orders: 134, revenue: 402000 },
    { region: "Florida", orders: 67, revenue: 201000 },
    { region: "Illinois", orders: 45, revenue: 135000 },
    { region: "Other", orders: 156, revenue: 410000 }
  ];

  const fraudAlerts: FraudAlert[] = [
    {
      id: "1",
      type: "Suspicious Payment",
      description: "Multiple failed payment attempts from same IP",
      severity: "high",
      timestamp: "2024-01-15T14:30:00Z",
      userId: "user_123"
    },
    {
      id: "2", 
      type: "Unusual Activity",
      description: "Builder created 15 portfolios in one day",
      severity: "medium",
      timestamp: "2024-01-14T10:15:00Z",
      builderId: "builder_456"
    },
    {
      id: "3",
      type: "Price Manipulation",
      description: "Order price changed 5 times in 10 minutes",
      severity: "low",
      timestamp: "2024-01-13T16:45:00Z",
      userId: "user_789"
    }
  ];

  const performanceMetrics = {
    orderCompletionRate: 94.5,
    averageSatisfactionScore: 4.7,
    averageResponseTime: 2.3,
    builderRetentionRate: 87.2,
    customerRetentionRate: 76.8,
    disputeRate: 2.1
  };

  const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7c7c', '#8dd1e1', '#d084d0'];

  if (!isAuthenticated) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <UnifiedHeader />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Business Intelligence & Analytics</h1>
            <p className="text-gray-600">
              Comprehensive insights into platform performance, revenue, and market trends
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </Button>
          </div>
        </div>

        <Tabs defaultValue="revenue" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="revenue">Revenue Analytics</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="market">Market Analysis</TabsTrigger>
            <TabsTrigger value="fraud">Fraud Detection</TabsTrigger>
            <TabsTrigger value="insights">Key Insights</TabsTrigger>
          </TabsList>

          {/* Revenue Analytics Tab */}
          <TabsContent value="revenue" className="space-y-6">
            {/* Revenue KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <DollarSign className="h-5 w-5 text-green-600" />
                    <span className="font-medium">Total Revenue</span>
                  </div>
                  <p className="text-2xl font-bold text-green-700">$612K</p>
                  <p className="text-sm text-gray-500">+15% from last month</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Users className="h-5 w-5 text-blue-600" />
                    <span className="font-medium">Builder Commissions</span>
                  </div>
                  <p className="text-2xl font-bold text-blue-700">$61.2K</p>
                  <p className="text-sm text-gray-500">10% of revenue</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="h-5 w-5 text-purple-600" />
                    <span className="font-medium">Platform Fees</span>
                  </div>
                  <p className="text-2xl font-bold text-purple-700">$30.6K</p>
                  <p className="text-sm text-gray-500">5% of revenue</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Package className="h-5 w-5 text-orange-600" />
                    <span className="font-medium">Total Orders</span>
                  </div>
                  <p className="text-2xl font-bold text-orange-700">351</p>
                  <p className="text-sm text-gray-500">+22% from last month</p>
                </CardContent>
              </Card>
            </div>

            {/* Revenue Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Revenue Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={revenueData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip formatter={(value, name) => [`$${Number(value).toLocaleString()}`, name]} />
                      <Legend />
                      <Area type="monotone" dataKey="revenue" stackId="1" stroke="#8884d8" fill="#8884d8" name="Revenue" />
                      <Area type="monotone" dataKey="commissions" stackId="1" stroke="#82ca9d" fill="#82ca9d" name="Commissions" />
                      <Area type="monotone" dataKey="platformFees" stackId="1" stroke="#ffc658" fill="#ffc658" name="Platform Fees" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Performance Tab */}
          <TabsContent value="performance" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    Key Performance Metrics
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Order Completion Rate</span>
                    <Badge variant="default">{performanceMetrics.orderCompletionRate}%</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Avg Satisfaction Score</span>
                    <Badge variant="default">{performanceMetrics.averageSatisfactionScore}/5.0</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Avg Response Time</span>
                    <Badge variant="secondary">{performanceMetrics.averageResponseTime}h</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Builder Retention</span>
                    <Badge variant="default">{performanceMetrics.builderRetentionRate}%</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Customer Retention</span>
                    <Badge variant="default">{performanceMetrics.customerRetentionRate}%</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Dispute Rate</span>
                    <Badge variant="destructive">{performanceMetrics.disputeRate}%</Badge>
                  </div>
                </CardContent>
              </Card>

              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle>Order Completion Trends</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={revenueData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="orders" stroke="#8884d8" strokeWidth={2} name="Orders Completed" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Market Analysis Tab */}
          <TabsContent value="market" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Popular Categories */}
              <Card>
                <CardHeader>
                  <CardTitle>Popular Furniture Categories</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={marketData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="category" angle={-45} textAnchor="end" height={80} />
                        <YAxis />
                        <Tooltip formatter={(value, name) => [name === 'orders' ? value : `$${Number(value).toLocaleString()}`, name]} />
                        <Legend />
                        <Bar dataKey="orders" fill="#8884d8" name="Orders" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Regional Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle>Regional Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={regionalData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ region, orders }) => `${region}: ${orders}`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="orders"
                        >
                          {regionalData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Price Trends */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Category Performance & Pricing</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {marketData.map((category, index) => (
                      <div key={category.category} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                          <span className="font-medium">{category.category}</span>
                        </div>
                        <div className="flex gap-6 text-sm text-gray-600">
                          <span>{category.orders} orders</span>
                          <span>${category.revenue.toLocaleString()} revenue</span>
                          <span>${category.averagePrice.toLocaleString()} avg price</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Fraud Detection Tab */}
          <TabsContent value="fraud" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-red-500" />
                  Recent Fraud Alerts
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {fraudAlerts.map((alert) => (
                    <div key={alert.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-center gap-4">
                        <Badge 
                          variant={alert.severity === "high" ? "destructive" : alert.severity === "medium" ? "secondary" : "outline"}
                        >
                          {alert.severity}
                        </Badge>
                        <div>
                          <p className="font-medium">{alert.type}</p>
                          <p className="text-sm text-gray-600">{alert.description}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-500">{new Date(alert.timestamp).toLocaleDateString()}</p>
                        <div className="flex gap-2 mt-1">
                          <Button size="sm" variant="outline">
                            <Eye className="h-3 w-3" />
                          </Button>
                          <Button size="sm" variant="outline">
                            <Bell className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Key Insights Tab */}
          <TabsContent value="insights" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Growth Insights</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 bg-green-50 rounded-lg">
                    <h4 className="font-semibold text-green-800 mb-2">Revenue Growth</h4>
                    <p className="text-sm text-green-700">Platform revenue has grown 57% compared to last quarter, driven by increased order volume and higher average order values.</p>
                  </div>
                  
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <h4 className="font-semibold text-blue-800 mb-2">Market Expansion</h4>
                    <p className="text-sm text-blue-700">Kitchen cabinets and dining tables represent 65% of total revenue, indicating strong demand for high-value custom furniture.</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Areas for Improvement</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 bg-yellow-50 rounded-lg">
                    <h4 className="font-semibold text-yellow-800 mb-2">Response Time</h4>
                    <p className="text-sm text-yellow-700">Average builder response time is 2.3 hours. Target is under 2 hours for improved customer satisfaction.</p>
                  </div>
                  
                  <div className="p-4 bg-red-50 rounded-lg">
                    <h4 className="font-semibold text-red-800 mb-2">Regional Coverage</h4>
                    <p className="text-sm text-red-700">Limited builder availability in midwest regions. Consider targeted recruitment campaigns.</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}