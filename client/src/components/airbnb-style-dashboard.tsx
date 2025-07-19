import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { 
  Star,
  TrendingUp,
  Calendar,
  MessageSquare,
  DollarSign,
  Users,
  CheckCircle,
  Clock,
  AlertTriangle,
  ArrowRight
} from "lucide-react";

interface DashboardProps {
  orders: any[];
  user: any;
}

export function AirbnbStyleDashboard({ orders, user }: DashboardProps) {
  // Calculate stats
  const stats = {
    totalOrders: orders.length,
    activeOrders: orders.filter(o => ['in_progress', 'accepted', 'quoted'].includes(o.status)).length,
    completedOrders: orders.filter(o => o.status === 'completed').length,
    totalSpent: orders.reduce((sum, order) => sum + parseFloat(order.finalPrice || order.quotedPrice || order.budget || 0), 0),
    avgOrderValue: orders.length > 0 ? orders.reduce((sum, order) => sum + parseFloat(order.budget || 0), 0) / orders.length : 0,
    pendingActions: orders.filter(o => ['quoted', 'completed'].includes(o.status)).length
  };

  const recentActivity = [
    { type: 'quote', message: 'New quote received from Custom By Marius', time: '2 hours ago', order: 'Custom Dining Table' },
    { type: 'update', message: 'Construction started on your bookshelf', time: '1 day ago', order: 'Built-in Bookshelf' },
    { type: 'message', message: 'Message from Woodbee Woodworks', time: '2 days ago', order: 'Built-in Bookshelf' },
    { type: 'completion', message: 'Kitchen island project completed', time: '1 week ago', order: 'Custom Kitchen Island' }
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'quote': return <DollarSign className="h-4 w-4 text-green-600" />;
      case 'update': return <CheckCircle className="h-4 w-4 text-blue-600" />;
      case 'message': return <MessageSquare className="h-4 w-4 text-purple-600" />;
      case 'completion': return <Star className="h-4 w-4 text-yellow-600" />;
      default: return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-primary/5 to-secondary/5 rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-neutral mb-2">
              Welcome back, {user?.firstName || 'there'}!
            </h1>
            <p className="text-neutral-light">
              You have {stats.pendingActions} items that need your attention
            </p>
          </div>
          {stats.pendingActions > 0 && (
            <Badge variant="default" className="bg-primary">
              {stats.pendingActions} Actions
            </Badge>
          )}
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-0 shadow-sm bg-gradient-to-br from-blue-50 to-blue-100/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-700 mb-1">Active Orders</p>
                <p className="text-2xl font-bold text-blue-900">{stats.activeOrders}</p>
              </div>
              <div className="h-12 w-12 bg-blue-500 rounded-full flex items-center justify-center">
                <Clock className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-gradient-to-br from-green-50 to-green-100/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-700 mb-1">Completed</p>
                <p className="text-2xl font-bold text-green-900">{stats.completedOrders}</p>
              </div>
              <div className="h-12 w-12 bg-green-500 rounded-full flex items-center justify-center">
                <CheckCircle className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-gradient-to-br from-purple-50 to-purple-100/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-700 mb-1">Total Spent</p>
                <p className="text-2xl font-bold text-purple-900">${stats.totalSpent.toLocaleString()}</p>
              </div>
              <div className="h-12 w-12 bg-purple-500 rounded-full flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-gradient-to-br from-orange-50 to-orange-100/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-orange-700 mb-1">Avg Order</p>
                <p className="text-2xl font-bold text-orange-900">${stats.avgOrderValue.toLocaleString()}</p>
              </div>
              <div className="h-12 w-12 bg-orange-500 rounded-full flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity & Quick Actions Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Recent Activity</CardTitle>
              <Button variant="ghost" size="sm">
                View All
                <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div key={index} className="flex items-start space-x-3">
                  <div className="flex-shrink-0 mt-1">
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-neutral mb-1">
                      {activity.message}
                    </p>
                    <div className="flex items-center space-x-2 text-xs text-neutral-light">
                      <span>{activity.order}</span>
                      <span>•</span>
                      <span>{activity.time}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Action Items */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Action Items</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-4">
              {orders.filter(o => ['quoted', 'completed'].includes(o.status)).slice(0, 4).map((order) => (
                <div key={order.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <div className="flex-shrink-0">
                    {order.status === 'quoted' ? (
                      <DollarSign className="h-5 w-5 text-blue-600" />
                    ) : (
                      <Star className="h-5 w-5 text-yellow-600" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-neutral">
                      {order.status === 'quoted' ? 'Review Quote' : 'Leave Review'}
                    </p>
                    <p className="text-xs text-neutral-light">{order.title}</p>
                  </div>
                  <Button size="sm" variant="outline">
                    {order.status === 'quoted' ? 'View Quote' : 'Review'}
                  </Button>
                </div>
              ))}
              {orders.filter(o => ['quoted', 'completed'].includes(o.status)).length === 0 && (
                <div className="text-center py-6">
                  <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-2" />
                  <p className="text-sm text-neutral-light">All caught up! No actions needed.</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Performance Overview */}
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">Your Furniture Journey</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-neutral-light">Order Completion Rate</span>
                <span className="font-medium">{stats.totalOrders > 0 ? Math.round((stats.completedOrders / stats.totalOrders) * 100) : 0}%</span>
              </div>
              <Progress value={stats.totalOrders > 0 ? (stats.completedOrders / stats.totalOrders) * 100 : 0} className="h-2" />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-neutral-light">Active Projects</span>
                <span className="font-medium">{stats.activeOrders} / {stats.totalOrders}</span>
              </div>
              <Progress value={stats.totalOrders > 0 ? (stats.activeOrders / stats.totalOrders) * 100 : 0} className="h-2" />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-neutral-light">Response Rate</span>
                <span className="font-medium">95%</span>
              </div>
              <Progress value={95} className="h-2" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}