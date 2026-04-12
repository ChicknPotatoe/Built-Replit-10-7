import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { X, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Header } from "@/components/header";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Calendar,
  Clock,
  DollarSign,
  Hammer,
  MessageSquare,
  Package,
  Star,
  TrendingUp,
  Users,
  AlertCircle,
  CheckCircle2,
  Timer,
  FileText,
  Trophy
} from "lucide-react";

interface QueueItem {
  id: string;
  position: number;
  title: string;
  description: string;
  estimatedHours: number;
  estimatedStartDate: string;
  estimatedCompletionDate: string;
  progressPercentage: number;
  materialsOrderedDate?: string;
  materialsReceivedDate?: string;
  buyer: {
    firstName: string;
    lastName: string;
    profileImageUrl?: string;
  };
}

interface Order {
  id: string;
  title: string;
  description: string;
  status: string;
  budget: number;
  createdAt: string;
  buyer: {
    firstName: string;
    lastName: string;
  };
}

export default function BuilderDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [quoteAmount, setQuoteAmount] = useState("");
  const [quoteNotes, setQuoteNotes] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  // Get builder profile
  const { data: builder } = useQuery({
    queryKey: ["/api/builder-profile"],
  });

  // Get builder queue
  const { data: queue, isLoading: queueLoading } = useQuery({
    queryKey: ["/api/builder-queue"],
  });

  // Get pending orders (available for bidding)
  const { data: pendingOrders, isLoading: ordersLoading } = useQuery({
    queryKey: ["/api/pending-orders"],
  });

  // Get builder's accepted orders
  const { data: builderOrders } = useQuery({
    queryKey: ["/api/builder-orders"],
  });

  // Submit quote mutation
  const submitQuoteMutation = useMutation({
    mutationFn: async ({ orderId, amount, notes }: { orderId: string; amount: number; notes: string }) => {
      return apiRequest("POST", "/api/submit-quote", { orderId, amount, notes });
    },
    onSuccess: () => {
      toast({
        title: "Quote Submitted",
        description: "Your quote has been sent to the customer.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/pending-orders"] });
      setSelectedOrderId(null);
      setQuoteAmount("");
      setQuoteNotes("");
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to submit quote. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Update progress mutation
  const updateProgressMutation = useMutation({
    mutationFn: async ({ orderId, progress, milestone }: { orderId: string; progress: number; milestone?: string }) => {
      return apiRequest("POST", "/api/update-order-progress", { orderId, progress, milestone });
    },
    onSuccess: () => {
      toast({
        title: "Progress Updated",
        description: "Order progress has been updated.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/builder-queue"] });
      queryClient.invalidateQueries({ queryKey: ["/api/builder-orders"] });
    },
  });

  const handleSubmitQuote = () => {
    if (!selectedOrderId || !quoteAmount) {
      toast({
        title: "Missing Information",
        description: "Please enter a quote amount.",
        variant: "destructive",
      });
      return;
    }

    submitQuoteMutation.mutate({
      orderId: selectedOrderId,
      amount: parseFloat(quoteAmount),
      notes: quoteNotes,
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'quoted': return 'bg-blue-100 text-blue-800';
      case 'accepted': return 'bg-green-100 text-green-800';
      case 'in_progress': return 'bg-purple-100 text-purple-800';
      case 'completed': return 'bg-emerald-100 text-emerald-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getProgressIcon = (progress: number) => {
    if (progress === 0) return <Timer className="h-4 w-4" />;
    if (progress === 25) return <FileText className="h-4 w-4" />;
    if (progress === 50) return <Hammer className="h-4 w-4" />;
    if (progress === 75) return <Package className="h-4 w-4" />;
    if (progress === 100) return <CheckCircle2 className="h-4 w-4" />;
    return <Clock className="h-4 w-4" />;
  };

  const stats = {
    totalOrders: builderOrders?.length || 0,
    activeOrders: builderOrders?.filter((o: Order) => ['accepted', 'in_progress'].includes(o.status)).length || 0,
    queueLength: queue?.length || 0,
    avgRating: builder?.rating || 0,
    totalReviews: builder?.reviewCount || 0,
  };

  const [builderOnboardingDismissed, setBuilderOnboardingDismissed] = useState(
    () => localStorage.getItem("builder-onboarding-dismissed") === "true"
  );

  const isNewBuilder = !builder || !builderOrders?.length;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Builder Onboarding Checklist */}
        {isNewBuilder && !builderOnboardingDismissed && (
          <Card className="border border-primary/20 bg-gradient-to-r from-primary/5 to-transparent relative mb-6">
            <button
              onClick={() => {
                setBuilderOnboardingDismissed(true);
                localStorage.setItem("builder-onboarding-dismissed", "true");
              }}
              className="absolute top-3 right-3 p-1 rounded-full text-neutral-light hover:text-neutral hover:bg-gray-100 transition-colors"
              aria-label="Dismiss"
            >
              <X className="h-4 w-4" />
            </button>
            <CardContent className="p-5">
              <p className="text-sm font-medium text-primary mb-3">Get started as a builder</p>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Claim Profile", description: "Verify your identity as a local builder", href: "/claim-builder", done: !!builder },
                  { label: "Add Portfolio", description: "Upload photos of past work to attract buyers", href: "/portfolio", done: false },
                  { label: "Set Your Rates", description: "Define your hourly rate and project minimums", href: "/builder/profitability", done: false },
                ].map((step, i) => (
                  <div key={i} className="flex flex-col items-center text-center gap-1.5">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step.done ? 'bg-green-100' : 'bg-primary/10'}`}>
                      <span className={`text-sm font-bold ${step.done ? 'text-green-600' : 'text-primary'}`}>{step.done ? '✓' : i + 1}</span>
                    </div>
                    <span className="text-xs font-semibold text-neutral">{step.label}</span>
                    <span className="text-[10px] text-neutral-light hidden sm:block">{step.description}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex gap-2">
                <a href={builder ? "/portfolio" : "/claim-builder"}>
                  <Button size="sm" className="bg-primary hover:bg-primary/90 text-white text-xs">
                    Complete Setup <ArrowRight className="h-3 w-3 ml-1" />
                  </Button>
                </a>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Welcome Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-neutral mb-2">
                Builder Dashboard
              </h1>
              <p className="text-lg text-neutral-light">
                Manage your orders, queue, and customer requests
              </p>
            </div>
            <div className="flex gap-3">
              <a href="/builder-points">
                <Button variant="outline" className="flex items-center gap-2">
                  <Trophy className="w-4 h-4" />
                  Points & Rewards
                </Button>
              </a>
              <a href="/builder-equity">
                <Button variant="outline" className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  Equity Dashboard
                </Button>
              </a>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Users className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-neutral-light">Total Orders</p>
                  <p className="text-2xl font-bold text-neutral">{stats.totalOrders}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Hammer className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-neutral-light">Active Orders</p>
                  <p className="text-2xl font-bold text-neutral">{stats.activeOrders}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Clock className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-neutral-light">Queue Length</p>
                  <p className="text-2xl font-bold text-neutral">{stats.queueLength}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <Star className="h-5 w-5 text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm text-neutral-light">Rating</p>
                  <p className="text-2xl font-bold text-neutral">{stats.avgRating}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <MessageSquare className="h-5 w-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm text-neutral-light">Reviews</p>
                  <p className="text-2xl font-bold text-neutral">{stats.totalReviews}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="queue" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="queue">My Queue</TabsTrigger>
            <TabsTrigger value="requests">New Requests</TabsTrigger>
            <TabsTrigger value="orders">My Orders</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* Queue Management */}
          <TabsContent value="queue" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Project Queue
                </CardTitle>
              </CardHeader>
              <CardContent>
                {queueLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="animate-pulse">
                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    ))}
                  </div>
                ) : queue?.length > 0 ? (
                  <div className="space-y-4">
                    {queue.map((item: QueueItem) => (
                      <Card key={item.id} className="border border-gray-200">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <Badge variant="outline" className="text-xs">
                                #{item.position}
                              </Badge>
                              <h4 className="font-medium">{item.title}</h4>
                            </div>
                            <div className="flex items-center gap-2">
                              {getProgressIcon(item.progressPercentage)}
                              <span className="text-sm text-gray-600">{item.progressPercentage}%</span>
                            </div>
                          </div>
                          
                          <p className="text-sm text-gray-600 mb-3">{item.description}</p>
                          
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                            <div>
                              <Label className="text-xs text-gray-500">Estimated Hours</Label>
                              <p className="text-sm font-medium">{item.estimatedHours}h</p>
                            </div>
                            <div>
                              <Label className="text-xs text-gray-500">Start Date</Label>
                              <p className="text-sm font-medium">
                                {new Date(item.estimatedStartDate).toLocaleDateString()}
                              </p>
                            </div>
                            <div>
                              <Label className="text-xs text-gray-500">Completion Date</Label>
                              <p className="text-sm font-medium">
                                {new Date(item.estimatedCompletionDate).toLocaleDateString()}
                              </p>
                            </div>
                          </div>

                          <div className="mb-4">
                            <div className="flex items-center justify-between mb-2">
                              <Label className="text-xs text-gray-500">Progress</Label>
                              <span className="text-xs text-gray-500">{item.progressPercentage}%</span>
                            </div>
                            <Progress value={item.progressPercentage} className="h-2" />
                          </div>

                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Avatar className="h-6 w-6">
                                <AvatarImage src={item.buyer.profileImageUrl} />
                                <AvatarFallback>
                                  {item.buyer.firstName[0]}{item.buyer.lastName[0]}
                                </AvatarFallback>
                              </Avatar>
                              <span className="text-sm text-gray-600">
                                {item.buyer.firstName} {item.buyer.lastName}
                              </span>
                            </div>
                            
                            <div className="flex gap-2">
                              {item.progressPercentage < 100 && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => updateProgressMutation.mutate({
                                    orderId: item.id,
                                    progress: Math.min(item.progressPercentage + 25, 100),
                                    milestone: item.progressPercentage === 0 ? 'materials_ordered' :
                                              item.progressPercentage === 25 ? 'construction_started' :
                                              item.progressPercentage === 50 ? 'ready_for_finishing' :
                                              'ready_for_delivery'
                                  })}
                                >
                                  Update Progress
                                </Button>
                              )}
                              <Button size="sm" variant="ghost">
                                <MessageSquare className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Clock className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No items in queue</h3>
                    <p className="text-gray-600">New orders will appear here once accepted</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* New Requests */}
          <TabsContent value="requests" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Available Requests
                </CardTitle>
              </CardHeader>
              <CardContent>
                {ordersLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="animate-pulse">
                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    ))}
                  </div>
                ) : pendingOrders?.length > 0 ? (
                  <div className="space-y-4">
                    {pendingOrders.map((order: Order) => (
                      <Card key={order.id} className="border border-gray-200">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="font-medium">{order.title}</h4>
                            <Badge className={getStatusColor(order.status)}>
                              {order.status}
                            </Badge>
                          </div>
                          
                          <p className="text-sm text-gray-600 mb-3">{order.description}</p>
                          
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-4">
                              <div>
                                <Label className="text-xs text-gray-500">Budget</Label>
                                <p className="text-sm font-medium">${order.budget}</p>
                              </div>
                              <div>
                                <Label className="text-xs text-gray-500">Customer</Label>
                                <p className="text-sm font-medium">
                                  {order.buyer.firstName} {order.buyer.lastName}
                                </p>
                              </div>
                              <div>
                                <Label className="text-xs text-gray-500">Requested</Label>
                                <p className="text-sm font-medium">
                                  {new Date(order.createdAt).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                          </div>

                          {selectedOrderId === order.id ? (
                            <div className="border-t pt-4 space-y-4">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <Label htmlFor="quote-amount">Quote Amount ($)</Label>
                                  <Input
                                    id="quote-amount"
                                    type="number"
                                    placeholder="0.00"
                                    value={quoteAmount}
                                    onChange={(e) => setQuoteAmount(e.target.value)}
                                  />
                                </div>
                                <div>
                                  <Label htmlFor="delivery-time">Estimated Delivery (days)</Label>
                                  <Input
                                    id="delivery-time"
                                    type="number"
                                    placeholder="14"
                                  />
                                </div>
                              </div>
                              <div>
                                <Label htmlFor="quote-notes">Notes (optional)</Label>
                                <Textarea
                                  id="quote-notes"
                                  placeholder="Additional details about materials, timeline, or design modifications..."
                                  value={quoteNotes}
                                  onChange={(e) => setQuoteNotes(e.target.value)}
                                />
                              </div>
                              <div className="flex gap-2">
                                <Button onClick={handleSubmitQuote} disabled={submitQuoteMutation.isPending}>
                                  {submitQuoteMutation.isPending ? "Submitting..." : "Submit Quote"}
                                </Button>
                                <Button variant="outline" onClick={() => setSelectedOrderId(null)}>
                                  Cancel
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex gap-2">
                              <Button 
                                size="sm" 
                                onClick={() => setSelectedOrderId(order.id)}
                              >
                                <DollarSign className="h-4 w-4 mr-1" />
                                Submit Quote
                              </Button>
                              <Button size="sm" variant="outline">
                                <MessageSquare className="h-4 w-4 mr-1" />
                                Ask Question
                              </Button>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <TrendingUp className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No new requests</h3>
                    <p className="text-gray-600">New customer requests will appear here</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* My Orders */}
          <TabsContent value="orders" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  All Orders
                </CardTitle>
              </CardHeader>
              <CardContent>
                {builderOrders?.length > 0 ? (
                  <div className="space-y-4">
                    {builderOrders.map((order: Order) => (
                      <Card key={order.id} className="border border-gray-200">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="font-medium">{order.title}</h4>
                            <Badge className={getStatusColor(order.status)}>
                              {order.status}
                            </Badge>
                          </div>
                          
                          <p className="text-sm text-gray-600 mb-3">{order.description}</p>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div>
                                <Label className="text-xs text-gray-500">Budget</Label>
                                <p className="text-sm font-medium">${order.budget}</p>
                              </div>
                              <div>
                                <Label className="text-xs text-gray-500">Customer</Label>
                                <p className="text-sm font-medium">
                                  {order.buyer.firstName} {order.buyer.lastName}
                                </p>
                              </div>
                            </div>
                            
                            <Button size="sm" variant="outline">
                              <MessageSquare className="h-4 w-4 mr-1" />
                              Message
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Package className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No orders yet</h3>
                    <p className="text-gray-600">Your accepted orders will appear here</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Star className="h-5 w-5" />
                    Performance Metrics
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Average Rating</span>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-yellow-500 fill-current" />
                      <span className="font-medium">{stats.avgRating}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Total Reviews</span>
                    <span className="font-medium">{stats.totalReviews}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Completion Rate</span>
                    <span className="font-medium">95%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Response Time</span>
                    <span className="font-medium">&lt; 2 hours</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    This Month
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Orders Completed</span>
                    <span className="font-medium">8</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Revenue</span>
                    <span className="font-medium">$12,400</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Active Projects</span>
                    <span className="font-medium">{stats.activeOrders}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Customer Messages</span>
                    <span className="font-medium">24</span>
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