import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { UnifiedHeader } from "@/components/unified-header";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { Upload, X, Plus, DollarSign, Truck, MapPin, Package, Info } from "lucide-react";
import { useLocation } from "wouter";

const deliveryMethodSchema = z.object({
  type: z.enum(["free_delivery", "paid_delivery", "flat_fee_delivery", "pickup_only"]),
  radius: z.number().optional(),
  fee: z.number().optional(),
});

const listingSchema = z.object({
  orderId: z.number().optional(),
  title: z.string().min(10, "Title must be at least 10 characters"),
  description: z.string().min(50, "Description must be at least 50 characters"),
  sellerDescription: z.string().optional(),
  sellerPrice: z.number().min(1, "Price must be greater than 0"),
  originalBuilderCost: z.number().optional(),
  category: z.string().min(1, "Please select a category"),
  condition: z.string().min(1, "Please select a condition"),
  dimensions: z.string().optional(),
  materials: z.array(z.string()),
  zipCode: z.string().min(5, "Please enter a valid ZIP code"),
  deliveryMethods: z.array(deliveryMethodSchema).min(1, "Please select at least one delivery method"),
});

type ListingFormData = z.infer<typeof listingSchema>;

interface Order {
  id: number;
  furnitureType: string;
  description: string;
  finalCost: number;
  status: string;
  builderName: string;
}

