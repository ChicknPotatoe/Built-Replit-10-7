import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  Zap,
  DollarSign,
  ShoppingBag,
  TrendingUp,
  Clock,
  Globe,
  FileText,
  Star,
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { AdminRouteGuard } from "@/components/admin/admin-route-guard";

interface Builder {
  id: number;
  businessName: string;
  aliasName?: string;
  listed: boolean;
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
  disabledAt?: string;
  adminNotes?: string;
  businessAddress?: string;
  createdAt: string;
  updatedAt?: string;
}

interface BuilderDetail {
  builder: Builder;
  orders: {
    id: string;
    title: string;
    status: string;
    budget: string | null;
    quotedPrice: string | null;
    finalPrice: string | null;
    createdAt: string;
    handshakeAt: string | null;
    actualCompletion: string | null;
    buyerName: string;
    buyerEmail: string;
  }[];
  quotes: {
    id: number;
    orderId: string;
    orderTitle: string;
    amount: string;
    status: string;
    createdAt: string;
  }[];
  stats: {
    totalOrders: number;
    completedOrders: number;
    activeOrders: number;
    totalRevenue: number;
  };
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

const STATUS_COLORS: Record<string, string> = {
  draft: "bg-gray-100 text-gray-700",
  submitted: "bg-blue-100 text-blue-700",
  quoted: "bg-yellow-100 text-yellow-700",
  deposit_pending: "bg-orange-100 text-orange-700",
  in_progress: "bg-purple-100 text-purple-700",
  ready_to_ship: "bg-teal-100 text-teal-700",
  delivered: "bg-green-100 text-green-700",
  completed: "bg-green-200 text-green-800",
  cancelled: "bg-red-100 text-red-700",
};

function fmt(amount: string | number | null | undefined) {
  if (!amount) return "—";
  const n = parseFloat(String(amount));
  if (isNaN(n)) return "—";
  return `$${n.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

function fmtDate(d: string | null | undefined) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function BuilderDetailDrawer({ builderId, open, onClose }: { builderId: number | null; open: boolean; onClose: () => void }) {
  const { data, isLoading } = useQuery<BuilderDetail>({
    queryKey: ['/api/admin/builders', builderId],
    enabled: open && builderId !== null,
  });

  const b = data?.builder;
  const stats = data?.stats;
  const orders = data?.orders ?? [];
  const quotes = data?.quotes ?? [];

  return (
    <Sheet open={open} onOpenChange={(v) => { if (!v) onClose(); }}>
      <SheetContent side="right" className="w-full sm:max-w-2xl overflow-y-auto p-0">
        {isLoading || !b ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="bg-gray-900 text-white px-6 py-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold">{b.businessName}</h2>
                  <div className="flex items-center gap-2 mt-1 text-gray-300 text-sm">
                    <MapPin className="h-3.5 w-3.5" />
                    {b.location} {b.zipCode && `· ${b.zipCode}`}
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    <Badge className={b.verified ? "bg-green-500 text-white" : "bg-gray-600 text-white"}>
                      {b.verified ? <><CheckCircle className="h-3 w-3 mr-1" />Verified</> : <><XCircle className="h-3 w-3 mr-1" />Unverified</>}
                    </Badge>
                    <Badge className="bg-gray-700 text-white">{b.maturity}</Badge>
                    {b.isDisabled && <Badge className="bg-red-600 text-white">Disabled</Badge>}
                    {!b.isActive && <Badge className="bg-orange-600 text-white">Inactive</Badge>}
                  </div>
                </div>
                <div className="flex gap-2">
                  <a href={`/builder/${b.id}`} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="sm" className="text-white border-gray-600 hover:bg-gray-700 bg-transparent">
                      <ExternalLink className="h-3.5 w-3.5 mr-1" />Profile
                    </Button>
                  </a>
                </div>
              </div>
            </div>

            {/* Stats bar */}
            <div className="grid grid-cols-4 divide-x border-b bg-white">
              <div className="px-4 py-3 text-center">
                <div className="text-lg font-bold text-gray-900">{stats?.totalOrders ?? 0}</div>
                <div className="text-[10px] uppercase tracking-wide text-gray-500">Orders</div>
              </div>
              <div className="px-4 py-3 text-center">
                <div className="text-lg font-bold text-green-600">{stats?.completedOrders ?? 0}</div>
                <div className="text-[10px] uppercase tracking-wide text-gray-500">Completed</div>
              </div>
              <div className="px-4 py-3 text-center">
                <div className="text-lg font-bold text-purple-600">{stats?.activeOrders ?? 0}</div>
                <div className="text-[10px] uppercase tracking-wide text-gray-500">Active</div>
              </div>
              <div className="px-4 py-3 text-center">
                <div className="text-lg font-bold text-teal-600">{fmt(stats?.totalRevenue)}</div>
                <div className="text-[10px] uppercase tracking-wide text-gray-500">Revenue</div>
              </div>
            </div>

            <Tabs defaultValue="overview" className="flex flex-col">
              <TabsList className="mx-6 mt-4 w-auto justify-start">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="orders">Orders ({orders.length})</TabsTrigger>
                <TabsTrigger value="quotes">Quotes ({quotes.length})</TabsTrigger>
              </TabsList>

              {/* Overview tab */}
              <TabsContent value="overview" className="px-6 pb-8 space-y-5 mt-4">
                {b.bio && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">Bio</p>
                    <p className="text-sm text-gray-700 leading-relaxed">{b.bio}</p>
                  </div>
                )}

                {b.specialties?.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">Specialties</p>
                    <div className="flex flex-wrap gap-1.5">
                      {b.specialties.map((s, i) => (
                        <Badge key={i} variant="outline" className="text-xs">{s}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  {b.foundedYear && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      Founded {b.foundedYear}
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Clock className="h-4 w-4 text-gray-400" />
                    Joined {fmtDate(b.createdAt)}
                  </div>
                </div>

                {/* Social & web links */}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">Links</p>
                  <div className="flex flex-wrap gap-2">
                    {b.websiteUrl && (
                      <a href={b.websiteUrl} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="sm" className="text-xs">
                          <Globe className="h-3 w-3 mr-1" />Website
                        </Button>
                      </a>
                    )}
                    {b.instagramUrl && (
                      <a href={b.instagramUrl} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="sm" className="text-xs text-pink-600 border-pink-200">
                          <Instagram className="h-3 w-3 mr-1" />Instagram
                        </Button>
                      </a>
                    )}
                    {b.facebookUrl && (
                      <a href={b.facebookUrl} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="sm" className="text-xs text-blue-600 border-blue-200">
                          <Chrome className="h-3 w-3 mr-1" />Facebook
                        </Button>
                      </a>
                    )}
                    {b.pinterestUrl && (
                      <a href={b.pinterestUrl} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="sm" className="text-xs text-red-500 border-red-200">
                          <ExternalLink className="h-3 w-3 mr-1" />Pinterest
                        </Button>
                      </a>
                    )}
                    {b.tiktokUrl && (
                      <a href={b.tiktokUrl} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="sm" className="text-xs">
                          <Zap className="h-3 w-3 mr-1" />TikTok
                        </Button>
                      </a>
                    )}
                    {!b.websiteUrl && !b.instagramUrl && !b.facebookUrl && !b.pinterestUrl && !b.tiktokUrl && (
                      <p className="text-sm text-gray-400">No links on file</p>
                    )}
                  </div>
                </div>

                {b.adminNotes && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-yellow-700 mb-1">Admin Notes</p>
                    <p className="text-sm text-yellow-800">{b.adminNotes}</p>
                  </div>
                )}

                {b.disabledReason && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-red-700 mb-1">Disabled Reason</p>
                    <p className="text-sm text-red-800">{b.disabledReason}</p>
                  </div>
                )}
              </TabsContent>

              {/* Orders tab */}
              <TabsContent value="orders" className="px-6 pb-8 mt-4">
                {orders.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">
                    <ShoppingBag className="h-10 w-10 mx-auto mb-3 opacity-40" />
                    <p className="text-sm">No orders assigned to this builder yet.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {orders.map((o) => (
                      <div key={o.id} className="border rounded-lg p-4 bg-white hover:shadow-sm transition-shadow">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-gray-900 truncate">{o.title}</p>
                            <p className="text-xs text-gray-500 mt-0.5">{o.buyerName} · {fmtDate(o.createdAt)}</p>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium capitalize ${STATUS_COLORS[o.status] ?? "bg-gray-100 text-gray-600"}`}>
                              {o.status.replace(/_/g, " ")}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                          {o.budget && <span>Budget: {fmt(o.budget)}</span>}
                          {o.quotedPrice && <span>Quoted: {fmt(o.quotedPrice)}</span>}
                          {o.finalPrice && <span className="text-green-600 font-medium">Final: {fmt(o.finalPrice)}</span>}
                          {o.handshakeAt && <span>Started: {fmtDate(o.handshakeAt)}</span>}
                          {o.actualCompletion && <span>Completed: {fmtDate(o.actualCompletion)}</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>

              {/* Quotes tab */}
              <TabsContent value="quotes" className="px-6 pb-8 mt-4">
                {quotes.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">
                    <FileText className="h-10 w-10 mx-auto mb-3 opacity-40" />
                    <p className="text-sm">No quotes submitted by this builder yet.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {quotes.map((q) => (
                      <div key={q.id} className="border rounded-lg p-4 bg-white">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-gray-900 truncate">{q.orderTitle}</p>
                            <p className="text-xs text-gray-500 mt-0.5">{fmtDate(q.createdAt)}</p>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <span className="text-sm font-bold text-teal-700">{fmt(q.amount)}</span>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium capitalize ${STATUS_COLORS[q.status] ?? "bg-gray-100 text-gray-600"}`}>
                              {q.status}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

export default function AdminBuilders() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingBuilder, setEditingBuilder] = useState<Builder | null>(null);
  const [selectedBuilderId, setSelectedBuilderId] = useState<number | null>(null);
  const [disableDialog, setDisableDialog] = useState<{ builder: Builder | null; reason: string; notes: string }>({ builder: null, reason: '', notes: '' });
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

  const { data: buildersData, isLoading } = useQuery({
    queryKey: ['/api/admin/builders'],
    refetchInterval: 30000,
  });

  const builders: Builder[] = (buildersData as any)?.builders || [];

  // Derive status counts from live data
  const statusCounts = builders.reduce<Record<string, number>>((acc, b) => {
    const s = b.status || 'unknown';
    acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {});

  const filteredBuilders = builders.filter(builder => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = (
      (builder.businessName || '').toLowerCase().includes(term) ||
      (builder.location || '').toLowerCase().includes(term) ||
      (builder.zipCode || '').includes(searchTerm) ||
      (Array.isArray(builder.specialties) ? builder.specialties : []).some(s => (s || '').toLowerCase().includes(term))
    );
    const matchesStatus = statusFilter === null || (builder.status || 'unknown') === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const addBuilderMutation = useMutation({
    mutationFn: async (builderData: any) => {
      const response = await apiRequest('POST', '/api/admin/builders', builderData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/builders'] });
      toast({ title: "Builder added", description: "New builder has been added successfully." });
      setShowAddDialog(false);
      setNewBuilderForm({ businessName: '', location: '', zipCode: '', bio: '', specialties: [], websiteUrl: '', instagramUrl: '', tiktokUrl: '', foundedYear: '', maturity: 'Professional', adminNotes: '' });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to add builder.", variant: "destructive" });
    },
  });

  const updateBuilderMutation = useMutation({
    mutationFn: async ({ builderId, updates }: { builderId: number; updates: any }) => {
      const response = await apiRequest('PUT', `/api/admin/builders/${builderId}`, updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/builders'] });
      toast({ title: "Builder updated", description: "Builder has been updated successfully." });
      setEditingBuilder(null);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update builder.", variant: "destructive" });
    },
  });

  const deleteBuilderMutation = useMutation({
    mutationFn: async (builderId: number) => {
      await apiRequest('DELETE', `/api/admin/builders/${builderId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/builders'] });
      toast({ title: "Builder deleted", description: "Builder has been removed from the system." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete builder.", variant: "destructive" });
    },
  });

  const handleAddBuilder = () => {
    addBuilderMutation.mutate({
      ...newBuilderForm,
      specialties: newBuilderForm.specialties.length > 0 ? newBuilderForm.specialties : newBuilderForm.bio.split(',').map((s: string) => s.trim()).filter((s: string) => s),
      foundedYear: newBuilderForm.foundedYear ? parseInt(newBuilderForm.foundedYear) : undefined,
    });
  };

  const handleToggleVerification = (builder: Builder) => updateBuilderMutation.mutate({ builderId: builder.id, updates: { verified: !builder.verified } });
  const handleToggleActive = (builder: Builder) => updateBuilderMutation.mutate({ builderId: builder.id, updates: { isActive: !builder.isActive } });
  const handleToggleListed = (builder: Builder) => updateBuilderMutation.mutate({ builderId: builder.id, updates: { listed: !builder.listed } });
  const handleToggleDisabled = (builder: Builder) => {
    if (builder.isDisabled) {
      // Re-enabling: no reason needed, direct toggle
      updateBuilderMutation.mutate({ builderId: builder.id, updates: { isDisabled: false, disabledReason: null } });
    } else {
      // Disabling: open reason dialog
      setDisableDialog({ builder, reason: '', notes: '' });
    }
  };
  const confirmDisable = () => {
    if (!disableDialog.builder || !disableDialog.reason) return;
    const reason = disableDialog.notes
      ? `${disableDialog.reason}: ${disableDialog.notes}`
      : disableDialog.reason;
    updateBuilderMutation.mutate(
      { builderId: disableDialog.builder.id, updates: { isDisabled: true, disabledReason: reason } },
      { onSettled: () => setDisableDialog({ builder: null, reason: '', notes: '' }) }
    );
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
                <p className="text-gray-600 mt-2">Comprehensive builder management with verification controls and administrative functions</p>
              </div>
              <div className="flex items-center gap-2">
                <a href="/admin/dashboard" className="px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors">
                  ← Back to Dashboard
                </a>
                <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                  <DialogTrigger asChild>
                    <Button><Plus className="h-4 w-4 mr-2" />Add Builder</Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Add New Builder</DialogTitle>
                      <DialogDescription>Add a new unverified builder to the system.</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Business Name *</Label>
                          <Input value={newBuilderForm.businessName} onChange={(e) => setNewBuilderForm({...newBuilderForm, businessName: e.target.value})} placeholder="Artisan Woodworks" />
                        </div>
                        <div>
                          <Label>Zip Code *</Label>
                          <Input value={newBuilderForm.zipCode} onChange={(e) => setNewBuilderForm({...newBuilderForm, zipCode: e.target.value})} placeholder="90210" />
                        </div>
                      </div>
                      <div>
                        <Label>Location *</Label>
                        <Input value={newBuilderForm.location} onChange={(e) => setNewBuilderForm({...newBuilderForm, location: e.target.value})} placeholder="Beverly Hills, CA" />
                      </div>
                      <div>
                        <Label>Bio / Specialties</Label>
                        <Textarea value={newBuilderForm.bio} onChange={(e) => setNewBuilderForm({...newBuilderForm, bio: e.target.value})} placeholder="Custom furniture maker specializing in tables, chairs, cabinets..." />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Founded Year</Label>
                          <Input type="number" value={newBuilderForm.foundedYear} onChange={(e) => setNewBuilderForm({...newBuilderForm, foundedYear: e.target.value})} placeholder="2020" />
                        </div>
                        <div>
                          <Label>Maturity Level</Label>
                          <Select value={newBuilderForm.maturity} onValueChange={(v) => setNewBuilderForm({...newBuilderForm, maturity: v})}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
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
                        <Label>Website URL</Label>
                        <Input type="url" value={newBuilderForm.websiteUrl} onChange={(e) => setNewBuilderForm({...newBuilderForm, websiteUrl: e.target.value})} placeholder="https://artisanwoodworks.com" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Instagram URL</Label>
                          <Input type="url" value={newBuilderForm.instagramUrl} onChange={(e) => setNewBuilderForm({...newBuilderForm, instagramUrl: e.target.value})} placeholder="https://instagram.com/artisanworks" />
                        </div>
                        <div>
                          <Label>TikTok URL</Label>
                          <Input type="url" value={newBuilderForm.tiktokUrl} onChange={(e) => setNewBuilderForm({...newBuilderForm, tiktokUrl: e.target.value})} placeholder="https://tiktok.com/@artisanworks" />
                        </div>
                      </div>
                      <div>
                        <Label>Admin Notes</Label>
                        <Textarea value={newBuilderForm.adminNotes} onChange={(e) => setNewBuilderForm({...newBuilderForm, adminNotes: e.target.value})} placeholder="Internal notes about this builder..." />
                      </div>
                      <div className="flex justify-end gap-2 pt-4">
                        <Button variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button>
                        <Button onClick={handleAddBuilder} disabled={!newBuilderForm.businessName || !newBuilderForm.location || !newBuilderForm.zipCode || addBuilderMutation.isPending}>
                          {addBuilderMutation.isPending ? "Adding..." : "Add Builder"}
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent><div className="text-2xl font-bold">{builders.length}</div></CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Listed</CardTitle>
                <Eye className="h-4 w-4 text-teal-600" />
              </CardHeader>
              <CardContent><div className="text-2xl font-bold text-teal-600">{builders.filter(b => b.listed).length}</div></CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Verified</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent><div className="text-2xl font-bold text-green-600">{builders.filter(b => b.verified).length}</div></CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Accepting</CardTitle>
                <Eye className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{builders.filter(b => b.listed && !b.isDisabled).length}</div>
                <p className="text-[10px] text-muted-foreground mt-0.5">listed &amp; not disabled</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Disabled</CardTitle>
                <EyeOff className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent><div className="text-2xl font-bold text-red-600">{builders.filter(b => b.isDisabled).length}</div></CardContent>
            </Card>
          </div>

          {/* Status filter cards */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <p className="text-sm font-medium text-gray-600 uppercase tracking-wide">Filter by Status</p>
              {statusFilter && (
                <button
                  onClick={() => setStatusFilter(null)}
                  className="text-xs text-gray-400 hover:text-gray-700 underline underline-offset-2"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-3">
              {Object.entries(statusCounts)
                .sort((a, b) => b[1] - a[1])
                .map(([status, count]) => {
                  const isActive = statusFilter === status;
                  const colorMap: Record<string, string> = {
                    identified:   "border-gray-300 bg-gray-50 text-gray-700 hover:bg-gray-100",
                    submitted:    "border-blue-300 bg-blue-50 text-blue-700 hover:bg-blue-100",
                    active:       "border-green-300 bg-green-50 text-green-700 hover:bg-green-100",
                    verified:     "border-teal-300 bg-teal-50 text-teal-700 hover:bg-teal-100",
                    claimed:      "border-purple-300 bg-purple-50 text-purple-700 hover:bg-purple-100",
                    rejected:     "border-red-300 bg-red-50 text-red-700 hover:bg-red-100",
                    pending:      "border-yellow-300 bg-yellow-50 text-yellow-700 hover:bg-yellow-100",
                    unknown:      "border-stone-300 bg-stone-50 text-stone-600 hover:bg-stone-100",
                  };
                  const baseColor = colorMap[status] ?? "border-gray-300 bg-gray-50 text-gray-700 hover:bg-gray-100";
                  return (
                    <button
                      key={status}
                      onClick={() => setStatusFilter(isActive ? null : status)}
                      className={`
                        flex flex-col items-center px-5 py-3 rounded-lg border-2 transition-all cursor-pointer select-none
                        ${isActive
                          ? "ring-2 ring-offset-1 ring-gray-400 shadow-md scale-105 " + baseColor
                          : baseColor + " opacity-80"
                        }
                      `}
                    >
                      <span className="text-2xl font-bold leading-none">{count}</span>
                      <span className="text-[11px] font-semibold uppercase tracking-wider mt-1 capitalize">{status}</span>
                    </button>
                  );
                })}
            </div>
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
                />
                <Badge variant="outline">{filteredBuilders.length} of {builders.length} builders</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Table */}
          <Card>
            <CardHeader>
              <CardTitle>All Builders</CardTitle>
              <CardDescription>Click a builder's name to view full details, orders, and sales records.</CardDescription>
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
                          <button
                            className="text-left group"
                            onClick={() => setSelectedBuilderId(builder.id)}
                          >
                            <div className="font-medium text-primary underline-offset-2 group-hover:underline cursor-pointer">
                              {builder.businessName}
                            </div>
                            {builder.aliasName && (
                              <div className="text-xs text-muted-foreground mt-0.5 italic">
                                Public: "{builder.aliasName}"
                              </div>
                            )}
                            {builder.businessAddress && (
                              <div className="text-xs text-muted-foreground mt-0.5">{builder.businessAddress}</div>
                            )}
                            {!builder.listed && (
                              <Badge variant="outline" className="text-[10px] mt-1 text-stone-400">Not Listed</Badge>
                            )}
                          </button>
                        </TableCell>

                        <TableCell>
                          {builder.instagramUrl ? (
                            <a href={builder.instagramUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-pink-600 hover:text-pink-800 text-xs">
                              <Instagram className="h-3 w-3" />IG<ExternalLink className="h-2.5 w-2.5" />
                            </a>
                          ) : <span className="text-muted-foreground text-xs">—</span>}
                        </TableCell>

                        <TableCell>
                          {builder.facebookUrl ? (
                            <a href={builder.facebookUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-blue-600 hover:text-blue-800 text-xs">
                              <Chrome className="h-3 w-3" />FB<ExternalLink className="h-2.5 w-2.5" />
                            </a>
                          ) : <span className="text-muted-foreground text-xs">—</span>}
                        </TableCell>

                        <TableCell>
                          {builder.pinterestUrl ? (
                            <a href={builder.pinterestUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-red-500 hover:text-red-700 text-xs">
                              <ExternalLink className="h-3 w-3" />Pin<ExternalLink className="h-2.5 w-2.5" />
                            </a>
                          ) : <span className="text-muted-foreground text-xs">—</span>}
                        </TableCell>

                        <TableCell>
                          {builder.tiktokUrl ? (
                            <a href={builder.tiktokUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-gray-700 hover:text-gray-900 text-xs">
                              <Zap className="h-3 w-3" />TT<ExternalLink className="h-2.5 w-2.5" />
                            </a>
                          ) : <span className="text-muted-foreground text-xs">—</span>}
                        </TableCell>

                        <TableCell>
                          <div className="flex flex-col gap-1">
                            <Badge variant={builder.verified ? "default" : "secondary"}>
                              {builder.verified ? <><CheckCircle className="h-3 w-3 mr-1" />Verified</> : <><XCircle className="h-3 w-3 mr-1" />Unverified</>}
                            </Badge>
                            <Badge variant={builder.maturity === 'Master' ? 'default' : 'outline'} className="text-xs">{builder.maturity}</Badge>
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="flex flex-col gap-2">
                            <div className="flex items-center space-x-2">
                              <Switch checked={!!builder.listed} onCheckedChange={() => handleToggleListed(builder)} disabled={updateBuilderMutation.isPending} />
                              <Label className="text-xs">Listed</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Switch checked={builder.verified} onCheckedChange={() => handleToggleVerification(builder)} disabled={updateBuilderMutation.isPending} />
                              <Label className="text-xs">Verified</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Switch checked={builder.isActive} onCheckedChange={() => handleToggleActive(builder)} disabled={updateBuilderMutation.isPending} />
                              <Label className="text-xs">Active</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Switch checked={!builder.isDisabled} onCheckedChange={() => handleToggleDisabled(builder)} disabled={updateBuilderMutation.isPending} />
                              <Label className="text-xs">Enabled</Label>
                            </div>
                          </div>
                        </TableCell>

                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button variant="outline" size="sm" onClick={() => setEditingBuilder(builder)}>
                              <Edit className="h-3 w-3" />
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => handleDeleteBuilder(builder.id)} disabled={deleteBuilderMutation.isPending}>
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
                    <Button onClick={() => setShowAddDialog(true)}>
                      <Plus className="h-4 w-4 mr-2" />Add First Builder
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Builder detail drawer */}
        <BuilderDetailDrawer
          builderId={selectedBuilderId}
          open={selectedBuilderId !== null}
          onClose={() => setSelectedBuilderId(null)}
        />

        {/* Disable reason dialog */}
        <Dialog open={!!disableDialog.builder} onOpenChange={(v) => { if (!v) setDisableDialog({ builder: null, reason: '', notes: '' }); }}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Disable Builder</DialogTitle>
              <DialogDescription>
                Select a reason for disabling <strong>{disableDialog.builder?.businessName}</strong>. This will be logged with a timestamp.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label>Reason *</Label>
                <Select value={disableDialog.reason} onValueChange={(v) => setDisableDialog(d => ({ ...d, reason: v }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a reason…" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Violation of terms of service">Violation of terms of service</SelectItem>
                    <SelectItem value="Fraudulent or deceptive activity">Fraudulent or deceptive activity</SelectItem>
                    <SelectItem value="Repeated customer complaints">Repeated customer complaints</SelectItem>
                    <SelectItem value="Identity verification failed">Identity verification failed</SelectItem>
                    <SelectItem value="Payment dispute unresolved">Payment dispute unresolved</SelectItem>
                    <SelectItem value="Inactivity (90+ days)">Inactivity (90+ days)</SelectItem>
                    <SelectItem value="Duplicate account detected">Duplicate account detected</SelectItem>
                    <SelectItem value="Platform abuse or spam">Platform abuse or spam</SelectItem>
                    <SelectItem value="Safety concern reported">Safety concern reported</SelectItem>
                    <SelectItem value="Account under investigation">Account under investigation</SelectItem>
                    <SelectItem value="Builder opt-out (requested removal)">Builder opt-out (requested removal)</SelectItem>
                    <SelectItem value="Administrative hold">Administrative hold</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Additional notes <span className="text-gray-400 font-normal">(optional)</span></Label>
                <Textarea
                  placeholder="Any extra context for internal records…"
                  value={disableDialog.notes}
                  onChange={(e) => setDisableDialog(d => ({ ...d, notes: e.target.value }))}
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDisableDialog({ builder: null, reason: '', notes: '' })}>Cancel</Button>
              <Button variant="destructive" onClick={confirmDisable} disabled={!disableDialog.reason || updateBuilderMutation.isPending}>
                {updateBuilderMutation.isPending ? "Disabling…" : "Disable Builder"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminRouteGuard>
  );
}
