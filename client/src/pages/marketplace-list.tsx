import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { UnifiedHeader } from "@/components/unified-header";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertMarketplaceListingSchema, Order } from "@shared/schema";
import { ArrowLeft, Upload, DollarSign } from "lucide-react";
import { Link, useLocation } from "wouter";
import { z } from "zod";

const listingFormSchema = insertMarketplaceListingSchema.extend({
  deliveryPickup: z.boolean().optional(),
  deliveryShipping: z.boolean().optional(),
});

type ListingFormData = z.infer<typeof listingFormSchema>;

export default function MarketplaceList() {
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Extract order ID from URL query params if present
  const urlParams = new URLSearchParams(window.location.search);
  const orderId = urlParams.get('orderId');
  
  const [order, setOrder] = useState<Order | null>(null);

  const form = useForm<ListingFormData>({
    resolver: zodResolver(listingFormSchema),
    defaultValues: {
      title: "",
      description: "",
      askingPrice: "",
      originalPrice: "",
      category: "",
      condition: "excellent",
      zipCode: "",
      deliveryOptions: [],
      deliveryPickup: true,
      deliveryShipping: false,
    },
  });

  // If an order ID is provided, pre-populate the form
  useEffect(() => {
    if (orderId) {
      const fetchOrder = async () => {
        try {
          const response = await apiRequest("GET", `/api/orders/${orderId}`);
          const orderData = response;
          setOrder(orderData);
          
          // Pre-populate form with order data
          form.reset({
            title: orderData.title || "",
            description: orderData.description || "",
            originalPrice: orderData.finalPrice || "",
            askingPrice: Math.round(parseFloat(orderData.finalPrice || '0') * 0.7).toString(),
            category: orderData.category || "",
            condition: "excellent",
            zipCode: orderData.zipCode || "",
            deliveryPickup: true,
            deliveryShipping: false,
          });
        } catch (error) {
          console.error("Failed to fetch order:", error);
        }
      };
      
      fetchOrder();
    }
  }, [orderId, form]);

  const createListingMutation = useMutation({
    mutationFn: async (data: ListingFormData) => {
      const deliveryOptions = [];
      if (data.deliveryPickup) deliveryOptions.push('pickup');
      if (data.deliveryShipping) deliveryOptions.push('delivery');
      
      const listingData = {
        ...data,
        deliveryOptions,
        originalOrderId: orderId ? parseInt(orderId) : null,
      };
      
      delete listingData.deliveryPickup;
      delete listingData.deliveryShipping;
      
      return apiRequest("POST", "/api/marketplace/listings", listingData);
    },
    onSuccess: () => {
      toast({
        title: "Listing Created",
        description: "Your furniture piece has been listed for sale.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/marketplace/listings/user"] });
      setLocation("/");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create listing. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ListingFormData) => {
    createListingMutation.mutate(data);
  };

  const categories = [
    "Tables",
    "Chairs", 
    "Cabinets",
    "Shelving",
    "Beds",
    "Desks",
    "Storage",
    "Other"
  ];

  const conditions = [
    { value: "excellent", label: "Excellent - Like new" },
    { value: "good", label: "Good - Minor wear" },
    { value: "fair", label: "Fair - Visible wear" },
    { value: "poor", label: "Poor - Needs repair" }
  ];

  return (
    <div className="min-h-screen bg-background">
      <UnifiedHeader />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link href="/dashboard">
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
          
          <h1 className="text-4xl font-display text-neutral mb-4">
            List Your Furniture for Sale
          </h1>
          <p className="text-xl text-neutral-light">
            {order ? `Create a listing for: ${order.title}` : 'Create a new marketplace listing'}
          </p>
        </div>

        {/* Form */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="font-display text-2xl text-neutral flex items-center">
              <DollarSign className="h-6 w-6 mr-3 text-primary" />
              Listing Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Title */}
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Title *</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Beautiful Oak Dining Table" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Category */}
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <FormControl>
                          <select
                            {...field}
                            className="w-full h-10 px-3 rounded-md border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent"
                          >
                            <option value="">Select a category</option>
                            {categories.map(cat => (
                              <option key={cat} value={cat}>{cat}</option>
                            ))}
                          </select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Description */}
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Describe the piece, its dimensions, materials, condition, and any special features..."
                          className="min-h-[120px]"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Provide detailed information to help buyers understand what makes this piece special
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Asking Price */}
                  <FormField
                    control={form.control}
                    name="askingPrice"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Asking Price *</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <DollarSign className="h-4 w-4 absolute left-3 top-3 text-gray-400" />
                            <Input className="pl-10" placeholder="2500" {...field} />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Original Price */}
                  <FormField
                    control={form.control}
                    name="originalPrice"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Original Price</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <DollarSign className="h-4 w-4 absolute left-3 top-3 text-gray-400" />
                            <Input className="pl-10" placeholder="3500" {...field} />
                          </div>
                        </FormControl>
                        <FormDescription>What you originally paid</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Condition */}
                  <FormField
                    control={form.control}
                    name="condition"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Condition</FormLabel>
                        <FormControl>
                          <select
                            {...field}
                            className="w-full h-10 px-3 rounded-md border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent"
                          >
                            {conditions.map(condition => (
                              <option key={condition.value} value={condition.value}>
                                {condition.label}
                              </option>
                            ))}
                          </select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Location */}
                <FormField
                  control={form.control}
                  name="zipCode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Zip Code *</FormLabel>
                      <FormControl>
                        <Input placeholder="10001" {...field} />
                      </FormControl>
                      <FormDescription>Where the furniture is located</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Delivery Options */}
                <div className="space-y-4">
                  <FormLabel>Delivery Options *</FormLabel>
                  <div className="space-y-3">
                    <FormField
                      control={form.control}
                      name="deliveryPickup"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel className="font-normal">
                              Buyer can pick up
                            </FormLabel>
                            <FormDescription>
                              Allow buyers to pick up the item from your location
                            </FormDescription>
                          </div>
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="deliveryShipping"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel className="font-normal">
                              Can deliver or ship
                            </FormLabel>
                            <FormDescription>
                              You can deliver the item or arrange shipping
                            </FormDescription>
                          </div>
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {/* Submit Button */}
                <div className="flex justify-end space-x-4 pt-6">
                  <Link href="/dashboard">
                    <Button variant="outline">Cancel</Button>
                  </Link>
                  <Button type="submit" disabled={createListingMutation.isPending}>
                    {createListingMutation.isPending ? (
                      <>
                        <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                        Creating Listing...
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4 mr-2" />
                        Create Listing
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}