import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, Edit, Trash2, Package, Eye, Upload } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const inventoryItemSchema = z.object({
  materialId: z.string().min(1, "Please select a material"),
  quantityInStock: z.string().min(1, "Quantity is required"),
  procurementCost: z.string().min(1, "Procurement cost is required"),
  listingPrice: z.string().min(1, "Listing price is required"),
  minimumOrderQuantity: z.string().min(1, "Minimum order quantity is required"),
  leadTimeDays: z.string(),
  condition: z.string(),
  location: z.string().optional(),
  notes: z.string().optional(),
});

type InventoryItemForm = z.infer<typeof inventoryItemSchema>;

interface SupplierInventoryManagerProps {
  supplierId: number;
}

export function SupplierInventoryManager({ supplierId }: SupplierInventoryManagerProps) {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);

  // Get inventory for this supplier
  const { data: inventory = [], isLoading: inventoryLoading, refetch: refetchInventory } = useQuery<any[]>({
    queryKey: ["/api/supplier/inventory", supplierId],
    enabled: !!supplierId,
  });

  // Get available materials
  const { data: materials = [] } = useQuery<any[]>({
    queryKey: ["/api/materials"],
  });

  // Get material categories
  const { data: categories = [] } = useQuery<any[]>({
    queryKey: ["/api/material-categories"],
  });

  const form = useForm<InventoryItemForm>({
    resolver: zodResolver(inventoryItemSchema),
    defaultValues: {
      materialId: "",
      quantityInStock: "",
      procurementCost: "",
      listingPrice: "",
      minimumOrderQuantity: "1",
      leadTimeDays: "0",
      condition: "new",
      location: "",
      notes: "",
    },
  });

  // Create/update inventory item
  const saveItemMutation = useMutation({
    mutationFn: async (data: InventoryItemForm) => {
      const payload = {
        ...data,
        supplierId,
        materialId: parseInt(data.materialId),
        quantityInStock: parseFloat(data.quantityInStock),
        procurementCost: parseFloat(data.procurementCost),
        listingPrice: parseFloat(data.listingPrice),
        minimumOrderQuantity: parseFloat(data.minimumOrderQuantity),
        leadTimeDays: parseInt(data.leadTimeDays),
      };

      if (editingItem) {
        const response = await apiRequest("PUT", `/api/supplier/inventory/${editingItem.id}`, payload);
        return response.json();
      } else {
        const response = await apiRequest("POST", "/api/supplier/inventory", payload);
        return response.json();
      }
    },
    onSuccess: () => {
      toast({
        title: editingItem ? "Item Updated" : "Item Added",
        description: editingItem ? "Inventory item has been updated successfully." : "New inventory item has been added successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/supplier/inventory", supplierId] });
      setDialogOpen(false);
      setEditingItem(null);
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Delete inventory item
  const deleteItemMutation = useMutation({
    mutationFn: async (itemId: number) => {
      await apiRequest("DELETE", `/api/supplier/inventory/${itemId}`);
    },
    onSuccess: () => {
      toast({
        title: "Item Deleted",
        description: "Inventory item has been removed successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/supplier/inventory", supplierId] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleEdit = (item: any) => {
    setEditingItem(item);
    form.reset({
      materialId: item.materialId.toString(),
      quantityInStock: item.quantityInStock.toString(),
      procurementCost: item.procurementCost.toString(),
      listingPrice: item.listingPrice.toString(),
      minimumOrderQuantity: item.minimumOrderQuantity.toString(),
      leadTimeDays: item.leadTimeDays.toString(),
      condition: item.condition || "new",
      location: item.location || "",
      notes: item.notes || "",
    });
    setDialogOpen(true);
  };

  const handleDelete = (itemId: number) => {
    if (confirm("Are you sure you want to delete this inventory item?")) {
      deleteItemMutation.mutate(itemId);
    }
  };

  const onSubmit = (data: InventoryItemForm) => {
    saveItemMutation.mutate(data);
  };

  const filteredInventory = inventory.filter((item: any) => {
    const matchesSearch = searchQuery === "" || 
      item.material?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.location?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === "all" || 
      item.material?.categoryId?.toString() === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold">Inventory Management</h2>
          <p className="text-slate-600 mt-1">Manage your material catalog and stock levels</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => {
              setEditingItem(null);
              form.reset();
            }}>
              <Plus className="mr-2 h-4 w-4" />
              Add Material
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingItem ? "Edit Inventory Item" : "Add New Inventory Item"}
              </DialogTitle>
              <DialogDescription>
                {editingItem ? "Update the details for this inventory item." : "Add a new material to your inventory catalog."}
              </DialogDescription>
            </DialogHeader>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="materialId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Material *</FormLabel>
                      <FormControl>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a material" />
                          </SelectTrigger>
                          <SelectContent>
                            {materials.map((material: any) => (
                              <SelectItem key={material.id} value={material.id.toString()}>
                                {material.name} ({material.units})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="quantityInStock"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Quantity in Stock *</FormLabel>
                        <FormControl>
                          <Input type="number" min="0" step="0.001" placeholder="100" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="minimumOrderQuantity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Minimum Order Quantity *</FormLabel>
                        <FormControl>
                          <Input type="number" min="0" step="0.001" placeholder="1" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="procurementCost"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Your Cost (per unit) *</FormLabel>
                        <FormControl>
                          <Input type="number" min="0" step="0.01" placeholder="25.00" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="listingPrice"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Selling Price (per unit) *</FormLabel>
                        <FormControl>
                          <Input type="number" min="0" step="0.01" placeholder="35.00" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="leadTimeDays"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Lead Time (days)</FormLabel>
                        <FormControl>
                          <Input type="number" min="0" placeholder="0 for in stock" {...field} />
                        </FormControl>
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
                        <FormControl>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select condition" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="new">New</SelectItem>
                              <SelectItem value="used">Used</SelectItem>
                              <SelectItem value="refurbished">Refurbished</SelectItem>
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Storage Location</FormLabel>
                      <FormControl>
                        <Input placeholder="Warehouse A, Shelf 12" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notes</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Additional information about this material..."
                          {...field}
                          rows={3}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end space-x-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={saveItemMutation.isPending}>
                    {saveItemMutation.isPending ? "Saving..." : editingItem ? "Update" : "Add Item"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
                <Input
                  placeholder="Search materials or locations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="All categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((category: any) => (
                  <SelectItem key={category.id} value={category.id.toString()}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Inventory Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {inventoryLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-slate-200 rounded mb-2"></div>
                <div className="h-3 bg-slate-200 rounded mb-4 w-2/3"></div>
                <div className="space-y-2">
                  <div className="h-3 bg-slate-200 rounded"></div>
                  <div className="h-3 bg-slate-200 rounded"></div>
                  <div className="h-3 bg-slate-200 rounded w-1/2"></div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : filteredInventory.length === 0 ? (
          <div className="col-span-full">
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Package className="h-12 w-12 text-slate-400 mb-4" />
                <h3 className="text-lg font-medium text-slate-900 mb-2">No inventory items found</h3>
                <p className="text-slate-600 text-center max-w-md">
                  {searchQuery || selectedCategory !== "all" 
                    ? "Try adjusting your search or filters." 
                    : "Start by adding your first material to your inventory."
                  }
                </p>
                {!searchQuery && selectedCategory === "all" && (
                  <Button className="mt-4" onClick={() => setDialogOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add First Item
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        ) : (
          filteredInventory.map((item: any) => (
            <Card key={item.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">{item.material?.name}</CardTitle>
                    <CardDescription className="mt-1">
                      {item.material?.category?.name}
                    </CardDescription>
                  </div>
                  <div className="flex space-x-1">
                    <Badge variant={item.isActive ? "default" : "secondary"}>
                      {item.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">In Stock:</span>
                    <span className="font-medium">{item.quantityInStock} {item.material?.units}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Price:</span>
                    <span className="font-medium text-green-600">${item.listingPrice}/{item.material?.units}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Min Order:</span>
                    <span>{item.minimumOrderQuantity} {item.material?.units}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Lead Time:</span>
                    <span>{item.leadTimeDays === 0 ? "In Stock" : `${item.leadTimeDays} days`}</span>
                  </div>
                  {item.location && (
                    <div className="flex justify-between">
                      <span className="text-slate-600">Location:</span>
                      <span>{item.location}</span>
                    </div>
                  )}
                </div>

                <div className="flex justify-end space-x-2 mt-4 pt-3 border-t">
                  <Button variant="outline" size="sm" onClick={() => handleEdit(item)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => handleDelete(item.id)}
                    disabled={deleteItemMutation.isPending}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}