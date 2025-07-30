import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { useAuth } from '@/hooks/useAuth';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { BuilderAvailabilityModal } from "@/components/builder-availability-modal";
import { 
  Wand2, 
  FileText, 
  Camera, 
  Upload, 
  X, 
  Plus,
  Lightbulb,
  DollarSign,
  Calendar,
  Package,
  ArrowLeft
} from 'lucide-react';

// Form validation schema
const orderFormSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  category: z.string().min(1, 'Category is required'),
  budget: z.string().optional(),
  materials: z.array(z.string()).optional(),
  dimensions: z.string().optional(),
});

type OrderFormData = z.infer<typeof orderFormSchema>;

export default function CreateOrder() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();
  
  const [activeTab, setActiveTab] = useState('ai');
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<{
    title: string;
    description: string;
    category: string;
    materials: string[];
    dimensions: string;
  } | null>(null);
  
  // Builder availability modal state
  const [showAvailabilityModal, setShowAvailabilityModal] = useState(false);
  const [currentZipCode, setCurrentZipCode] = useState('');
  const [orderData, setOrderData] = useState<any>(null);

  const form = useForm<OrderFormData>({
    resolver: zodResolver(orderFormSchema),
    defaultValues: {
      title: '',
      description: '',
      category: '',
      budget: '',
      materials: [],
      dimensions: '',
    },
  });

  // Extract URL parameters to pre-populate form
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const method = urlParams.get('method');
    const zipCode = urlParams.get('zipCode');
    const furnitureType = urlParams.get('type');
    const transcription = urlParams.get('transcription');
    
    // Pre-populate based on the method used on landing page
    if (method === 'form' && furnitureType) {
      form.setValue('category', furnitureType);
      form.setValue('title', `Custom ${furnitureType}`);
      setActiveTab('form');
    } else if (method === 'voice' && transcription) {
      setAiPrompt(transcription);
      setActiveTab('ai');
      // Auto-generate content from voice transcription
      setTimeout(() => generateOrderFromAI(), 100);
    } else if (method === 'upload') {
      setActiveTab('photos');
      toast({
        title: "Upload Your Images",
        description: "Please upload the images you selected on the previous page.",
      });
    }
    
    // Show welcome message with context
    if (method && zipCode) {
      toast({
        title: "Order Creation Started",
        description: `Continuing your order for ${zipCode}. Fill in the details below.`,
      });
    }
  }, [form, toast]);

  // Check builder availability before creating order
  const checkAvailabilityMutation = useMutation({
    mutationFn: async (data: { zipCode: string; radius?: number }) => {
      const response = await apiRequest("POST", "/api/check-builder-availability", data);
      return response.json();
    }
  });

  const createOrderMutation = useMutation({
    mutationFn: async (data: FormData) => {
      // First check builder availability
      const zipCode = data.get('zipCode') as string;
      if (zipCode) {
        const availability = await checkAvailabilityMutation.mutateAsync({ zipCode });
        
        if (!availability.hasBuilders) {
          // Store order data for potential notification creation
          setOrderData({
            title: data.get('title'),
            description: data.get('description'),
            category: data.get('category'),
            budget: data.get('budget') ? parseFloat(data.get('budget') as string) : undefined
          });
          setCurrentZipCode(zipCode);
          setShowAvailabilityModal(true);
          throw new Error('NO_BUILDERS_AVAILABLE');
        }
      }
      
      const response = await fetch('/api/orders', {
        method: 'POST',
        body: data,
      });
      if (!response.ok) {
        throw new Error('Failed to create order');
      }
      return response.json();
    },
    onSuccess: (order) => {
      toast({
        title: 'Order Created Successfully',
        description: 'Your furniture request has been submitted to builders.',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
      setLocation(`/orders/${order.id}`);
    },
    onError: (error: any) => {
      // Don't show error toast for no builders available case - modal handles this
      if (error.message === 'NO_BUILDERS_AVAILABLE') {
        return;
      }
      
      toast({
        title: 'Error Creating Order',
        description: error.message || 'Please try again.',
        variant: 'destructive',
      });
    },
  });

  // AI-powered order generation
  const generateOrderFromAI = async () => {
    if (!aiPrompt.trim()) return;
    
    setIsGenerating(true);
    try {
      // Simulate AI processing - in real implementation, this would call an AI service
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Generate content based on prompt
      const generated = {
        title: extractTitle(aiPrompt),
        description: generateDescription(aiPrompt),
        category: extractCategory(aiPrompt),
        materials: extractMaterials(aiPrompt),
        dimensions: extractDimensions(aiPrompt),
      };
      
      setGeneratedContent(generated);
      
      // Auto-fill the form
      form.setValue('title', generated.title);
      form.setValue('description', generated.description);
      form.setValue('category', generated.category);
      form.setValue('materials', generated.materials);
      form.setValue('dimensions', generated.dimensions);
      
    } catch (error) {
      toast({
        title: 'Generation Failed',
        description: 'Unable to generate order details. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  // Helper functions for AI content generation
  const extractTitle = (prompt: string): string => {
    const keywords = prompt.toLowerCase();
    if (keywords.includes('dining table')) return 'Custom Dining Table';
    if (keywords.includes('coffee table')) return 'Custom Coffee Table';
    if (keywords.includes('bookshelf')) return 'Custom Bookshelf';
    if (keywords.includes('desk')) return 'Custom Desk';
    if (keywords.includes('chair')) return 'Custom Chair';
    if (keywords.includes('cabinet')) return 'Custom Cabinet';
    return 'Custom Furniture Piece';
  };

  const generateDescription = (prompt: string): string => {
    return `Based on your request: "${prompt}"\n\nI'm looking for a custom furniture piece that meets these specific requirements. This piece should be crafted with attention to detail and quality materials. Please provide your expertise in creating something that matches this vision while considering functionality and aesthetics.`;
  };

  const extractCategory = (prompt: string): string => {
    const keywords = prompt.toLowerCase();
    if (keywords.includes('table')) return 'tables';
    if (keywords.includes('chair') || keywords.includes('seating')) return 'seating';
    if (keywords.includes('storage') || keywords.includes('shelf') || keywords.includes('cabinet')) return 'storage';
    if (keywords.includes('desk') || keywords.includes('office')) return 'office';
    if (keywords.includes('bed') || keywords.includes('bedroom')) return 'bedroom';
    return 'other';
  };

  const extractMaterials = (prompt: string): string[] => {
    const materials = [];
    const keywords = prompt.toLowerCase();
    if (keywords.includes('wood') || keywords.includes('oak') || keywords.includes('maple')) materials.push('Wood');
    if (keywords.includes('metal') || keywords.includes('steel')) materials.push('Metal');
    if (keywords.includes('glass')) materials.push('Glass');
    if (keywords.includes('leather')) materials.push('Leather');
    return materials.length > 0 ? materials : ['Wood'];
  };

  const extractDimensions = (prompt: string): string => {
    const sizeWords = prompt.match(/\d+\s*(ft|feet|in|inch|inches|cm|mm)/gi);
    if (sizeWords) {
      return `Approximate dimensions mentioned: ${sizeWords.join(', ')}`;
    }
    return '';
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setSelectedImages(prev => [...prev, ...files].slice(0, 5)); // Max 5 images
  };

  const removeImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
  };

  const onSubmit = (data: OrderFormData) => {
    const formData = new FormData();
    
    // Add form data
    formData.append('title', data.title);
    formData.append('description', data.description);
    formData.append('category', data.category);
    if (data.budget) formData.append('budget', data.budget);
    if (data.dimensions) formData.append('dimensions', data.dimensions);
    if (data.materials) formData.append('materials', JSON.stringify(data.materials));
    
    // Add images
    selectedImages.forEach((image, index) => {
      formData.append('images', image);
    });

    createOrderMutation.mutate(formData);
  };

  const categories = [
    { value: 'tables', label: 'Tables' },
    { value: 'seating', label: 'Seating' },
    { value: 'storage', label: 'Storage' },
    { value: 'bedroom', label: 'Bedroom' },
    { value: 'office', label: 'Office' },
    { value: 'outdoor', label: 'Outdoor' },
    { value: 'other', label: 'Other' },
  ];

  const materialOptions = ['Wood', 'Metal', 'Glass', 'Leather', 'Fabric', 'Stone', 'Plastic'];

  const handleBackNavigation = () => {
    if (isAuthenticated) {
      setLocation('/'); // Go to buyer portal/home
    } else {
      setLocation('/'); // Go to landing page
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-8">
        <div className="flex items-center mb-4">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleBackNavigation}
            className="mr-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            {isAuthenticated ? 'Back to Portal' : 'Back to Home'}
          </Button>
        </div>
        <h1 className="text-3xl font-bold mb-2">Complete Your Furniture Order</h1>
        <p className="text-muted-foreground">
          Finishing your request from the landing page. Add any additional details below.
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="ai" className="flex items-center gap-2">
            <Wand2 className="h-4 w-4" />
            AI Assistant
          </TabsTrigger>
          <TabsTrigger value="form" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Manual Entry
          </TabsTrigger>
          <TabsTrigger value="photo" className="flex items-center gap-2">
            <Camera className="h-4 w-4" />
            Photo Upload
          </TabsTrigger>
        </TabsList>

        <TabsContent value="ai" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5" />
                AI-Powered Order Generation
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="ai-prompt">Describe what you want built</Label>
                <Textarea
                  id="ai-prompt"
                  placeholder="Example: I need a rustic dining table that seats 8 people, made from reclaimed wood with a natural finish. It should be sturdy and have a farmhouse style with thick legs."
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  className="min-h-[120px]"
                />
              </div>
              
              <Button 
                onClick={generateOrderFromAI}
                disabled={!aiPrompt.trim() || isGenerating}
                className="w-full"
              >
                {isGenerating ? (
                  <>
                    <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Wand2 className="h-4 w-4 mr-2" />
                    Generate Order Details
                  </>
                )}
              </Button>

              {generatedContent && (
                <div className="mt-4 p-4 bg-muted rounded-lg">
                  <h4 className="font-medium mb-2">Generated Order Details:</h4>
                  <div className="space-y-2 text-sm">
                    <p><strong>Title:</strong> {generatedContent.title}</p>
                    <p><strong>Category:</strong> {generatedContent.category}</p>
                    <p><strong>Materials:</strong> {generatedContent.materials.join(', ')}</p>
                    {generatedContent.dimensions && (
                      <p><strong>Dimensions:</strong> {generatedContent.dimensions}</p>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="form">
          <Card>
            <CardHeader>
              <CardTitle>Manual Order Entry</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="title">Project Title</Label>
                    <Input
                      id="title"
                      placeholder="e.g., Custom Dining Table"
                      {...form.register('title')}
                    />
                    {form.formState.errors.title && (
                      <p className="text-sm text-red-600">{form.formState.errors.title.message}</p>
                    )}
                  </div>
                  
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Select onValueChange={(value) => form.setValue('category', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category.value} value={category.value}>
                            {category.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {form.formState.errors.category && (
                      <p className="text-sm text-red-600">{form.formState.errors.category.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <Label htmlFor="description">Detailed Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Describe your vision, style preferences, functionality requirements, and any specific details..."
                    className="min-h-[120px]"
                    {...form.register('description')}
                  />
                  {form.formState.errors.description && (
                    <p className="text-sm text-red-600">{form.formState.errors.description.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="budget">Budget Range</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="budget"
                        placeholder="e.g., 500-1000"
                        className="pl-10"
                        {...form.register('budget')}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="dimensions">Dimensions</Label>
                    <Input
                      id="dimensions"
                      placeholder="e.g., 6ft x 3ft x 30in"
                      {...form.register('dimensions')}
                    />
                  </div>
                </div>

                <div>
                  <Label>Preferred Materials</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {materialOptions.map((material) => (
                      <Badge
                        key={material}
                        variant="outline"
                        className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
                        onClick={() => {
                          const currentMaterials = form.getValues('materials') || [];
                          if (currentMaterials.includes(material)) {
                            form.setValue('materials', currentMaterials.filter(m => m !== material));
                          } else {
                            form.setValue('materials', [...currentMaterials, material]);
                          }
                        }}
                      >
                        {material}
                      </Badge>
                    ))}
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={createOrderMutation.isPending}>
                  {createOrderMutation.isPending ? 'Creating Order...' : 'Create Order'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="photo">
          <Card>
            <CardHeader>
              <CardTitle>Photo-Based Order</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="photo-upload">Upload Reference Photos</Label>
                <div className="mt-2 border-2 border-dashed border-muted-foreground/25 rounded-lg p-6">
                  <div className="text-center">
                    <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-sm text-muted-foreground mb-2">
                      Upload photos of furniture you'd like recreated or as inspiration
                    </p>
                    <Input
                      id="photo-upload"
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <Button 
                      type="button" 
                      variant="outline"
                      onClick={() => document.getElementById('photo-upload')?.click()}
                    >
                      Choose Images
                    </Button>
                  </div>
                </div>
              </div>

              {selectedImages.length > 0 && (
                <div>
                  <Label>Selected Images ({selectedImages.length}/5)</Label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-2">
                    {selectedImages.map((image, index) => (
                      <div key={index} className="relative">
                        <img
                          src={URL.createObjectURL(image)}
                          alt={`Upload ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg"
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
                </div>
              )}

              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <Label htmlFor="photo-title">Project Title</Label>
                  <Input
                    id="photo-title"
                    placeholder="e.g., Recreate this vintage chair"
                    {...form.register('title')}
                  />
                </div>
                
                <div>
                  <Label htmlFor="photo-description">Description & Requirements</Label>
                  <Textarea
                    id="photo-description"
                    placeholder="Describe what you want to recreate, any modifications, size requirements, material preferences, etc."
                    className="min-h-[100px]"
                    {...form.register('description')}
                  />
                </div>

                <div>
                  <Label htmlFor="photo-category">Category</Label>
                  <Select onValueChange={(value) => form.setValue('category', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category.value} value={category.value}>
                          {category.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={createOrderMutation.isPending || selectedImages.length === 0}
                >
                  {createOrderMutation.isPending ? 'Creating Order...' : 'Create Photo-Based Order'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      
      {/* Builder Availability Modal */}
      <BuilderAvailabilityModal
        isOpen={showAvailabilityModal}
        onClose={() => setShowAvailabilityModal(false)}
        zipCode={currentZipCode}
        furnitureType={orderData?.category}
        budget={orderData?.budget}
        description={orderData?.description}
      />
    </div>
  );
}