import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams } from "wouter";
import { useState } from "react";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { OrderStatus } from "@/components/order-status";
import { MessageThread } from "@/components/message-thread";
import { 
  CheckCircle, 
  Clock, 
  Truck, 
  MessageCircle, 
  DollarSign, 
  Calendar,
  AlertCircle,
  Star
} from "lucide-react";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

export default function OrderTracking() {
  const params = useParams();
  const { toast } = useToast();
  const { user } = useAuth();
  const [showMessages, setShowMessages] = useState(false);
  
  const orderId = params.id as string;

  const { data: order, isLoading } = useQuery({
    queryKey: ["/api/orders", orderId],
    queryFn: async () => {
      const response = await fetch(`/api/orders/${orderId}`);
      if (!response.ok) throw new Error("Order not found");
      return response.json();
    },
  });

  const { data: orderUpdates } = useQuery({
    queryKey: ["/api/orders", orderId, "updates"],
    queryFn: async () => {
      const response = await fetch(`/api/orders/${orderId}/updates`);
      return response.json();
    },
  });

  const { data: messages } = useQuery({
    queryKey: ["/api/orders", orderId, "messages"],
    queryFn: async () => {
      const response = await fetch(`/api/orders/${orderId}/messages`);
      return response.json();
    },
  });

  const statusMutation = useMutation({
    mutationFn: async (status: string) => {
      return apiRequest('PUT', `/api/orders/${orderId}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders", orderId] });
      toast({
        title: "Order Updated",
        description: "Order status has been updated successfully.",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3 mb-8"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <div className="h-64 bg-gray-200 rounded-lg"></div>
                <div className="h-32 bg-gray-200 rounded-lg"></div>
              </div>
              <div className="h-96 bg-gray-200 rounded-lg"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-neutral mb-4">Order Not Found</h1>
            <p className="text-neutral-light">The order you're looking for doesn't exist.</p>
          </div>
        </div>
      </div>
    );
  }

  const getStatusProgress = (status: string) => {
    switch (status) {
      case 'pending': return 10;
      case 'quoted': return 25;
      case 'accepted': return 40;
      case 'in_progress': return 70;
      case 'completed': return 100;
      default: return 0;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500';
      case 'quoted': return 'bg-blue-500';
      case 'accepted': return 'bg-green-500';
      case 'in_progress': return 'bg-secondary';
      case 'completed': return 'bg-success';
      case 'cancelled': return 'bg-destructive';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Header */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-neutral mb-2">
                    Order #{order.id.slice(-8)}
                  </h1>
                  <p className="text-lg text-neutral-light">{order.title}</p>
                </div>
                <Badge 
                  variant="secondary" 
                  className={`${getStatusColor(order.status)} text-white`}
                >
                  {order.status.replace('_', ' ').toUpperCase()}
                </Badge>
              </div>
              
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-neutral">Progress</span>
                  <span className="text-sm text-neutral-light">{getStatusProgress(order.status)}%</span>
                </div>
                <Progress value={getStatusProgress(order.status)} className="h-2" />
              </div>
            </div>

            {/* Order Details */}
            <Card>
              <CardHeader>
                <CardTitle>Order Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-semibold text-neutral mb-2">Description</h3>
                  <p className="text-neutral-light">{order.description}</p>
                </div>
                
                {order.dimensions && (
                  <div>
                    <h3 className="font-semibold text-neutral mb-2">Dimensions</h3>
                    <p className="text-neutral-light">{order.dimensions}</p>
                  </div>
                )}
                
                {order.materials && order.materials.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-neutral mb-2">Materials</h3>
                    <div className="flex flex-wrap gap-2">
                      {order.materials.map((material, index) => (
                        <Badge key={index} variant="outline">{material}</Badge>
                      ))}
                    </div>
                  </div>
                )}
                
                {order.imageUrls && order.imageUrls.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-neutral mb-2">Reference Images</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {order.imageUrls.map((url, index) => (
                        <img
                          key={index}
                          src={url}
                          alt={`Reference ${index + 1}`}
                          className="w-full h-24 object-cover rounded"
                        />
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Order Status Timeline */}
            <Card>
              <CardHeader>
                <CardTitle>Order Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <OrderStatus 
                  status={order.status}
                  createdAt={order.createdAt}
                  estimatedCompletion={order.estimatedCompletion}
                  actualCompletion={order.actualCompletion}
                />
              </CardContent>
            </Card>

            {/* Recent Updates */}
            {orderUpdates && orderUpdates.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Recent Updates</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {orderUpdates.slice(0, 3).map((update: any) => (
                      <div key={update.id} className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={update.sender?.profileImageUrl} />
                          <AvatarFallback>
                            {update.sender?.firstName?.[0]}{update.sender?.lastName?.[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-semibold text-neutral">
                              {update.sender?.firstName} {update.sender?.lastName}
                            </span>
                            <span className="text-sm text-neutral-light">
                              {new Date(update.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-neutral-light mb-2">{update.message}</p>
                          {update.milestone && (
                            <Badge variant="outline" className="text-xs">
                              {update.milestone.replace('_', ' ')}
                            </Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Payment Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <DollarSign className="h-5 w-5 mr-2" />
                  Payment Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {order.budget && (
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-light">Budget</span>
                    <span className="font-semibold">${order.budget}</span>
                  </div>
                )}
                
                {order.quotedPrice && (
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-light">Quoted Price</span>
                    <span className="font-semibold">${order.quotedPrice}</span>
                  </div>
                )}
                
                {order.finalPrice && (
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-light">Final Price</span>
                    <span className="font-semibold text-success">${order.finalPrice}</span>
                  </div>
                )}
                
                <Separator />
                
                <div className="text-sm text-neutral-light">
                  {order.status === 'pending' && "Waiting for builder quote"}
                  {order.status === 'quoted' && "Quote received - review and accept"}
                  {order.status === 'accepted' && "Order accepted - work will begin soon"}
                  {order.status === 'in_progress' && "Work in progress"}
                  {order.status === 'completed' && "Order completed"}
                </div>
              </CardContent>
            </Card>

            {/* Builder Info */}
            {order.builder && (
              <Card>
                <CardHeader>
                  <CardTitle>Builder</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center space-x-4">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={order.builder.user?.profileImageUrl} />
                      <AvatarFallback>
                        {order.builder.businessName?.[0] || order.builder.user?.firstName?.[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold text-neutral">
                        {order.builder.businessName || `${order.builder.user?.firstName} ${order.builder.user?.lastName}`}
                      </p>
                      <div className="flex items-center">
                        <Star className="h-4 w-4 text-yellow-400 fill-current mr-1" />
                        <span className="text-sm text-neutral-light">
                          {parseFloat(order.builder.rating || "0").toFixed(1)}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Actions */}
            <Card>
              <CardContent className="p-6 space-y-3">
                <Button 
                  onClick={() => setShowMessages(true)}
                  className="w-full" 
                  variant="outline"
                >
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Message Builder
                </Button>
                
                {order.status === 'quoted' && order.buyerId === user?.id && (
                  <Button 
                    onClick={() => statusMutation.mutate('accepted')}
                    className="w-full bg-primary hover:bg-primary/90"
                    disabled={statusMutation.isPending}
                  >
                    Accept Quote
                  </Button>
                )}
                
                {order.status === 'completed' && !order.review && (
                  <Button className="w-full" variant="outline">
                    <Star className="h-4 w-4 mr-2" />
                    Leave Review
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Timeline */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Calendar className="h-5 w-5 mr-2" />
                  Timeline
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-neutral-light">Order placed</span>
                  <span className="text-sm font-semibold">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </span>
                </div>
                
                {order.estimatedCompletion && (
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-light">Estimated completion</span>
                    <span className="text-sm font-semibold">
                      {new Date(order.estimatedCompletion).toLocaleDateString()}
                    </span>
                  </div>
                )}
                
                {order.actualCompletion && (
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-light">Actual completion</span>
                    <span className="text-sm font-semibold text-success">
                      {new Date(order.actualCompletion).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Messages Modal */}
      {showMessages && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-neutral">Messages</h2>
                <Button variant="ghost" onClick={() => setShowMessages(false)}>
                  ×
                </Button>
              </div>
            </div>
            <div className="h-96 overflow-y-auto">
              <MessageThread 
                orderId={orderId}
                messages={messages || []}
                onMessageSent={() => {
                  queryClient.invalidateQueries({ queryKey: ["/api/orders", orderId, "messages"] });
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
