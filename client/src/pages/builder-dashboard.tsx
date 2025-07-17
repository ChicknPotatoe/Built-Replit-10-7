import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PortfolioUpload } from "@/components/portfolio-upload";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { 
  Plus, 
  Eye, 
  Edit2, 
  Star, 
  MapPin, 
  Calendar,
  DollarSign,
  MessageCircle,
  CheckCircle,
  Clock,
  AlertCircle,
  Settings,
  BarChart3
} from "lucide-react";
import { Link } from "wouter";

export default function BuilderDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [showPortfolioUpload, setShowPortfolioUpload] = useState(false);

  const { data: builderProfile } = useQuery({
    queryKey: ["/api/builder/profile"],
    queryFn: async () => {
      const response = await fetch("/api/builder/profile");
      if (!response.ok) return null;
      return response.json();
    },
  });

  const { data: orders } = useQuery({
    queryKey: ["/api/builder/orders"],
    queryFn: async () => {
      const response = await fetch("/api/builder/orders");
      return response.json();
    },
  });

  const { data: portfolio } = useQuery({
    queryKey: ["/api/builders", builderProfile?.id, "portfolio"],
    queryFn: async () => {
      if (!builderProfile?.id) return [];
      const response = await fetch(`/api/builders/${builderProfile.id}/portfolio`);
      return response.json();
    },
    enabled: !!builderProfile?.id,
  });

  const createBuilderMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest('POST', '/api/builders', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/builder/profile"] });
      setShowProfileForm(false);
      toast({
        title: "Profile Created",
        description: "Your builder profile has been created successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create builder profile",
        variant: "destructive",
      });
    },
  });

  const updateOrderMutation = useMutation({
    mutationFn: async ({ orderId, data }: { orderId: string; data: any }) => {
      return apiRequest('PUT', `/api/orders/${orderId}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/builder/orders"] });
      toast({
        title: "Order Updated",
        description: "Order has been updated successfully.",
      });
    },
  });

  const handleCreateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const data = {
      businessName: formData.get('businessName'),
      bio: formData.get('bio'),
      location: formData.get('location'),
      zipCode: formData.get('zipCode'),
      hourlyRate: formData.get('hourlyRate'),
      specialties: formData.get('specialties')?.toString().split(',').map(s => s.trim()),
    };
    createBuilderMutation.mutate(data);
  };

  const handleAcceptOrder = (orderId: string) => {
    updateOrderMutation.mutate({ orderId, data: { status: 'accepted' } });
  };

  const handleQuoteOrder = (orderId: string, quotedPrice: number) => {
    updateOrderMutation.mutate({ 
      orderId, 
      data: { 
        status: 'quoted', 
        quotedPrice,
        estimatedCompletion: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      }
    });
  };

  const getOrderStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500';
      case 'quoted': return 'bg-blue-500';
      case 'accepted': return 'bg-green-500';
      case 'in_progress': return 'bg-secondary';
      case 'completed': return 'bg-success';
      default: return 'bg-gray-500';
    }
  };

  // If no builder profile exists, show create profile form
  if (!builderProfile) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-neutral mb-4">Create Your Builder Profile</h1>
            <p className="text-lg text-neutral-light">
              Set up your profile to start receiving furniture requests
            </p>
          </div>
          
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle>Builder Information</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateProfile} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-neutral mb-2">
                      Business Name
                    </label>
                    <Input name="businessName" placeholder="Your business name" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-neutral mb-2">
                      Hourly Rate
                    </label>
                    <Input name="hourlyRate" type="number" placeholder="50" required />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-neutral mb-2">
                    Bio
                  </label>
                  <Textarea
                    name="bio"
                    placeholder="Tell customers about your experience and expertise..."
                    className="min-h-24"
                    required
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-neutral mb-2">
                      Location
                    </label>
                    <Input name="location" placeholder="Brooklyn, NY" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-neutral mb-2">
                      Zip Code
                    </label>
                    <Input name="zipCode" placeholder="11201" required />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-neutral mb-2">
                    Specialties (comma-separated)
                  </label>
                  <Input 
                    name="specialties" 
                    placeholder="Custom Tables, Cabinets, Shelving" 
                    required 
                  />
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full bg-primary hover:bg-primary/90"
                  disabled={createBuilderMutation.isPending}
                >
                  {createBuilderMutation.isPending ? "Creating..." : "Create Profile"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const pendingOrders = orders?.filter((order: any) => order.status === 'pending') || [];
  const activeOrders = orders?.filter((order: any) => ['accepted', 'in_progress'].includes(order.status)) || [];
  const completedOrders = orders?.filter((order: any) => order.status === 'completed') || [];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral mb-2">Builder Dashboard</h1>
          <p className="text-lg text-neutral-light">
            Manage your orders, portfolio, and profile
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-neutral-light">Pending Requests</p>
                  <p className="text-2xl font-bold text-neutral">{pendingOrders.length}</p>
                </div>
                <Clock className="h-8 w-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-neutral-light">Active Orders</p>
                  <p className="text-2xl font-bold text-neutral">{activeOrders.length}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-neutral-light">Completed</p>
                  <p className="text-2xl font-bold text-neutral">{completedOrders.length}</p>
                </div>
                <Star className="h-8 w-8 text-yellow-400" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-neutral-light">Rating</p>
                  <p className="text-2xl font-bold text-neutral">
                    {parseFloat(builderProfile.rating || "0").toFixed(1)}
                  </p>
                </div>
                <Star className="h-8 w-8 text-yellow-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="orders" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="portfolio">Portfolio</TabsTrigger>
            <TabsTrigger value="profile">Profile</TabsTrigger>
          </TabsList>
          
          <TabsContent value="orders" className="space-y-6">
            {/* Pending Requests */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Pending Requests</span>
                  <Badge variant="secondary">{pendingOrders.length} new</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {pendingOrders.length === 0 ? (
                  <div className="text-center py-8">
                    <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-neutral-light">No pending requests</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pendingOrders.map((order: any) => (
                      <div key={order.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <h3 className="font-semibold text-neutral mb-1">{order.title}</h3>
                            <p className="text-sm text-neutral-light mb-2 line-clamp-2">
                              {order.description}
                            </p>
                            <div className="flex items-center space-x-4 text-sm text-neutral-light">
                              <span className="flex items-center">
                                <Calendar className="h-4 w-4 mr-1" />
                                {new Date(order.createdAt).toLocaleDateString()}
                              </span>
                              {order.budget && (
                                <span className="flex items-center">
                                  <DollarSign className="h-4 w-4 mr-1" />
                                  Budget: ${order.budget}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Link href={`/orders/${order.id}`}>
                              <Button variant="outline" size="sm">
                                <Eye className="h-4 w-4 mr-1" />
                                View
                              </Button>
                            </Link>
                            <Button 
                              onClick={() => {
                                const price = prompt("Enter your quote price:");
                                if (price) handleQuoteOrder(order.id, parseFloat(price));
                              }}
                              className="bg-primary hover:bg-primary/90"
                              size="sm"
                            >
                              Send Quote
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
            
            {/* Active Orders */}
            <Card>
              <CardHeader>
                <CardTitle>Active Orders</CardTitle>
              </CardHeader>
              <CardContent>
                {activeOrders.length === 0 ? (
                  <div className="text-center py-8">
                    <CheckCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-neutral-light">No active orders</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {activeOrders.map((order: any) => (
                      <div key={order.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <h3 className="font-semibold text-neutral">{order.title}</h3>
                              <Badge 
                                variant="secondary" 
                                className={`${getOrderStatusColor(order.status)} text-white`}
                              >
                                {order.status.replace('_', ' ').toUpperCase()}
                              </Badge>
                            </div>
                            <p className="text-sm text-neutral-light mb-2">{order.description}</p>
                            <div className="flex items-center space-x-4 text-sm text-neutral-light">
                              <span className="flex items-center">
                                <DollarSign className="h-4 w-4 mr-1" />
                                ${order.quotedPrice || order.finalPrice}
                              </span>
                              {order.estimatedCompletion && (
                                <span className="flex items-center">
                                  <Calendar className="h-4 w-4 mr-1" />
                                  Due: {new Date(order.estimatedCompletion).toLocaleDateString()}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Link href={`/orders/${order.id}`}>
                              <Button variant="outline" size="sm">
                                <MessageCircle className="h-4 w-4 mr-1" />
                                Message
                              </Button>
                            </Link>
                            <Link href={`/orders/${order.id}`}>
                              <Button variant="outline" size="sm">
                                <Eye className="h-4 w-4 mr-1" />
                                View
                              </Button>
                            </Link>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="portfolio" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Your Portfolio</span>
                  <Button 
                    onClick={() => setShowPortfolioUpload(true)}
                    className="bg-primary hover:bg-primary/90"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Item
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {portfolio && portfolio.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {portfolio.map((item: any) => (
                      <Card key={item.id} className="overflow-hidden">
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="w-full h-48 object-cover"
                        />
                        <CardContent className="p-4">
                          <h3 className="font-semibold text-neutral mb-2">{item.title}</h3>
                          <p className="text-sm text-neutral-light mb-2">{item.description}</p>
                          {item.price && (
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-semibold text-neutral">
                                ${item.price}
                              </span>
                              <Button variant="outline" size="sm">
                                <Edit2 className="h-4 w-4" />
                              </Button>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Plus className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-neutral-light mb-4">No portfolio items yet</p>
                    <Button onClick={() => setShowPortfolioUpload(true)}>
                      Add Your First Item
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="profile" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Profile Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-neutral mb-2">
                      Business Name
                    </label>
                    <p className="text-neutral-light">{builderProfile.businessName}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-neutral mb-2">
                      Hourly Rate
                    </label>
                    <p className="text-neutral-light">${builderProfile.hourlyRate}/hour</p>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-neutral mb-2">
                    Bio
                  </label>
                  <p className="text-neutral-light">{builderProfile.bio}</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-neutral mb-2">
                      Location
                    </label>
                    <p className="text-neutral-light">{builderProfile.location}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-neutral mb-2">
                      Rating
                    </label>
                    <div className="flex items-center">
                      <Star className="h-4 w-4 text-yellow-400 fill-current mr-1" />
                      <span className="text-neutral-light">
                        {parseFloat(builderProfile.rating || "0").toFixed(1)} ({builderProfile.reviewCount || 0} reviews)
                      </span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-neutral mb-2">
                    Specialties
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {builderProfile.specialties?.map((specialty: string, index: number) => (
                      <Badge key={index} variant="secondary">{specialty}</Badge>
                    ))}
                  </div>
                </div>
                
                <Button variant="outline" className="w-full">
                  <Settings className="h-4 w-4 mr-2" />
                  Edit Profile
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Portfolio Upload Modal */}
      {showPortfolioUpload && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-neutral">Add Portfolio Item</h2>
                <Button variant="ghost" onClick={() => setShowPortfolioUpload(false)}>
                  ×
                </Button>
              </div>
              <PortfolioUpload
                builderId={builderProfile.id}
                onSuccess={() => {
                  setShowPortfolioUpload(false);
                  queryClient.invalidateQueries({ queryKey: ["/api/builders", builderProfile.id, "portfolio"] });
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
