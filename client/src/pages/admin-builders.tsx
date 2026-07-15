import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  Hammer, 
  Plus, 
  Edit, 
  ExternalLink,
  CheckCircle,
  XCircle,
  Shield,
  MapPin,
  Calendar,
  Users,
  Eye,
  EyeOff,
  Trash2,
  Instagram,
  Chrome,
  Zap
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { AdminRouteGuard } from "@/components/admin/admin-route-guard";

interface Builder {
  id: number;
  businessName: string;
  location: string;
  zipCode: string;
  bio?: string;
  specialties: string[];
  websiteUrl?: string;
  instagramUrl?: string;
  facebookUrl?: string;
  pinterestUrl?: string;
  tiktokUrl?: string;
  foundedYear?: number;
  maturity: string;
  status?: string;
  verified: boolean;
  isActive: boolean;
  isDisabled?: boolean;
  disabledReason?: string;
  adminNotes?: string;
  businessAddress?: string;
  createdAt: string;
  updatedAt?: string;
}

interface NewBuilderForm {
  businessName: string;
  location: string;
  zipCode: string;
  bio: string;
  specialties: string[];
  websiteUrl: string;
  instagramUrl: string;
  tiktokUrl: string;
  foundedYear: string;
  maturity: string;
  adminNotes: string;
}