export default function CreateMarketplaceListing() {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [uploadedImages, setUploadedImages] = useState<File[]>([]);
  const [materialInput, setMaterialInput] = useState("");
  const [materials, setMaterials] = useState<string[]>([]);
  const [deliveryMethods, setDeliveryMethods] = useState<Array<{
    type: "free_delivery" | "paid_delivery" | "flat_fee_delivery" | "pickup_only";
    radius?: number;
    fee?: number;
  }>>([]);

  const form = useForm<ListingFormData>({
    resolver: zodResolver(listingSchema),
    defaultValues: {
      materials: [],
      deliveryMethods: [],
    },
  });

  // Load user's completed orders
  const { data: orders = [] } = useQuery<Order[]>({
    queryKey: ['/api/orders/completed'],
    enabled: !!isAuthenticated,
  });

  const createListingMutation = useMutation({
    mutationFn: async (data: ListingFormData & { images: string[] }) => {
      const response = await apiRequest("POST", "/api/marketplace/listings", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Listing Created",
        description: "Your furniture piece has been listed for sale.",
      });
      setLocation("/dashboard");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (uploadedImages.length + files.length > 5) {
      toast({
        title: "Too many images",
        description: "You can upload up to 5 images per listing.",
        variant: "destructive",
      });
      return;
    }
    setUploadedImages(prev => [...prev, ...files]);
  };

  const removeImage = (index: number) => {
    setUploadedImages(prev => prev.filter((_, i) => i !== index));
  };

  const addMaterial = () => {
    if (materialInput.trim() && !materials.includes(materialInput.trim())) {
      const newMaterials = [...materials, materialInput.trim()];
      setMaterials(newMaterials);
      form.setValue("materials", newMaterials);
      setMaterialInput("");
    }
  };

  const removeMaterial = (material: string) => {
    const newMaterials = materials.filter(m => m !== material);
    setMaterials(newMaterials);
    form.setValue("materials", newMaterials);
  };

  const addDeliveryMethod = (type: "free_delivery" | "paid_delivery" | "flat_fee_delivery" | "pickup_only") => {
    const newMethod = { type };
    const newMethods = [...deliveryMethods, newMethod];
    setDeliveryMethods(newMethods);
    form.setValue("deliveryMethods", newMethods);
  };

  const removeDeliveryMethod = (index: number) => {
    const newMethods = deliveryMethods.filter((_, i) => i !== index);
    setDeliveryMethods(newMethods);
    form.setValue("deliveryMethods", newMethods);
  };

  const updateDeliveryMethod = (index: number, field: string, value: number) => {
    const newMethods = [...deliveryMethods];
    newMethods[index] = { ...newMethods[index], [field]: value };
    setDeliveryMethods(newMethods);
    form.setValue("deliveryMethods", newMethods);
  };

  const onSubmit = async (data: ListingFormData) => {
    if (uploadedImages.length === 0) {
      toast({
        title: "Images required",
        description: "Please upload at least one image of your furniture piece.",
        variant: "destructive",
      });
      return;
    }

    // Upload images first (mock implementation - replace with actual upload)
    const imageUrls = uploadedImages.map((file, index) => 
      `https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=300&fit=crop&id=${Date.now()}-${index}`
    );

    createListingMutation.mutate({
      ...data,
      images: imageUrls,
    });
  };

  const handleOrderSelect = (orderId: string) => {
    const selectedOrder = orders.find(o => o.id.toString() === orderId);
    if (selectedOrder) {
      form.setValue("orderId", selectedOrder.id);
      form.setValue("title", `${selectedOrder.furnitureType} by ${selectedOrder.builderName}`);
      form.setValue("description", selectedOrder.description);
      form.setValue("originalBuilderCost", selectedOrder.finalCost);
      form.setValue("category", selectedOrder.furnitureType);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-semibold mb-4">Authentication Required</h2>
            <p className="text-gray-600 mb-4">Please log in to create a marketplace listing.</p>
            <Button onClick={() => setLocation("/auth")}>Log In</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <UnifiedHeader />
      
      <div className="pt-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-display text-neutral mb-2">List Your Furniture for Sale</h1>
            <p className="text-neutral-light">Create a listing to sell your handcrafted furniture piece</p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              {/* Order Selection */}
              {orders.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Package className="h-5 w-5" />
                      Select from Your Orders (Optional)
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Select onValueChange={handleOrderSelect}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose from your completed orders" />
                      </SelectTrigger>
                      <SelectContent>
                        {orders.filter(order => order.status === 'completed').map(order => (
                          <SelectItem key={order.id} value={order.id.toString()}>
                            {order.furnitureType} by {order.builderName} - ${order.finalCost}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </CardContent>
                </Card>
              )}

              {/* Basic Information */}
              <Card>
                <CardHeader>
                  <CardTitle>Basic Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Title</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Handcrafted Oak Dining Table" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Describe your furniture piece in detail..."
                            rows={4}
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="sellerDescription"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Additional Seller Notes (Optional)</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Add any additional information about condition, care instructions, or why you're selling..."
                            rows={3}
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select category" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="dining">Dining</SelectItem>
                              <SelectItem value="living_room">Living Room</SelectItem>
                              <SelectItem value="bedroom">Bedroom</SelectItem>
                              <SelectItem value="storage">Storage</SelectItem>
                              <SelectItem value="office">Office</SelectItem>
                              <SelectItem value="outdoor">Outdoor</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="condition"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Condition</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select condition" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="new">New</SelectItem>
                              <SelectItem value="like_new">Like New</SelectItem>
                              <SelectItem value="excellent">Excellent</SelectItem>
                              <SelectItem value="good">Good</SelectItem>
                              <SelectItem value="fair">Fair</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="dimensions"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Dimensions (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder='e.g., 72" x 36" x 30"' {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Materials */}
              <Card>
                <CardHeader>
                  <CardTitle>Materials</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2 mb-4">
                    <Input
                      placeholder="Add material (e.g., Oak, Steel)"
                      value={materialInput}
                      onChange={(e) => setMaterialInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addMaterial())}
                    />
                    <Button type="button" onClick={addMaterial} variant="outline">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {materials.map((material) => (
                      <Badge key={material} variant="secondary" className="cursor-pointer" onClick={() => removeMaterial(material)}>
                        {material} <X className="h-3 w-3 ml-1" />
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Pricing */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5" />
                    Pricing
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="sellerPrice"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Your Selling Price</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              placeholder="0"
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="originalBuilderCost"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Original Builder Cost (Optional)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              placeholder="0"
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Location */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    Location
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <FormField
                    control={form.control}
                    name="zipCode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>ZIP Code</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., 10001" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Delivery Methods */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Truck className="h-5 w-5" />
                    Delivery Options
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => addDeliveryMethod("pickup_only")}
                      disabled={deliveryMethods.some(m => m.type === "pickup_only")}
                    >
                      Pickup Only
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => addDeliveryMethod("free_delivery")}
                      disabled={deliveryMethods.some(m => m.type === "free_delivery")}
                    >
                      Free Delivery
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => addDeliveryMethod("paid_delivery")}
                      disabled={deliveryMethods.some(m => m.type === "paid_delivery")}
                    >
                      Paid Delivery
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => addDeliveryMethod("flat_fee_delivery")}
                      disabled={deliveryMethods.some(m => m.type === "flat_fee_delivery")}
                    >
                      Flat Fee Delivery
                    </Button>
                  </div>

                  {deliveryMethods.map((method, index) => (
                    <div key={index} className="p-4 border rounded-lg space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">
                          {method.type === "pickup_only" && "Pickup Only"}
                          {method.type === "free_delivery" && "Free Delivery"}
                          {method.type === "paid_delivery" && "Paid Delivery"}
                          {method.type === "flat_fee_delivery" && "Flat Fee Delivery"}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeDeliveryMethod(index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                      
                      {(method.type === "free_delivery" || method.type === "paid_delivery") && (
                        <div>
                          <label className="text-sm font-medium">Radius (miles)</label>
                          <Input
                            type="number"
                            placeholder="25"
                            onChange={(e) => updateDeliveryMethod(index, "radius", parseFloat(e.target.value) || 0)}
                          />
                        </div>
                      )}
                      
                      {(method.type === "paid_delivery" || method.type === "flat_fee_delivery") && (
                        <div>
                          <label className="text-sm font-medium">
                            {method.type === "paid_delivery" ? "Fee per mile" : "Flat fee"}
                          </label>
                          <Input
                            type="number"
                            placeholder="0"
                            onChange={(e) => updateDeliveryMethod(index, "fee", parseFloat(e.target.value) || 0)}
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Images */}
              <Card>
                <CardHeader>
                  <CardTitle>Images</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full h-24 border-dashed"
                    >
                      <Upload className="h-6 w-6 mr-2" />
                      Upload Images (Up to 5)
                    </Button>
                    
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    
                    {uploadedImages.length > 0 && (
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {uploadedImages.map((file, index) => (
                          <div key={index} className="relative">
                            <img
                              src={URL.createObjectURL(file)}
                              alt={`Upload ${index + 1}`}
                              className="w-full h-32 object-cover rounded border"
                            />
                            <Button
                              type="button"
                              variant="destructive"
                              size="sm"
                              className="absolute top-2 right-2"
                              onClick={() => removeImage(index)}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <div className="flex gap-4 justify-end">
                <Button type="button" variant="outline" onClick={() => setLocation("/dashboard")}>
                  Cancel
                </Button>
                <Button type="submit" disabled={createListingMutation.isPending}>
                  {createListingMutation.isPending ? "Creating Listing..." : "Create Listing"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}