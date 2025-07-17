import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams } from "wouter";
import { useState } from "react";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FurnitureRequestForm } from "@/components/furniture-request-form";
import { Star, MapPin, DollarSign, Calendar, Award, MessageCircle, Heart } from "lucide-react";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function BuilderProfile() {
  const params = useParams();
  const { toast } = useToast();
  const [showRequestForm, setShowRequestForm] = useState(false);
  
  const builderId = parseInt(params.id as string);

  const { data: builder, isLoading } = useQuery({
    queryKey: ["/api/builders", builderId],
    queryFn: async () => {
      const response = await fetch(`/api/builders/${builderId}`);
      if (!response.ok) throw new Error("Builder not found");
      return response.json();
    },
  });

  const { data: portfolio } = useQuery({
    queryKey: ["/api/builders", builderId, "portfolio"],
    queryFn: async () => {
      const response = await fetch(`/api/builders/${builderId}/portfolio`);
      return response.json();
    },
  });

  const { data: reviews } = useQuery({
    queryKey: ["/api/builders", builderId, "reviews"],
    queryFn: async () => {
      const response = await fetch(`/api/builders/${builderId}/reviews`);
      return response.json();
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
              <div className="lg:col-span-2">
                <div className="h-64 bg-gray-200 rounded-lg mb-8"></div>
                <div className="h-32 bg-gray-200 rounded-lg"></div>
              </div>
              <div className="h-96 bg-gray-200 rounded-lg"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!builder) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-neutral mb-4">Builder Not Found</h1>
            <p className="text-neutral-light">The builder you're looking for doesn't exist.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Builder Header */}
            <div className="mb-8">
              <div className="flex items-start space-x-6">
                <Avatar className="h-24 w-24">
                  <AvatarImage src={builder.user?.profileImageUrl} />
                  <AvatarFallback className="text-2xl">
                    {builder.businessName?.[0] || builder.user?.firstName?.[0]}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1">
                  <h1 className="text-3xl font-bold text-neutral mb-2">
                    {builder.businessName || `${builder.user?.firstName} ${builder.user?.lastName}`}
                  </h1>
                  
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="flex items-center">
                      <Star className="h-5 w-5 text-yellow-400 fill-current mr-1" />
                      <span className="font-semibold">{parseFloat(builder.rating || "0").toFixed(1)}</span>
                      <span className="text-neutral-light ml-1">({builder.reviewCount || 0} reviews)</span>
                    </div>
                    
                    <div className="flex items-center text-neutral-light">
                      <MapPin className="h-4 w-4 mr-1" />
                      <span>{builder.location}</span>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-2 mb-4">
                    {builder.specialties?.map((specialty, index) => (
                      <Badge key={index} variant="secondary">{specialty}</Badge>
                    ))}
                  </div>
                  
                  {builder.hourlyRate && (
                    <div className="flex items-center text-lg font-semibold text-neutral">
                      <DollarSign className="h-5 w-5 mr-1" />
                      {builder.hourlyRate}/hour
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* About */}
            {builder.bio && (
              <Card className="mb-8">
                <CardHeader>
                  <CardTitle>About</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-neutral-light leading-relaxed">{builder.bio}</p>
                </CardContent>
              </Card>
            )}

            {/* Portfolio & Reviews Tabs */}
            <Tabs defaultValue="portfolio" className="mb-8">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="portfolio">Portfolio</TabsTrigger>
                <TabsTrigger value="reviews">Reviews</TabsTrigger>
              </TabsList>
              
              <TabsContent value="portfolio" className="space-y-4">
                {portfolio && portfolio.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                            <div className="flex items-center text-sm font-semibold text-neutral">
                              <DollarSign className="h-4 w-4 mr-1" />
                              {item.price}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-neutral-light">No portfolio items yet</p>
                  </div>
                )}
              </TabsContent>
              
              <TabsContent value="reviews" className="space-y-4">
                {reviews && reviews.length > 0 ? (
                  reviews.map((review: any) => (
                    <Card key={review.id}>
                      <CardContent className="p-4">
                        <div className="flex items-start space-x-4">
                          <Avatar className="h-10 w-10">
                            <AvatarFallback>
                              {review.buyer?.firstName?.[0]}{review.buyer?.lastName?.[0]}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <span className="font-semibold">{review.buyer?.firstName} {review.buyer?.lastName}</span>
                              <div className="flex items-center">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`h-4 w-4 ${i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                                  />
                                ))}
                              </div>
                              <span className="text-sm text-neutral-light">
                                {new Date(review.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            <p className="text-neutral-light">{review.comment}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <p className="text-neutral-light">No reviews yet</p>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Contact Card */}
            <Card>
              <CardContent className="p-6">
                <Button 
                  onClick={() => setShowRequestForm(true)}
                  className="w-full bg-primary hover:bg-primary/90 mb-4"
                  size="lg"
                >
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Request Quote
                </Button>
                
                <Button variant="outline" className="w-full">
                  <Heart className="h-4 w-4 mr-2" />
                  Save Builder
                </Button>
              </CardContent>
            </Card>

            {/* Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Builder Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-neutral-light">Member since</span>
                  <span className="font-semibold">
                    {new Date(builder.createdAt).getFullYear()}
                  </span>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="text-neutral-light">Completed projects</span>
                  <span className="font-semibold">{builder.reviewCount || 0}</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="text-neutral-light">Average rating</span>
                  <div className="flex items-center">
                    <Star className="h-4 w-4 text-yellow-400 fill-current mr-1" />
                    <span className="font-semibold">{parseFloat(builder.rating || "0").toFixed(1)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Request Form Modal */}
      {showRequestForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-neutral">Request Quote</h2>
                <Button variant="ghost" onClick={() => setShowRequestForm(false)}>
                  ×
                </Button>
              </div>
              <FurnitureRequestForm
                builderId={builderId}
                onSuccess={() => {
                  setShowRequestForm(false);
                  toast({
                    title: "Request Sent!",
                    description: "Your furniture request has been sent to the builder.",
                  });
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
