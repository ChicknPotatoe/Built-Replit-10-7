import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { OrderMessaging } from "@/components/OrderMessaging";
import { MetricsRatingDisplay } from "@/components/MetricsRatingDisplay";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MessageSquare, Star, Settings, FileText } from "lucide-react";

// Sample demonstration page showing the messaging and rating components
export default function SampleMessagingDemo() {
  const { user } = useAuth();
  const [selectedOrderId] = useState("order_123"); // In real app, this would come from props or routing
  const [selectedBuilderId] = useState(5); // Sample builder ID

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <CardContent className="p-6 text-center">
            <p>Please log in to view messaging features</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container max-w-6xl py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-serif text-foreground">
                Messaging & Rating System Demo
              </h1>
              <p className="text-muted-foreground mt-2">
                Comprehensive communication and metrics-based rating system
              </p>
            </div>
            <Badge variant="outline" className="text-sm">
              Demo Version
            </Badge>
          </div>
        </div>
      </div>

      <div className="container max-w-6xl py-8">
        <Tabs defaultValue="messaging" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="messaging" className="flex items-center space-x-2">
              <MessageSquare className="h-4 w-4" />
              <span>Order Messaging</span>
            </TabsTrigger>
            <TabsTrigger value="ratings" className="flex items-center space-x-2">
              <Star className="h-4 w-4" />
              <span>Builder Ratings</span>
            </TabsTrigger>
            <TabsTrigger value="integration" className="flex items-center space-x-2">
              <Settings className="h-4 w-4" />
              <span>Integration Guide</span>
            </TabsTrigger>
          </TabsList>

          {/* Messaging Tab */}
          <TabsContent value="messaging" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <MessageSquare className="h-5 w-5" />
                  <span>Order Communication System</span>
                </CardTitle>
                <p className="text-muted-foreground">
                  Real-time messaging with photo uploads and timeline view for order coordination
                </p>
              </CardHeader>
              <CardContent>
                <OrderMessaging 
                  orderId={selectedOrderId}
                  currentUserId={String(user.id)}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Features</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <h4 className="font-medium">✓ Photo Upload Support</h4>
                    <p className="text-sm text-muted-foreground">
                      Direct integration with object storage for secure photo sharing
                    </p>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-medium">✓ Real-time Updates</h4>
                    <p className="text-sm text-muted-foreground">
                      Messages refresh automatically every 5 seconds
                    </p>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-medium">✓ Timeline View</h4>
                    <p className="text-sm text-muted-foreground">
                      Organized by date with clear sender identification
                    </p>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-medium">✓ Access Control</h4>
                    <p className="text-sm text-muted-foreground">
                      Only buyers and assigned builders can access order messages
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Ratings Tab */}
          <TabsContent value="ratings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Star className="h-5 w-5" />
                  <span>Metrics-Based Rating System</span>
                </CardTitle>
                <p className="text-muted-foreground">
                  AI-powered performance evaluation with customer recommendation tracking
                </p>
              </CardHeader>
              <CardContent>
                <MetricsRatingDisplay 
                  builderId={selectedBuilderId}
                  showDetailed={true}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Rating Methodology</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <h4 className="font-medium text-primary">Automated Metrics</h4>
                    <div className="space-y-2 text-sm">
                      <div>• <strong>On-Time Delivery:</strong> Compares actual vs estimated completion dates</div>
                      <div>• <strong>Price Accuracy:</strong> Measures final price vs quoted price variance</div>
                      <div>• <strong>Communication:</strong> Analyzes response frequency and timing</div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <h4 className="font-medium text-primary">Customer Input</h4>
                    <div className="space-y-2 text-sm">
                      <div>• <strong>Design Quality:</strong> AI analysis of project completion</div>
                      <div>• <strong>Recommendation:</strong> Simple yes/no customer feedback</div>
                      <div>• <strong>Overall Rating:</strong> Weighted average of all metrics</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Integration Tab */}
          <TabsContent value="integration" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <FileText className="h-5 w-5" />
                  <span>Integration Instructions</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h4 className="font-medium mb-3">For Buyer Portal Integration:</h4>
                  <pre className="bg-muted p-4 rounded-lg text-sm overflow-x-auto">
{`import { OrderMessaging } from "@/components/OrderMessaging";
import { MetricsRatingDisplay } from "@/components/MetricsRatingDisplay";

// In your order detail page:
<OrderMessaging 
  orderId={order.id}
  currentUserId={user.id}
/>

// In builder profile view:
<MetricsRatingDisplay 
  builderId={builder.id}
  showDetailed={true}
/>`}
                  </pre>
                </div>

                <div>
                  <h4 className="font-medium mb-3">For Builder Portal Integration:</h4>
                  <pre className="bg-muted p-4 rounded-lg text-sm overflow-x-auto">
{`// Same messaging component works for builders:
<OrderMessaging 
  orderId={order.id}
  currentUserId={user.id}
/>

// Builder's own performance metrics:
<MetricsRatingDisplay 
  builderId={builder.id}
  showDetailed={true}
/>`}
                  </pre>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Required Backend Routes:</h4>
                  <div className="text-sm space-y-1 text-muted-foreground">
                    <div>✓ GET /api/orders/:orderId/messages</div>
                    <div>✓ POST /api/orders/:orderId/messages</div>
                    <div>✓ GET /api/messages/unread-count</div>
                    <div>✓ POST /api/objects/upload</div>
                    <div>✓ PUT /api/messages/photos</div>
                    <div>✓ GET /api/builders/:builderId/ratings</div>
                    <div>✓ POST /api/orders/:orderId/calculate-rating</div>
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-medium text-blue-900 mb-2">Ready for Production</h4>
                  <p className="text-sm text-blue-800">
                    Both components are fully implemented with proper error handling, 
                    authentication checks, and object storage integration. The messaging 
                    system automatically handles photo uploads and ACL policies.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}