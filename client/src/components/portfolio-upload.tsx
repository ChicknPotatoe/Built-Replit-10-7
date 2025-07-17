import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Upload, X, Image as ImageIcon } from "lucide-react";

const formSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  category: z.string().min(1, "Please select a category"),
  price: z.string().optional(),
  materials: z.array(z.string()).optional(),
});

type FormData = z.infer<typeof formSchema>;

interface PortfolioUploadProps {
  builderId: number;
  onSuccess?: () => void;
}

export function PortfolioUpload({ builderId, onSuccess }: PortfolioUploadProps) {
  const { toast } = useToast();
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [materialInput, setMaterialInput] = useState("");
  const [materials, setMaterials] = useState<string[]>([]);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      category: "",
      price: "",
      materials: [],
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: FormData) => {
      if (!selectedImage) {
        throw new Error("Please select an image");
      }

      const formData = new FormData();
      
      // Append text fields
      formData.append('title', data.title);
      formData.append('description', data.description);
      formData.append('category', data.category);
      
      if (data.price) formData.append('price', data.price);
      if (materials.length > 0) formData.append('materials', JSON.stringify(materials));
      
      // Append image
      formData.append('image', selectedImage);

      const response = await fetch(`/api/builders/${builderId}/portfolio`, {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to upload portfolio item');
      }

      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Portfolio Item Added",
        description: "Your portfolio item has been added successfully.",
      });
      onSuccess?.();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to upload portfolio item",
        variant: "destructive",
      });
    },
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
  };

  const addMaterial = () => {
    if (materialInput.trim() && !materials.includes(materialInput.trim())) {
      setMaterials(prev => [...prev, materialInput.trim()]);
      setMaterialInput("");
    }
  };

  const removeMaterial = (material: string) => {
    setMaterials(prev => prev.filter(m => m !== material));
  };

  const onSubmit = (data: FormData) => {
    mutation.mutate({ ...data, materials });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Image Upload */}
        <div>
          <FormLabel>Project Image *</FormLabel>
          <div className="mt-2">
            {imagePreview ? (
              <div className="relative">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-full h-64 object-cover rounded-lg"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="absolute top-2 right-2"
                  onClick={removeImage}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <ImageIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-sm text-gray-600 mb-2">
                  Upload a photo of your work
                </p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="image-upload"
                />
                <label htmlFor="image-upload">
                  <Button type="button" variant="outline" size="sm" asChild>
                    <span>
                      <Upload className="h-4 w-4 mr-2" />
                      Choose Image
                    </span>
                  </Button>
                </label>
              </div>
            )}
          </div>
        </div>

        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Project Title</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Modern Oak Dining Table" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="category"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Category</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="dining">Dining Tables</SelectItem>
                  <SelectItem value="storage">Storage & Shelving</SelectItem>
                  <SelectItem value="bedroom">Bedroom Furniture</SelectItem>
                  <SelectItem value="office">Office Furniture</SelectItem>
                  <SelectItem value="living">Living Room</SelectItem>
                  <SelectItem value="kitchen">Kitchen Cabinets</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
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
                  placeholder="Describe the project, techniques used, and any special features..."
                  className="min-h-32"
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Tell potential customers about the craftsmanship and design details
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="price"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Price (Optional)</FormLabel>
              <FormControl>
                <Input placeholder="e.g., 1200" type="number" {...field} />
              </FormControl>
              <FormDescription>
                Show the price for similar projects (helps customers understand your rates)
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Materials */}
        <div>
          <FormLabel>Materials Used</FormLabel>
          <div className="flex gap-2 mt-2">
            <Input
              placeholder="e.g., Oak, Walnut, Steel"
              value={materialInput}
              onChange={(e) => setMaterialInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addMaterial())}
            />
            <Button type="button" onClick={addMaterial} variant="outline">
              Add
            </Button>
          </div>
          {materials.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {materials.map((material) => (
                <div key={material} className="bg-secondary text-secondary-foreground px-2 py-1 rounded text-sm flex items-center gap-1">
                  {material}
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-4 w-4 p-0"
                    onClick={() => removeMaterial(material)}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end space-x-4">
          <Button type="button" variant="outline" onClick={() => onSuccess?.()}>
            Cancel
          </Button>
          <Button type="submit" disabled={mutation.isPending || !selectedImage} className="bg-primary hover:bg-primary/90">
            {mutation.isPending ? "Uploading..." : "Add to Portfolio"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
