import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { 
  Plus, 
  Edit3, 
  Trash2, 
  Upload, 
  DollarSign, 
  Tag, 
  Image as ImageIcon,
  ExternalLink
} from 'lucide-react';

const portfolioSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  category: z.string().min(1, 'Category is required'),
  materials: z.array(z.string()).optional(),
  price: z.string().optional(),
});

type PortfolioFormData = z.infer<typeof portfolioSchema>;

interface PortfolioItem {
  id: number;
  title: string;
  description: string;
  imageUrl: string;
  category: string;
  materials: string[];
  price: string;
  createdAt: string;
}

export default function PortfolioManagement() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PortfolioItem | null>(null);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');

  const { data: builder } = useQuery({
    queryKey: ['/api/builder/profile'],
    queryFn: async () => {
      const response = await fetch('/api/builder/profile');
      if (!response.ok) throw new Error('Failed to fetch builder profile');
      return response.json();
    },
  });

  const { data: portfolioItems, isLoading } = useQuery({
    queryKey: ['/api/builders', builder?.id, 'portfolio'],
    queryFn: async () => {
      if (!builder) return [];
      const response = await fetch(`/api/builders/${builder.id}/portfolio`);
      return response.json();
    },
    enabled: !!builder,
  });

  const form = useForm<PortfolioFormData>({
    resolver: zodResolver(portfolioSchema),
    defaultValues: {
      title: '',
      description: '',
      category: '',
      materials: [],
      price: '',
    },
  });

  const createPortfolioMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const response = await fetch(`/api/builders/${builder.id}/portfolio`, {
        method: 'POST',
        body: data,
      });
      if (!response.ok) throw new Error('Failed to create portfolio item');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/builders', builder?.id, 'portfolio'] });
      toast({
        title: 'Portfolio Item Added',
        description: 'Your work has been added to your portfolio.',
      });
      resetForm();
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const updatePortfolioMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: FormData }) => {
      const response = await fetch(`/api/portfolio/${id}`, {
        method: 'PUT',
        body: data,
      });
      if (!response.ok) throw new Error('Failed to update portfolio item');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/builders', builder?.id, 'portfolio'] });
      toast({
        title: 'Portfolio Updated',
        description: 'Your portfolio item has been updated.',
      });
      resetForm();
    },
  });

  const deletePortfolioMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/portfolio/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete portfolio item');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/builders', builder?.id, 'portfolio'] });
      toast({
        title: 'Portfolio Item Deleted',
        description: 'The portfolio item has been removed.',
      });
    },
  });

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const resetForm = () => {
    form.reset();
    setSelectedImage(null);
    setPreviewUrl('');
    setEditingItem(null);
    setIsAddModalOpen(false);
  };

  const handleEdit = (item: PortfolioItem) => {
    setEditingItem(item);
    form.setValue('title', item.title);
    form.setValue('description', item.description);
    form.setValue('category', item.category);
    form.setValue('materials', item.materials);
    form.setValue('price', item.price);
    setPreviewUrl(item.imageUrl);
    setIsAddModalOpen(true);
  };

  const onSubmit = (data: PortfolioFormData) => {
    if (!selectedImage && !editingItem) {
      toast({
        title: 'Image Required',
        description: 'Please select an image for your portfolio item.',
        variant: 'destructive',
      });
      return;
    }

    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('description', data.description);
    formData.append('category', data.category);
    if (data.price) formData.append('price', data.price);
    if (data.materials) formData.append('materials', JSON.stringify(data.materials));
    if (selectedImage) formData.append('image', selectedImage);

    if (editingItem) {
      updatePortfolioMutation.mutate({ id: editingItem.id, data: formData });
    } else {
      createPortfolioMutation.mutate(formData);
    }
  };

  const categories = [
    { value: 'tables', label: 'Tables' },
    { value: 'seating', label: 'Seating' },
    { value: 'storage', label: 'Storage' },
    { value: 'bedroom', label: 'Bedroom' },
    { value: 'office', label: 'Office' },
    { value: 'outdoor', label: 'Outdoor' },
    { value: 'decorative', label: 'Decorative' },
    { value: 'other', label: 'Other' },
  ];

  const materialOptions = ['Wood', 'Metal', 'Glass', 'Leather', 'Fabric', 'Stone', 'Reclaimed Wood'];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Portfolio Management</h1>
          <p className="text-muted-foreground">
            Showcase your work and attract more customers
          </p>
        </div>
        
        <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingItem(null)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Portfolio Item
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingItem ? 'Edit Portfolio Item' : 'Add New Portfolio Item'}
              </DialogTitle>
            </DialogHeader>
            
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    placeholder="e.g., Rustic Dining Table"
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
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Describe the piece, materials used, dimensions, special features..."
                  className="min-h-[100px]"
                  {...form.register('description')}
                />
                {form.formState.errors.description && (
                  <p className="text-sm text-red-600">{form.formState.errors.description.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="price">Price (Optional)</Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="price"
                    placeholder="e.g., 1200"
                    className="pl-10"
                    {...form.register('price')}
                  />
                </div>
              </div>

              <div>
                <Label>Materials Used</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {materialOptions.map((material) => {
                    const isSelected = form.watch('materials')?.includes(material);
                    return (
                      <Badge
                        key={material}
                        variant={isSelected ? 'default' : 'outline'}
                        className="cursor-pointer"
                        onClick={() => {
                          const currentMaterials = form.getValues('materials') || [];
                          if (isSelected) {
                            form.setValue('materials', currentMaterials.filter(m => m !== material));
                          } else {
                            form.setValue('materials', [...currentMaterials, material]);
                          }
                        }}
                      >
                        {material}
                      </Badge>
                    );
                  })}
                </div>
              </div>

              <div>
                <Label htmlFor="image">Image</Label>
                <div className="mt-2 border-2 border-dashed border-muted-foreground/25 rounded-lg p-4">
                  {previewUrl ? (
                    <div className="relative">
                      <img
                        src={previewUrl}
                        alt="Preview"
                        className="w-full h-48 object-cover rounded-lg"
                      />
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        className="absolute top-2 right-2"
                        onClick={() => {
                          setSelectedImage(null);
                          setPreviewUrl('');
                        }}
                      >
                        Change Image
                      </Button>
                    </div>
                  ) : (
                    <div className="text-center">
                      <ImageIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-sm text-muted-foreground mb-2">
                        Upload a high-quality image of your work
                      </p>
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                        id="image-upload"
                      />
                      <Button 
                        type="button" 
                        variant="outline"
                        onClick={() => document.getElementById('image-upload')?.click()}
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        Choose Image
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={createPortfolioMutation.isPending || updatePortfolioMutation.isPending}
                >
                  {editingItem ? 'Update Item' : 'Add to Portfolio'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {portfolioItems?.length === 0 ? (
        <div className="text-center py-12">
          <ImageIcon className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No Portfolio Items Yet</h3>
          <p className="text-muted-foreground mb-4">
            Start showcasing your work by adding your first portfolio item
          </p>
          <Button onClick={() => setIsAddModalOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Your First Item
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {portfolioItems?.map((item: PortfolioItem) => (
            <Card key={item.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <div className="aspect-video relative">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 right-2 space-x-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleEdit(item)}
                  >
                    <Edit3 className="h-3 w-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => deletePortfolioMutation.mutate(item.id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-lg">{item.title}</h3>
                  {item.price && (
                    <Badge variant="secondary" className="ml-2">
                      ${item.price}
                    </Badge>
                  )}
                </div>
                
                <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                  {item.description}
                </p>
                
                <div className="flex flex-wrap gap-1 mb-3">
                  <Badge variant="outline" className="text-xs">
                    {categories.find(c => c.value === item.category)?.label}
                  </Badge>
                  {item.materials?.slice(0, 2).map((material, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {material}
                    </Badge>
                  ))}
                  {item.materials?.length > 2 && (
                    <Badge variant="outline" className="text-xs">
                      +{item.materials.length - 2} more
                    </Badge>
                  )}
                </div>
                
                <div className="text-xs text-muted-foreground">
                  Added {new Date(item.createdAt).toLocaleDateString()}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}