export default function AdminBuilders() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingBuilder, setEditingBuilder] = useState<Builder | null>(null);
  const [newBuilderForm, setNewBuilderForm] = useState<NewBuilderForm>({
    businessName: '',
    location: '',
    zipCode: '',
    bio: '',
    specialties: [],
    websiteUrl: '',
    instagramUrl: '',
    tiktokUrl: '',
    foundedYear: '',
    maturity: 'Professional',
    adminNotes: ''
  });

  // Fetch builders
  const { data: buildersData, isLoading } = useQuery({
    queryKey: ['/api/admin/builders'],
    refetchInterval: 30000,
  });

  const builders: Builder[] = buildersData?.builders || [];

  // Filter builders based on search
  const filteredBuilders = builders.filter(builder => {
    const term = searchTerm.toLowerCase();
    return (
      (builder.businessName || '').toLowerCase().includes(term) ||
      (builder.location || '').toLowerCase().includes(term) ||
      (builder.zipCode || '').includes(searchTerm) ||
      (Array.isArray(builder.specialties) ? builder.specialties : []).some(s => (s || '').toLowerCase().includes(term))
    );
  });

  // Add new builder mutation
  const addBuilderMutation = useMutation({
    mutationFn: async (builderData: any) => {
      const response = await apiRequest('POST', '/api/admin/builders', builderData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/builders'] });
      toast({
        title: "Builder added",
        description: "New builder has been added successfully.",
      });
      setShowAddDialog(false);
      setNewBuilderForm({
        businessName: '',
        location: '',
        zipCode: '',
        bio: '',
        specialties: [],
        websiteUrl: '',
        instagramUrl: '',
        tiktokUrl: '',
        foundedYear: '',
        maturity: 'Professional',
        adminNotes: ''
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to add builder. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Update builder mutation
  const updateBuilderMutation = useMutation({
    mutationFn: async ({ builderId, updates }: { builderId: number; updates: any }) => {
      const response = await apiRequest('PUT', `/api/admin/builders/${builderId}`, updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/builders'] });
      toast({
        title: "Builder updated",
        description: "Builder has been updated successfully.",
      });
      setEditingBuilder(null);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update builder. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Delete builder mutation
  const deleteBuilderMutation = useMutation({
    mutationFn: async (builderId: number) => {
      await apiRequest('DELETE', `/api/admin/builders/${builderId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/builders'] });
      toast({
        title: "Builder deleted",
        description: "Builder has been removed from the system.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete builder. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleAddBuilder = () => {
    const specialtiesArray = newBuilderForm.specialties.length > 0 
      ? newBuilderForm.specialties 
      : newBuilderForm.bio.split(',').map(s => s.trim()).filter(s => s);
    
    addBuilderMutation.mutate({
      ...newBuilderForm,
      specialties: specialtiesArray,
      foundedYear: newBuilderForm.foundedYear ? parseInt(newBuilderForm.foundedYear) : undefined,
    });
  };

  const handleToggleVerification = (builder: Builder) => {
    updateBuilderMutation.mutate({
      builderId: builder.id,
      updates: { verified: !builder.verified }
    });
  };

  const handleToggleActive = (builder: Builder) => {
    updateBuilderMutation.mutate({
      builderId: builder.id,
      updates: { isActive: !builder.isActive }
    });
  };

  const handleToggleDisabled = (builder: Builder) => {
    updateBuilderMutation.mutate({
      builderId: builder.id,
      updates: { 
        isDisabled: !builder.isDisabled,
        disabledReason: !builder.isDisabled ? 'Disabled by admin' : null
      }
    });
  };

  const handleDeleteBuilder = (builderId: number) => {
    if (confirm('Are you sure you want to delete this builder? This action cannot be undone.')) {
      deleteBuilderMutation.mutate(builderId);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <AdminRouteGuard>
      <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <Hammer className="h-8 w-8" />
                Builder Management
              </h1>
              <p className="text-gray-600 mt-2">
                Comprehensive builder management with verification controls and administrative functions
              </p>
            </div>
            <div className="flex items-center gap-2">
              <a 
                href="/admin/dashboard" 
                className="px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors"
                data-testid="link-back-to-dashboard"
              >
                ← Back to Dashboard
              </a>
              <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                <DialogTrigger asChild>
                  <Button data-testid="button-add-builder">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Builder
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Add New Builder</DialogTitle>
                    <DialogDescription>
                      Add a new unverified builder to the system. They will appear in admin controls but not in public search until verified.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="businessName">Business Name *</Label>
                        <Input
                          id="businessName"
                          value={newBuilderForm.businessName}
                          onChange={(e) => setNewBuilderForm({...newBuilderForm, businessName: e.target.value})}
                          placeholder="Artisan Woodworks"
                          data-testid="input-business-name"
                        />
                      </div>
                      <div>
                        <Label htmlFor="zipCode">Zip Code *</Label>
                        <Input
                          id="zipCode"
                          value={newBuilderForm.zipCode}
                          onChange={(e) => setNewBuilderForm({...newBuilderForm, zipCode: e.target.value})}
                          placeholder="90210"
                          data-testid="input-zip-code"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="location">Location *</Label>
                      <Input
                        id="location"
                        value={newBuilderForm.location}
                        onChange={(e) => setNewBuilderForm({...newBuilderForm, location: e.target.value})}
                        placeholder="Beverly Hills, CA"
                        data-testid="input-location"
                      />
                    </div>

                    <div>
                      <Label htmlFor="bio">Bio / Specialties</Label>
                      <Textarea
                        id="bio"
                        value={newBuilderForm.bio}
                        onChange={(e) => setNewBuilderForm({...newBuilderForm, bio: e.target.value})}
                        placeholder="Custom furniture maker specializing in tables, chairs, cabinets..."
                        data-testid="input-bio"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="foundedYear">Founded Year</Label>
                        <Input
                          id="foundedYear"
                          type="number"
                          value={newBuilderForm.foundedYear}
                          onChange={(e) => setNewBuilderForm({...newBuilderForm, foundedYear: e.target.value})}
                          placeholder="2020"
                          data-testid="input-founded-year"
                        />
                      </div>
                      <div>
                        <Label htmlFor="maturity">Maturity Level</Label>
                        <Select 
                          value={newBuilderForm.maturity} 
                          onValueChange={(value) => setNewBuilderForm({...newBuilderForm, maturity: value})}
                        >
                          <SelectTrigger data-testid="select-maturity">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Emerging">Emerging</SelectItem>
                            <SelectItem value="Professional">Professional</SelectItem>
                            <SelectItem value="Established">Established</SelectItem>
                            <SelectItem value="Master">Master</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="websiteUrl">Website URL</Label>
                      <Input
                        id="websiteUrl"
                        type="url"
                        value={newBuilderForm.websiteUrl}
                        onChange={(e) => setNewBuilderForm({...newBuilderForm, websiteUrl: e.target.value})}
                        placeholder="https://artisanwoodworks.com"
                        data-testid="input-website-url"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="instagramUrl">Instagram URL</Label>
                        <Input
                          id="instagramUrl"
                          type="url"
                          value={newBuilderForm.instagramUrl}
                          onChange={(e) => setNewBuilderForm({...newBuilderForm, instagramUrl: e.target.value})}
                          placeholder="https://instagram.com/artisanworks"
                          data-testid="input-instagram-url"
                        />
                      </div>
                      <div>
                        <Label htmlFor="tiktokUrl">TikTok URL</Label>
                        <Input
                          id="tiktokUrl"
                          type="url"
                          value={newBuilderForm.tiktokUrl}
                          onChange={(e) => setNewBuilderForm({...newBuilderForm, tiktokUrl: e.target.value})}
                          placeholder="https://tiktok.com/@artisanworks"
                          data-testid="input-tiktok-url"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="adminNotes">Admin Notes</Label>
                      <Textarea
                        id="adminNotes"
                        value={newBuilderForm.adminNotes}
                        onChange={(e) => setNewBuilderForm({...newBuilderForm, adminNotes: e.target.value})}
                        placeholder="Internal notes about this builder..."
                        data-testid="input-admin-notes"
                      />
                    </div>

                    <div className="flex justify-end gap-2 pt-4">
                      <Button 
                        variant="outline" 
                        onClick={() => setShowAddDialog(false)}
                        data-testid="button-cancel-add"
                      >
                        Cancel
                      </Button>
                      <Button 
                        onClick={handleAddBuilder}
                        disabled={!newBuilderForm.businessName || !newBuilderForm.location || !newBuilderForm.zipCode || addBuilderMutation.isPending}
                        data-testid="button-save-builder"
                      >
                        {addBuilderMutation.isPending ? "Adding..." : "Add Builder"}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Builders</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{builders.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Verified</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {builders.filter(b => b.verified).length}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active</CardTitle>
              <Eye className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {builders.filter(b => b.isActive).length}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Disabled</CardTitle>
              <EyeOff className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {builders.filter(b => b.isDisabled).length}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <Input
                placeholder="Search builders by name, location, zip code, or specialties..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1"
                data-testid="input-search-builders"
              />
              <Badge variant="outline">
                {filteredBuilders.length} of {builders.length} builders
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Builders Table */}
        <Card>
          <CardHeader>
            <CardTitle>All Builders</CardTitle>
            <CardDescription>
              Manage verification status, visibility controls, and builder information
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ZIP / Location</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Instagram</TableHead>
                    <TableHead>Facebook</TableHead>
                    <TableHead>Pinterest</TableHead>
                    <TableHead>TikTok</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Controls</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBuilders.map((builder) => (
                    <TableRow key={builder.id} className={builder.isDisabled ? 'opacity-50' : ''}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                          <div>
                            <div>{builder.zipCode}</div>
                            <div className="text-xs text-muted-foreground">{builder.location}</div>
                          </div>
                        </div>
                      </TableCell>
                      
                      <TableCell>
                        <div>
                          <div className="font-medium">{builder.businessName}</div>
                          {builder.businessAddress && (
                            <div className="text-xs text-muted-foreground mt-0.5">{builder.businessAddress}</div>
                          )}
                          {builder.status && builder.status !== 'verified' && (
                            <Badge variant="outline" className="text-[10px] mt-1 capitalize">{builder.status}</Badge>
                          )}
                        </div>
                      </TableCell>

                      <TableCell>
                        {builder.instagramUrl ? (
                          <a href={builder.instagramUrl} target="_blank" rel="noopener noreferrer"
                            className="flex items-center gap-1 text-pink-600 hover:text-pink-800 text-xs"
                            data-testid={`link-instagram-${builder.id}`}>
                            <Instagram className="h-3 w-3" />IG<ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        ) : <span className="text-muted-foreground text-xs">—</span>}
                      </TableCell>

                      <TableCell>
                        {builder.facebookUrl ? (
                          <a href={builder.facebookUrl} target="_blank" rel="noopener noreferrer"
                            className="flex items-center gap-1 text-blue-600 hover:text-blue-800 text-xs"
                            data-testid={`link-facebook-${builder.id}`}>
                            <Chrome className="h-3 w-3" />FB<ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        ) : <span className="text-muted-foreground text-xs">—</span>}
                      </TableCell>

                      <TableCell>
                        {builder.pinterestUrl ? (
                          <a href={builder.pinterestUrl} target="_blank" rel="noopener noreferrer"
                            className="flex items-center gap-1 text-red-500 hover:text-red-700 text-xs"
                            data-testid={`link-pinterest-${builder.id}`}>
                            <ExternalLink className="h-3 w-3" />Pin<ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        ) : <span className="text-muted-foreground text-xs">—</span>}
                      </TableCell>

                      <TableCell>
                        {builder.tiktokUrl ? (
                          <a href={builder.tiktokUrl} target="_blank" rel="noopener noreferrer"
                            className="flex items-center gap-1 text-gray-700 hover:text-gray-900 text-xs"
                            data-testid={`link-tiktok-${builder.id}`}>
                            <Zap className="h-3 w-3" />TT<ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        ) : <span className="text-muted-foreground text-xs">—</span>}
                      </TableCell>
                      
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <Badge variant={builder.verified ? "default" : "secondary"}>
                            {builder.verified ? 
                              <>
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Verified
                              </> : 
                              <>
                                <XCircle className="h-3 w-3 mr-1" />
                                Unverified
                              </>
                            }
                          </Badge>
                          <Badge variant={builder.maturity === 'Master' ? 'default' : 'outline'} className="text-xs">
                            {builder.maturity}
                          </Badge>
                        </div>
                      </TableCell>
                      
                      <TableCell>
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={builder.verified}
                              onCheckedChange={() => handleToggleVerification(builder)}
                              disabled={updateBuilderMutation.isPending}
                              data-testid={`switch-verified-${builder.id}`}
                            />
                            <Label className="text-xs">Verified</Label>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={builder.isActive}
                              onCheckedChange={() => handleToggleActive(builder)}
                              disabled={updateBuilderMutation.isPending}
                              data-testid={`switch-active-${builder.id}`}
                            />
                            <Label className="text-xs">Active</Label>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={!builder.isDisabled}
                              onCheckedChange={() => handleToggleDisabled(builder)}
                              disabled={updateBuilderMutation.isPending}
                              data-testid={`switch-enabled-${builder.id}`}
                            />
                            <Label className="text-xs">Enabled</Label>
                          </div>
                        </div>
                      </TableCell>
                      
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setEditingBuilder(builder)}
                            data-testid={`button-edit-${builder.id}`}
                          >
                            <Edit className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteBuilder(builder.id)}
                            disabled={deleteBuilderMutation.isPending}
                            data-testid={`button-delete-${builder.id}`}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            
            {filteredBuilders.length === 0 && (
              <div className="text-center py-8">
                <Hammer className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No builders found</h3>
                <p className="text-muted-foreground mb-4">
                  {searchTerm ? 'No builders match your search criteria.' : 'No builders have been added yet.'}
                </p>
                {!searchTerm && (
                  <Button onClick={() => setShowAddDialog(true)} data-testid="button-add-first-builder">
                    <Plus className="h-4 w-4 mr-2" />
                    Add First Builder
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
    </AdminRouteGuard>
  );
}