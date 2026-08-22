import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip as UITooltip, TooltipContent as UITooltipContent, TooltipTrigger as UITooltipTrigger } from "@/components/ui/tooltip";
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
  Phone,
  UserCheck,
  AlertCircle,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Settings2,
  Save,
  X,
  Check,
  Columns3,
  Link,
  Info,
  Sparkles,
  Bot,
  Download,
  Upload,
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { AdminRouteGuard } from "@/components/admin/admin-route-guard";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";

interface Builder {
  id: number;
  businessName: string;
  aliasName?: string;
  listed: boolean;
  location: string;
  zipCode: string;
  region?: string;
  bio?: string;
  specialties: string[];
  websiteUrl?: string;
  instagramUrl?: string;
  facebookUrl?: string;
  pinterestUrl?: string;
  tiktokUrl?: string;
  etsyUrl?: string;
  furnitureCategories?: string[];
  builderCapabilities?: string[];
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
  adminContactedAt?: string;
  optedIn?: boolean;
  optedInAt?: string;
  builderMessagedAt?: string;
  sourceStatus?: string;
  lastReviewDate?: string;
  estimatedLeadTimeWeeks?: number | null;
  lastReviewComments?: string;
  lastAgentReview?: string;
  agentNotes?: string;
  yearsExperience?: number | null;
  totalPiecesMade?: number | null;
  nearestCity?: string | null;
  latitude?: string | null;
  longitude?: string | null;
  verificationIdentityStatus?: string | null;
  verificationWorkSamplesStatus?: string | null;
  verificationReferencesStatus?: string | null;
  verificationInsuranceStatus?: string | null;
  verificationLicenseStatus?: string | null;
  verificationInsuranceLabel?: string | null;
  verificationLicenseLabel?: string | null;
  verificationReviewedAt?: string | null;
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
  changeLog?: {
    id: number;
    changedAt: string;
    changedByType: string;
    changedById: string;
    fieldName: string;
    oldValue: string | null;
    newValue: string | null;
  }[];
  pendingChanges?: {
    id: number;
    fieldName: string;
    currentValue: string | null;
    proposedValue: string | null;
    submittedAt: string;
    status: string;
    reviewNotes?: string;
  }[];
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

interface PendingChange {
  id: number;
  fieldName: string;
  currentValue: string | null;
  proposedValue: string | null;
  submittedAt: string;
  status: string;
  reviewNotes?: string;
}

interface GlobalPendingChange extends PendingChange {
  builderId: number;
  businessName: string;
  location: string;
}

function PendingChangeCard({ change, builderId, detailQueryKey }: { change: PendingChange; builderId: number; detailQueryKey?: any[] }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const approveMutation = useMutation({
    mutationFn: () => apiRequest('POST', `/api/admin/builder-pending-changes/${change.id}/approve`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/builder-pending-changes'] });
      if (detailQueryKey) queryClient.invalidateQueries({ queryKey: detailQueryKey });
      toast({ title: "Change approved and applied" });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: () => apiRequest('POST', `/api/admin/builder-pending-changes/${change.id}/reject`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/builder-pending-changes'] });
      if (detailQueryKey) queryClient.invalidateQueries({ queryKey: detailQueryKey });
      toast({ title: "Change rejected" });
    },
  });

  return (
    <div className="border rounded-lg p-4 bg-white text-sm space-y-2">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="font-medium text-gray-800 capitalize">{change.fieldName.replace(/_/g, " ")}</span>
          <span className="ml-2 text-[10px] text-gray-400">{fmtDate(change.submittedAt)}</span>
        </div>
        <div className="flex gap-1.5 flex-shrink-0">
          <Button size="sm" variant="outline" className="h-7 text-xs border-green-300 text-green-700 hover:bg-green-50"
            onClick={() => approveMutation.mutate()} disabled={approveMutation.isPending || rejectMutation.isPending}>
            <CheckCircle className="h-3 w-3 mr-1" />Approve
          </Button>
          <Button size="sm" variant="outline" className="h-7 text-xs border-red-300 text-red-700 hover:bg-red-50"
            onClick={() => rejectMutation.mutate()} disabled={approveMutation.isPending || rejectMutation.isPending}>
            <XCircle className="h-3 w-3 mr-1" />Reject
          </Button>
        </div>
      </div>
      <div className="flex items-center gap-2 text-xs">
        <span className="text-gray-500">Current:</span>
        <span className="bg-gray-100 px-2 py-0.5 rounded text-gray-700 max-w-[200px] truncate">{change.currentValue ?? "—"}</span>
        <span className="text-gray-400">→</span>
        <span className="text-gray-500">Proposed:</span>
        <span className="bg-amber-50 border border-amber-200 px-2 py-0.5 rounded text-amber-800 max-w-[200px] truncate">{change.proposedValue ?? "—"}</span>
      </div>
    </div>
  );
}

function BuilderDetailDrawer({ builderId, open, onClose }: { builderId: number | null; open: boolean; onClose: () => void }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery<BuilderDetail>({
    queryKey: ['/api/admin/builders', builderId],
    enabled: open && builderId !== null,
  });

  const contactMutation = useMutation({
    mutationFn: () => apiRequest('POST', `/api/admin/builders/${builderId}/mark-contacted`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/builders', builderId] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/builders'] });
      toast({ title: "Marked as contacted" });
    },
  });

  const optInMutation = useMutation({
    mutationFn: (optedIn: boolean) => apiRequest('POST', `/api/admin/builders/${builderId}/mark-opted-in`, { optedIn }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/builders', builderId] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/builders'] });
      toast({ title: "Opt-in status updated" });
    },
  });

  const verificationMutation = useMutation({
    mutationFn: (updates: Record<string, string | null>) =>
      apiRequest('PUT', `/api/admin/builders/${builderId}`, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/builders', builderId] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/builders'] });
      toast({ title: "Verification evidence updated" });
    },
    onError: () => toast({ title: "Could not update verification evidence", variant: "destructive" }),
  });

  const b = data?.builder;
  const stats = data?.stats;
  const orders = data?.orders ?? [];
  const quotes = data?.quotes ?? [];
  const changeLog = data?.changeLog ?? [];
  const pendingChanges = data?.pendingChanges ?? [];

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
                    {b.optedIn && <Badge className="bg-teal-600 text-white">Opted In</Badge>}
                    {b.adminContactedAt && <Badge className="bg-blue-600 text-white">Contacted</Badge>}
                    {b.isDisabled && <Badge className="bg-red-600 text-white">Disabled</Badge>}
                    {!b.isActive && <Badge className="bg-orange-600 text-white">Inactive</Badge>}
                  </div>
                </div>
                <div className="flex flex-col gap-2 items-end">
                  <a href={`/builder/${b.id}`} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="sm" className="text-white border-gray-600 hover:bg-gray-700 bg-transparent">
                      <ExternalLink className="h-3.5 w-3.5 mr-1" />Profile
                    </Button>
                  </a>
                  <div className="flex gap-1.5">
                    <Button
                      variant="outline" size="sm"
                      className={`text-xs border-gray-600 hover:bg-gray-700 bg-transparent ${b.adminContactedAt ? "text-blue-300" : "text-white"}`}
                      onClick={() => contactMutation.mutate()}
                      disabled={contactMutation.isPending}
                    >
                      <Phone className="h-3 w-3 mr-1" />
                      {b.adminContactedAt ? "Re-contact" : "Mark Contacted"}
                    </Button>
                    <Button
                      variant="outline" size="sm"
                      className={`text-xs border-gray-600 hover:bg-gray-700 bg-transparent ${b.optedIn ? "text-teal-300" : "text-white"}`}
                      onClick={() => optInMutation.mutate(!b.optedIn)}
                      disabled={optInMutation.isPending}
                    >
                      <UserCheck className="h-3 w-3 mr-1" />
                      {b.optedIn ? "Remove Opt-in" : "Mark Opted In"}
                    </Button>
                  </div>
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
              <TabsList className="mx-6 mt-4 w-auto justify-start flex-wrap gap-y-1">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="tracking">Tracking</TabsTrigger>
                <TabsTrigger value="orders">Orders ({orders.length})</TabsTrigger>
                <TabsTrigger value="quotes">Quotes ({quotes.length})</TabsTrigger>
                <TabsTrigger value="activity">Activity ({changeLog.length})</TabsTrigger>
                {pendingChanges.length > 0 && (
                  <TabsTrigger value="pending" className="relative">
                    Pending
                    <span className="ml-1.5 inline-flex items-center justify-center w-4 h-4 text-[10px] font-bold bg-amber-500 text-white rounded-full">{pendingChanges.length}</span>
                  </TabsTrigger>
                )}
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

                <div className="rounded-xl border border-blue-100 bg-blue-50/40 p-4 space-y-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-blue-800">Buyer-facing verification evidence</p>
                    <p className="text-xs text-blue-700 mt-1">
                      Only mark an item reviewed after checking its source. This information is displayed on the public builder profile.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      ["Identity", "verificationIdentityStatus"],
                      ["Work samples", "verificationWorkSamplesStatus"],
                      ["Customer references", "verificationReferencesStatus"],
                      ["Liability insurance", "verificationInsuranceStatus"],
                      ["License", "verificationLicenseStatus"],
                    ].map(([label, key]) => (
                      <div key={key} className="space-y-1.5">
                        <Label className="text-xs">{label}</Label>
                        <Select
                          value={(b as any)[key] || "not_provided"}
                          onValueChange={(value) => verificationMutation.mutate({ [key]: value })}
                          disabled={verificationMutation.isPending}
                        >
                          <SelectTrigger className="h-8 bg-white text-xs"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="not_provided">Not provided</SelectItem>
                            <SelectItem value="pending">In review</SelectItem>
                            <SelectItem value="verified">Reviewed</SelectItem>
                            <SelectItem value="rejected">Not approved</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label className="text-xs">Insurance detail <span className="text-gray-400 font-normal">(optional)</span></Label>
                      <Input
                        key={`insurance-${b.id}-${b.verificationInsuranceLabel ?? ""}`}
                        defaultValue={b.verificationInsuranceLabel ?? ""}
                        placeholder="e.g. General liability on file"
                        className="h-8 bg-white text-xs"
                        onBlur={(event) => {
                          const value = event.currentTarget.value.trim();
                          if (value !== (b.verificationInsuranceLabel ?? "")) {
                            verificationMutation.mutate({ verificationInsuranceLabel: value || null });
                          }
                        }}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">License detail <span className="text-gray-400 font-normal">(optional)</span></Label>
                      <Input
                        key={`license-${b.id}-${b.verificationLicenseLabel ?? ""}`}
                        defaultValue={b.verificationLicenseLabel ?? ""}
                        placeholder="e.g. CA C-6 license on file"
                        className="h-8 bg-white text-xs"
                        onBlur={(event) => {
                          const value = event.currentTarget.value.trim();
                          if (value !== (b.verificationLicenseLabel ?? "")) {
                            verificationMutation.mutate({ verificationLicenseLabel: value || null });
                          }
                        }}
                      />
                    </div>
                  </div>
                  {b.verificationReviewedAt && (
                    <p className="text-[11px] text-blue-700">Last evidence review: {fmtDate(b.verificationReviewedAt)}</p>
                  )}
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

              {/* Tracking tab */}
              <TabsContent value="tracking" className="px-6 pb-8 space-y-4 mt-4">
                <div className="bg-gray-50 rounded-xl border divide-y text-sm">
                  <div className="flex items-center justify-between px-4 py-3">
                    <span className="text-gray-500 font-medium">Record added</span>
                    <span className="text-gray-900">{fmtDate(b.createdAt)}</span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-3">
                    <span className="text-gray-500 font-medium">Source status</span>
                    <span className="text-gray-900">{b.sourceStatus ?? "—"}</span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-3">
                    <span className="text-gray-500 font-medium">Admin contacted</span>
                    <span className={b.adminContactedAt ? "text-blue-700 font-medium" : "text-gray-400"}>
                      {b.adminContactedAt ? fmtDate(b.adminContactedAt) : "Not yet"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-3">
                    <span className="text-gray-500 font-medium">Opted in</span>
                    <span className={b.optedIn ? "text-teal-700 font-medium" : "text-gray-400"}>
                      {b.optedIn ? `Yes${b.optedInAt ? ` · ${fmtDate(b.optedInAt)}` : ""}` : "No"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-3">
                    <span className="text-gray-500 font-medium">Builder messaged</span>
                    <span className={b.builderMessagedAt ? "text-purple-700 font-medium" : "text-gray-400"}>
                      {b.builderMessagedAt ? fmtDate(b.builderMessagedAt) : "Not yet"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-3">
                    <span className="text-gray-500 font-medium">Listed on platform</span>
                    <span className={b.listed ? "text-green-700 font-medium" : "text-gray-400"}>
                      {b.listed ? "Yes" : "No"}
                    </span>
                  </div>
                </div>

                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-amber-800">
                  <p className="font-semibold mb-1">About "Verified" builders</p>
                  <p className="text-xs leading-relaxed">
                    The 84 builders with "Verified" source status came from imported records where <code className="bg-amber-100 px-1 rounded">source_status</code> was <em>Verified</em> or <em>Confirmed</em>. This means they were pre-qualified in the original dataset, not admin-verified through this platform. They show on the map as "not yet listed" until they opt in and are promoted to listed status.
                  </p>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline" size="sm"
                    className={`text-xs ${b.adminContactedAt ? "border-blue-300 text-blue-700" : ""}`}
                    onClick={() => contactMutation.mutate()}
                    disabled={contactMutation.isPending}
                  >
                    <Phone className="h-3 w-3 mr-1" />
                    {b.adminContactedAt ? "Update Contact Date" : "Mark Contacted"}
                  </Button>
                  <Button
                    variant="outline" size="sm"
                    className={`text-xs ${b.optedIn ? "border-teal-300 text-teal-700" : ""}`}
                    onClick={() => optInMutation.mutate(!b.optedIn)}
                    disabled={optInMutation.isPending}
                  >
                    <UserCheck className="h-3 w-3 mr-1" />
                    {b.optedIn ? "Remove Opt-in" : "Mark Opted In"}
                  </Button>
                </div>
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

              {/* Activity / change log tab */}
              <TabsContent value="activity" className="px-6 pb-8 mt-4">
                {changeLog.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">
                    <Clock className="h-10 w-10 mx-auto mb-3 opacity-40" />
                    <p className="text-sm">No changes recorded yet.</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {changeLog.map((entry) => (
                      <div key={entry.id} className="border rounded-lg px-4 py-3 bg-white text-sm">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <span className="font-medium text-gray-800">{entry.fieldName.replace(/_/g, " ")}</span>
                            <span className="text-gray-400 mx-1.5">·</span>
                            <span className="text-gray-500">by {entry.changedByType === 'admin' ? `admin (${entry.changedById})` : 'builder'}</span>
                          </div>
                          <span className="text-[11px] text-gray-400 flex-shrink-0">{fmtDate(entry.changedAt)}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-1.5 text-xs">
                          {entry.oldValue !== null && (
                            <span className="bg-red-50 text-red-700 px-2 py-0.5 rounded line-through">{entry.oldValue}</span>
                          )}
                          {entry.oldValue !== null && <span className="text-gray-400">→</span>}
                          <span className="bg-green-50 text-green-700 px-2 py-0.5 rounded">{entry.newValue ?? "—"}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>

              {/* Pending changes tab */}
              {pendingChanges.length > 0 && (
                <TabsContent value="pending" className="px-6 pb-8 mt-4 space-y-3">
                  {pendingChanges.map((pc) => (
                    <PendingChangeCard key={pc.id} change={pc} builderId={builderId!} detailQueryKey={['/api/admin/builders', builderId]} />
                  ))}
                </TabsContent>
              )}
            </Tabs>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

// ── Column definitions ────────────────────────────────────────────────────────
interface ColMeta { def: string; public: string; usage: string; }
interface ColDef {
  key: string;
  label: string;
  defaultOn: boolean;
  type: 'text' | 'url' | 'number' | 'textarea' | 'select' | 'boolean' | 'readonly-boolean' | 'computed' | 'date' | 'specialties' | 'categories';
  sortable?: boolean;
  options?: string[];
  meta: ColMeta;
}

const COL_DEFS: ColDef[] = [
  { key: 'businessName', label: 'Business Name', defaultOn: true, type: 'text', sortable: true,
    meta: { def: "The builder's official registered business or company name.", public: "Profile page header, marketplace listings, map pin labels, search results, and home page builder cards.", usage: "Primary identifier across the entire site. Used as the display name in all buyer-facing views and in all internal admin views." } },

  { key: 'aliasName', label: 'Alias Name', defaultOn: true, type: 'text',
    meta: { def: "A shorter or more personal public-facing display name the builder prefers to go by.", public: "Shown instead of Business Name on the public profile if set. Also used in builder cards and search result snippets.", usage: "Lets builders brand themselves with a personal name (e.g. 'Mike's Workshop') while keeping their LLC name in Business Name." } },

  { key: 'location', label: 'City / State', defaultOn: true, type: 'text', sortable: true,
    meta: { def: "The city and state where the builder is based (e.g. 'Portland, OR').", public: "Shown on the public profile, map pin tooltip, builder cards on the browse page, and search filter results.", usage: "Used for geographic filtering on the browse page, map clustering, and buyer proximity searches." } },

  { key: 'zipCode', label: 'ZIP', defaultOn: true, type: 'text',
    meta: { def: "The builder's primary ZIP code.", public: "Not shown directly but used to place the builder pin on the interactive map.", usage: "Drives the map location pin, radius-based search matching, and distance calculations shown to buyers." } },

  { key: 'region', label: 'Region', defaultOn: true, type: 'select', sortable: true,
    options: ['Northeast','Southeast','Midwest','West Coast','Southwest'],
    meta: { def: "The broad geographic region the builder is based in.", public: "Admin-only. Not shown publicly.", usage: "Used for regional filtering in the admin table and future regional matching logic." } },

  { key: 'nearestCity', label: 'Nearest City', defaultOn: true, type: 'text', sortable: true,
    meta: { def: "The nearest major US city within a 100-mile radius of the builder's ZIP code or coordinates.", public: "May be used to describe the builder's general metro area to buyers.", usage: "Finer-grained than Region — lets buyers and admins group builders by metro area (e.g. 'Nashville' or 'Boston')." } },

  { key: 'onMap', label: 'On Map', defaultOn: true, type: 'readonly-boolean', sortable: true,
    meta: { def: "Read-only. True when the builder has valid geocoded coordinates (latitude & longitude both present and non-zero). Builders without coordinates are invisible on the public map regardless of status.", public: "Indirectly public — only builders where this is true appear as pins on the map.", usage: "Use 'Enrich Nearest City' to geocode missing builders and set this to true. Once coordinates are written, the builder appears on the map on next load." } },

  { key: 'status', label: 'Status', defaultOn: true, type: 'select', sortable: true,
    options: ['identified','valid','rejected','agent_valid','agent_rejected'],
    meta: { def: "Internal pipeline stage tracking where this builder is in the onboarding process.", public: "Not shown publicly. 'Verified' status may surface as a trust badge on the profile.", usage: "Drives admin workflow views, outreach sequencing, and reporting dashboards. Determines which builders appear in the pipeline funnel chart." } },

  { key: 'maturity', label: 'Maturity', defaultOn: true, type: 'select',
    options: ['Hobbyist','Emerging','Professional','Established','Master'],
    meta: { def: "Hobbyist: under ~3 years, side-project scale. Emerging: ~3–7 years, growing but still simple/moderate work. Professional: ~7–12 years, consistent skilled output, full-time business. Established: ~12–20 years, large body of advanced work, strong reputation. Master: 20+ years, or major recognition regardless of age (awards, museum collections, notable apprenticeships, industry press).", public: "Displayed as a badge on the public profile page and in search result cards.", usage: "Used in the browse-builders filter sidebar, search ranking, and the admin maturity bar chart." } },

  { key: 'verified', label: 'Verified', defaultOn: true, type: 'boolean',
    meta: { def: "Whether an admin has manually verified this builder's credentials and quality.", public: "Shown as a 'Verified' checkmark badge on the public profile and in search result cards.", usage: "Boosts the builder's search ranking. Buyers can filter to show only verified builders." } },

  { key: 'listed', label: 'Listed', defaultOn: true, type: 'boolean',
    meta: { def: "Whether this builder is publicly visible in search and browse results.", public: "Unlisted builders are completely hidden from all public browse, search, and map views.", usage: "Toggle to temporarily hide a builder without deleting them — used during onboarding review or if they request a pause." } },

  { key: 'isActive', label: 'Active', defaultOn: false, type: 'boolean',
    meta: { def: "Whether the builder's account is currently in active operation.", public: "Inactive builders are hidden from search results. Their direct profile URL still resolves.", usage: "Distinct from 'Listed' — active/inactive tracks whether the builder is operationally open for orders, not just visibility." } },

  { key: 'optedIn', label: 'Opted In', defaultOn: false, type: 'boolean',
    meta: { def: "Whether the builder has formally opted into the Built In By For platform and its terms.", public: "Not shown publicly.", usage: "Used to gate outreach email sends, filter builders eligible for platform features, and track consent for marketing." } },

  { key: 'websiteUrl', label: 'Website', defaultOn: true, type: 'url',
    meta: { def: "The builder's personal or business website URL.", public: "Shown as a clickable 'Website' link icon on the public profile page.", usage: "Contributes to the Quality score (+2 pts). Gives buyers an external reference for the builder's work and credibility." } },

  { key: 'instagramUrl', label: 'Instagram', defaultOn: true, type: 'url',
    meta: { def: "The builder's Instagram profile URL.", public: "Shown as an Instagram icon link on the public profile page.", usage: "Contributes to Quality score (+2 pts). Instagram is the highest-signal social proof for furniture builders — buyers frequently check it." } },

  { key: 'facebookUrl', label: 'Facebook', defaultOn: false, type: 'url',
    meta: { def: "The builder's Facebook page URL.", public: "Shown as a Facebook icon link on the public profile page.", usage: "Contributes to Quality score (+1 pt). Useful for builders with local community pages or marketplace presence." } },

  { key: 'pinterestUrl', label: 'Pinterest', defaultOn: false, type: 'url',
    meta: { def: "The builder's Pinterest profile URL.", public: "Shown as a Pinterest icon link on the public profile page.", usage: "Contributes to Quality score (+1 pt). Pinterest boards are a strong portfolio signal for design-forward furniture makers." } },

  { key: 'tiktokUrl', label: 'TikTok', defaultOn: false, type: 'url',
    meta: { def: "The builder's TikTok profile URL.", public: "Shown as a TikTok icon link on the public profile page.", usage: "Contributes to Quality score (+1 pt). Increasingly important for builders who document their craft process." } },

  { key: 'etsyUrl', label: 'Etsy Shop', defaultOn: false, type: 'url',
    meta: { def: "The builder's Etsy shop URL.", public: "Admin-only. Not shown publicly on the site.", usage: "Tracked internally to identify builders who already sell online and assess their product range, pricing, and customer feedback before outreach." } },

  { key: 'furnitureCategories', label: 'Builds', defaultOn: true, type: 'categories',
    options: ['Dining Tables','Coffee Tables','Desks','Bedroom','Shelving','Storage','Seating','Outdoor'],
    meta: { def: "The furniture categories this builder will take orders for. Uses the same taxonomy as the homepage map filters so admin table filters and public map filters stay in sync.", public: "Admin-only. Used internally to match builders to incoming orders.", usage: "Drives builder-to-order matching. When a buyer selects a category (e.g. Dining Tables), only builders with that category are surfaced as matches. Same options as the public map filter chips." } },

  { key: 'builderCapabilities', label: 'Capabilities', defaultOn: true, type: 'categories',
    options: ['Has Showroom','Has Inventory','Takes Custom Orders'],
    meta: { def: "Operational capabilities this builder offers: whether they have a physical showroom, carry existing inventory buyers can purchase, and/or accept fully custom build orders.", public: "Admin-only. Not shown publicly yet.", usage: "Used to filter and match builders to buyer intent. A buyer browsing in-stock pieces is matched to builders with inventory; a buyer requesting custom work is matched to those who take custom orders." } },

  { key: 'specialties', label: 'Specialties', defaultOn: false, type: 'specialties',
    meta: { def: "A list of furniture types or styles this builder specializes in (e.g. dining tables, live edge, mid-century).", public: "Displayed as tags on the public profile page and in search result cards.", usage: "Powers keyword search matching. Buyers searching for a specific furniture type are matched to builders with that specialty. Contributes to Quality score (+2 pts)." } },

  { key: 'bio', label: 'Bio', defaultOn: false, type: 'textarea',
    meta: { def: "A short written description of the builder, their craft, and their style.", public: "Shown prominently on the public profile page below the builder's name.", usage: "Core of the public profile. Buyers read this to evaluate the builder's personality and approach. Contributes to Quality score (up to +2 pts based on length)." } },

  { key: 'yearsExperience', label: 'Yrs Experience', defaultOn: true, type: 'number',
    meta: { def: "How many years this builder has been doing woodworking/furniture-making. Must be a whole number ≥ 0. Used together with Maturity to calibrate experience level.", public: "May appear on the public profile as part of the builder's story.", usage: "Informs Maturity assignment. Hobbyist <3, Emerging 3–7, Professional 7–12, Established 12–20, Master 20+." } },

  { key: 'totalPiecesMade', label: 'Pieces Made', defaultOn: true, type: 'number',
    meta: { def: "Approximate total number of pieces (furniture items) this builder has completed across their career. Must be a whole number ≥ 0.", public: "May appear on the public profile as a credibility signal.", usage: "Helps calibrate Maturity and gives buyers a sense of the builder's output volume." } },

  { key: 'foundedYear', label: 'Founded', defaultOn: false, type: 'number',
    meta: { def: "The year the builder started their woodworking business.", public: "Shown on the public profile as 'Est. [year]'.", usage: "Communicates experience longevity to buyers. Contributes to Quality score (+1 pt)." } },

  { key: 'businessAddress', label: 'Address', defaultOn: false, type: 'text',
    meta: { def: "The physical street address of the builder's workshop or showroom.", public: "Shown on the public profile for builders who want in-person visits.", usage: "Contributes to Quality score (+1 pt). Helps buyers planning local pickups or showroom visits." } },

  { key: 'sourceStatus', label: 'Source Status', defaultOn: false, type: 'text',
    meta: { def: "How and where this builder was originally discovered or sourced (e.g. 'Instagram scrape', 'referral', 'self-signup').", public: "Admin-only. Never shown publicly.", usage: "Used internally to track lead source quality and prioritize outreach batches." } },

  { key: 'adminNotes', label: 'Admin Notes', defaultOn: false, type: 'textarea',
    meta: { def: "Free-form internal notes about this builder written by the admin team.", public: "Admin-only. Never shown publicly.", usage: "Used for ad-hoc notes about conversations, concerns, or context that doesn't fit a structured field." } },

  { key: 'estimatedLeadTimeWeeks', label: 'Lead Time (wks)', defaultOn: true, type: 'number',
    meta: { def: "The builder's typical estimated lead time in weeks — how long from order confirmation to delivery.", public: "Shown on the builder's public profile page and in search result cards to help buyers set expectations.", usage: "Helps buyers filter and compare builders by availability. Also pre-fills the lead time field when a builder submits a quote." } },

  { key: 'lastReviewDate', label: 'Last Review Date', defaultOn: true, type: 'text',
    meta: { def: "The date an admin last reviewed and assessed this builder's profile and status.", public: "Admin-only. Never shown publicly.", usage: "Helps the team track which builders are due for a check-in and prioritize outreach queues." } },

  { key: 'lastReviewComments', label: 'Last Review Comments', defaultOn: true, type: 'textarea',
    meta: { def: "Notes and observations recorded during the most recent admin review of this builder.", public: "Admin-only. Never shown publicly.", usage: "Provides context for the next admin who reviews this builder, capturing current impressions and action items." } },

  { key: 'lastAgentReview', label: 'Agent Review', defaultOn: true, type: 'date',
    meta: { def: "The last date the AI agent autonomously reviewed this builder's web presence.", public: "Admin-only. Never shown publicly.", usage: "Shows which builders the agent has already processed. Blank = not yet reviewed." } },

  { key: 'agentNotes', label: 'Agent Notes', defaultOn: false, type: 'textarea',
    meta: { def: "Detailed notes written by the AI agent describing what it found when researching this builder.", public: "Admin-only. Never shown publicly.", usage: "Full research log: which URLs were checked, what was scraped, and why a status decision was made." } },

  { key: 'quality', label: 'Quality', defaultOn: true, type: 'computed', sortable: true,
    meta: { def: "A computed completeness score (0–16) based on how many profile fields are filled in.", public: "Not shown as a number publicly. Higher-quality profiles are ranked higher in search results.", usage: "Used to prioritize builders in search results and to identify builders whose profiles need enrichment. Recomputed live from current field values." } },

  { key: 'createdAt', label: 'Added', defaultOn: false, type: 'date',
    meta: { def: "The date this builder record was first created in the system.", public: "Admin-only. Never shown publicly.", usage: "Used for reporting on new builder acquisition over time and for auditing record age." } },
];

const DEFAULT_VISIBLE = new Set(COL_DEFS.filter(c => c.defaultOn).map(c => c.key));

export default function AdminBuilders() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [activeFilters, setActiveFilters] = useState<{key: string; value: string}[]>([]);
  const [addFilterField, setAddFilterField] = useState<string>('');
  const [addFilterValue, setAddFilterValue] = useState<string>('');
  const [showCharts, setShowCharts] = useState(false);
  const [sortField, setSortField] = useState<string>('quality');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [visibleCols, setVisibleCols] = useState<Set<string>>(DEFAULT_VISIBLE);
  const [pendingEdits, setPendingEdits] = useState<Record<number, Partial<Builder>>>({});
  const [editingCell, setEditingCell] = useState<{ rowId: number; field: string } | null>(null);
  const [enrichingRows, setEnrichingRows] = useState<Set<number>>(new Set());
  const [agentRunningRows, setAgentRunningRows] = useState<Set<number>>(new Set());
  const [agentBatchRunning, setAgentBatchRunning] = useState(false);
  const [selectedRows, setSelectedRows] = useState<Set<number>>(new Set());
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [importParsed, setImportParsed] = useState<Record<string, string>[]>([]);
  const [importDiff, setImportDiff] = useState<{ builderId: number; builderName: string; field: string; label: string; currentVal: string; newVal: string }[]>([]);
  const [importRunning, setImportRunning] = useState(false);
  const [importResult, setImportResult] = useState<{ updated: number; failed: number; errors: string[] } | null>(null);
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

  const { data: pendingChangesData } = useQuery({
    queryKey: ['/api/admin/builder-pending-changes'],
    refetchInterval: 60000,
  });

  const builders: Builder[] = (buildersData as any)?.builders || [];
  const globalPendingChanges: GlobalPendingChange[] = (pendingChangesData as any)?.changes || [];

  // Derive status counts from live data
  const statusCounts = builders.reduce<Record<string, number>>((acc, b) => {
    const s = b.status || 'unknown';
    acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {});

  // Unique cities for city filter
  const uniqueCities = useMemo(() => {
    const cities = new Set<string>();
    builders.forEach(b => {
      const city = (b.location || '').split(',')[0].trim();
      if (city) cities.add(city);
    });
    return Array.from(cities).sort();
  }, [builders]);

  function matchesActiveFilter(builder: Builder, f: { key: string; value: string }): boolean {
    const col = COL_DEFS.find(c => c.key === f.key);
    if (!col) return true;
    if (col.type === 'readonly-boolean') {
      const onMap = !!(builder.latitude && builder.longitude &&
        parseFloat(builder.latitude) !== 0 && parseFloat(builder.longitude) !== 0);
      return f.value === 'yes' ? onMap : !onMap;
    }
    if (col.type === 'boolean') {
      const val = !!((builder as any)[f.key]);
      return f.value === 'yes' ? val : !val;
    }
    if (col.type === 'specialties' || col.type === 'categories') {
      const arr: string[] = Array.isArray((builder as any)[f.key]) ? (builder as any)[f.key] : [];
      return f.value === '' || arr.some(s => (s || '').toLowerCase().includes(f.value.toLowerCase()));
    }
    const raw = (builder as any)[f.key];
    return String(raw ?? '').toLowerCase().includes(f.value.toLowerCase());
  }

  const filteredBuilders = builders.filter(builder => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = !term || (
      (builder.businessName || '').toLowerCase().includes(term) ||
      (builder.location || '').toLowerCase().includes(term) ||
      (builder.zipCode || '').includes(searchTerm) ||
      (builder.nearestCity || '').toLowerCase().includes(term) ||
      (builder.region || '').toLowerCase().includes(term) ||
      (Array.isArray(builder.specialties) ? builder.specialties : []).some(s => (s || '').toLowerCase().includes(term))
    );
    const matchesStatus = statusFilter === null || (builder.status || 'unknown') === statusFilter;
    const matchesAll = activeFilters.every(f => matchesActiveFilter(builder, f));
    return matchesSearch && matchesStatus && matchesAll;
  });

  // Quality score — count of filled informational fields (max ~14)
  function computeQuality(b: Builder): number {
    let score = 0;
    if (b.bio && b.bio.trim().length > 20) score += 2;
    else if (b.bio && b.bio.trim().length > 0) score += 1;
    if (Array.isArray(b.specialties) && b.specialties.length > 0) score += 2;
    if (b.instagramUrl) score += 2;   // high signal
    if (b.websiteUrl) score += 2;
    if (b.facebookUrl) score += 1;
    if (b.pinterestUrl) score += 1;
    if (b.tiktokUrl) score += 1;
    if (b.foundedYear) score += 1;
    if (b.businessAddress) score += 1;
    if (b.aliasName) score += 1;
    if (b.location && b.location.trim()) score += 1;
    if (b.zipCode && b.zipCode.trim()) score += 1;
    return score;
  }

  const MAX_QUALITY = 16;

  const sortedBuilders = useMemo(() => {
    const copy = [...filteredBuilders];
    copy.sort((a, b) => {
      let cmp = 0;
      if (sortField === 'quality') {
        cmp = computeQuality(a) - computeQuality(b);
      } else {
        const aRaw = (a as any)[sortField];
        const bRaw = (b as any)[sortField];
        if (sortField === 'createdAt') {
          cmp = new Date(aRaw || 0).getTime() - new Date(bRaw || 0).getTime();
        } else if (typeof aRaw === 'number' || typeof bRaw === 'number') {
          cmp = (aRaw ?? -Infinity) - (bRaw ?? -Infinity);
        } else if (typeof aRaw === 'boolean' || typeof bRaw === 'boolean') {
          cmp = (aRaw ? 1 : 0) - (bRaw ? 1 : 0);
        } else {
          const aStr = aRaw == null ? '' : String(aRaw);
          const bStr = bRaw == null ? '' : String(bRaw);
          cmp = aStr === '' && bStr !== '' ? 1       // empty always last when asc
            : bStr === '' && aStr !== '' ? -1
            : aStr.localeCompare(bStr);
        }
      }
      return sortDir === 'desc' ? -cmp : cmp;
    });
    return copy;
  }, [filteredBuilders, sortField, sortDir]);

  function toggleSort(field: typeof sortField) {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('desc'); }
  }

  function SortIcon({ field }: { field: typeof sortField }) {
    if (sortField !== field) return <ArrowUpDown className="h-3 w-3 ml-1 opacity-30" />;
    return sortDir === 'desc' ? <ArrowDown className="h-3 w-3 ml-1 text-primary" /> : <ArrowUp className="h-3 w-3 ml-1 text-primary" />;
  }

  const activeFilterCount = (statusFilter !== null ? 1 : 0) + activeFilters.length;

  function clearAllFilters() {
    setStatusFilter(null);
    setActiveFilters([]);
    setSearchTerm('');
  }

  function addFilter() {
    if (!addFilterField || !addFilterValue) return;
    setActiveFilters(prev => {
      const without = prev.filter(f => f.key !== addFilterField);
      return [...without, { key: addFilterField, value: addFilterValue }];
    });
    setAddFilterField('');
    setAddFilterValue('');
  }

  function removeFilter(key: string) {
    setActiveFilters(prev => prev.filter(f => f.key !== key));
  }

  // Chart data
  const CHART_COLORS = ['#0d9488', '#6366f1', '#f59e0b', '#ef4444', '#8b5cf6', '#10b981', '#3b82f6', '#f97316'];

  const pipelineData = [
    { label: 'Total', value: builders.length },
    { label: 'Verified', value: builders.filter(b => b.verified).length },
    { label: 'Contacted', value: builders.filter(b => !!b.adminContactedAt).length },
    { label: 'Opted In', value: builders.filter(b => !!b.optedIn).length },
    { label: 'Listed', value: builders.filter(b => b.listed).length },
  ];

  const maturityData = useMemo(() => {
    const counts: Record<string, number> = {};
    builders.forEach(b => { const m = b.maturity || 'Unknown'; counts[m] = (counts[m] || 0) + 1; });
    return Object.entries(counts).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [builders]);

  const cityData = useMemo(() => {
    const counts: Record<string, number> = {};
    builders.forEach(b => {
      const city = (b.location || '').split(',')[0].trim() || 'Unknown';
      counts[city] = (counts[city] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 10);
  }, [builders]);

  const socialData = [
    { name: 'Instagram', value: builders.filter(b => !!b.instagramUrl).length },
    { name: 'Facebook', value: builders.filter(b => !!b.facebookUrl).length },
    { name: 'Pinterest', value: builders.filter(b => !!b.pinterestUrl).length },
    { name: 'TikTok', value: builders.filter(b => !!b.tiktokUrl).length },
    { name: 'Website', value: builders.filter(b => !!b.websiteUrl).length },
  ];

  const statusChartData = useMemo(() =>
    Object.entries(statusCounts).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value),
  [statusCounts]);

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

  // Inline-edit helpers
  function commitEdit(rowId: number, field: string, value: unknown) {
    setPendingEdits(prev => ({
      ...prev,
      [rowId]: { ...(prev[rowId] || {}), [field]: value },
    }));
  }

  function saveRow(builder: Builder) {
    const edits = pendingEdits[builder.id];
    if (!edits || Object.keys(edits).length === 0) return;
    updateBuilderMutation.mutate(
      { builderId: builder.id, updates: edits },
      { onSuccess: () => setPendingEdits(prev => { const n = { ...prev }; delete n[builder.id]; return n; }) }
    );
  }

  function discardRow(builderId: number) {
    setPendingEdits(prev => { const n = { ...prev }; delete n[builderId]; return n; });
    setEditingCell(null);
  }

  async function handleEnrich(builder: Builder) {
    setEnrichingRows(prev => new Set(prev).add(builder.id));
    try {
      const res = await apiRequest('POST', `/api/admin/builders/${builder.id}/enrich`);
      const data = await res.json();
      if (data.suggestions && Object.keys(data.suggestions).length > 0) {
        setPendingEdits(prev => ({
          ...prev,
          [builder.id]: { ...(prev[builder.id] || {}), ...data.suggestions },
        }));
        toast({
          title: `Found ${Object.keys(data.suggestions).length} field${Object.keys(data.suggestions).length > 1 ? 's' : ''} for ${data.builderName}`,
          description: `Staged: ${Object.keys(data.suggestions).join(', ')} — review then Save.`,
        });
      } else {
        toast({ title: "Nothing new found", description: `No additional info found for ${builder.businessName}.` });
      }
    } catch {
      toast({ title: "Enrich failed", description: "Could not reach the AI enrichment service.", variant: "destructive" });
    } finally {
      setEnrichingRows(prev => { const n = new Set(prev); n.delete(builder.id); return n; });
    }
  }

  async function handleAgentReview(builder: Builder) {
    setAgentRunningRows(prev => new Set(prev).add(builder.id));
    try {
      const res = await apiRequest('POST', `/api/admin/builders/${builder.id}/agent-review`);
      const data = await res.json();
      if (data.success) {
        await queryClient.invalidateQueries({ queryKey: ['/api/admin/builders'] });
        const statusLabel = data.status === 'agent_valid' ? '✓ Valid' : '✗ Rejected';
        const fieldsLabel = data.fieldsUpdated?.length ? `Updated: ${data.fieldsUpdated.join(', ')}` : 'Status set, no new fields found';
        toast({
          title: `Agent reviewed ${data.builderName} — ${statusLabel}`,
          description: fieldsLabel,
        });
      } else {
        toast({ title: "Agent review incomplete", description: data.error || "Agent could not finish.", variant: "destructive" });
      }
    } catch {
      toast({ title: "Agent review failed", description: "Could not reach the agent service.", variant: "destructive" });
    } finally {
      setAgentRunningRows(prev => { const n = new Set(prev); n.delete(builder.id); return n; });
    }
  }

  // ── Export (uses currently visible columns) ───────────────────────────────
  function exportBuilders() {
    const src = selectedRows.size > 0 ? sortedBuilders.filter(b => selectedRows.has(b.id)) : sortedBuilders;
    // Always start with id, then every visible non-computed column
    const exportCols = [
      { key: 'id', label: 'id' },
      ...COL_DEFS.filter(c => visibleCols.has(c.key) && c.type !== 'computed').map(c => ({ key: c.key, label: c.key })),
    ];
    // Also include important hidden columns if not already present
    const alwaysInclude: (keyof Builder)[] = ['adminNotes', 'lastReviewComments', 'agentNotes'];
    alwaysInclude.forEach(k => {
      if (!exportCols.some(c => c.key === k)) exportCols.push({ key: k, label: k });
    });

    const escape = (v: unknown): string => {
      if (v == null) return '';
      if (Array.isArray(v)) return (v as string[]).join(';');
      return String(v).replace(/"/g, '""');
    };
    const header = exportCols.map(c => c.label).join(',');
    const rows = src.map(b =>
      exportCols.map(({ key }) => `"${escape(b[key as keyof Builder])}"`).join(',')
    );
    const csv = [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `builders-${new Date().toISOString().split('T')[0]}${selectedRows.size > 0 ? `-selected${selectedRows.size}` : ''}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: `Exported ${src.length} builder${src.length !== 1 ? 's' : ''} to CSV` });
  }

  // ── Import ────────────────────────────────────────────────────────────────
  function parseCSV(text: string): Record<string, string>[] {
    // Normalise Excel \r\n and stray \r to plain \n
    const normalised = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    const lines = normalised.trim().split('\n');
    if (lines.length < 2) return [];
    // Strip BOM if Excel added one
    const rawHeader = lines[0].replace(/^\uFEFF/, '');
    const headers = rawHeader.split(',').map(h => h.trim().replace(/^"|"$/g, ''));
    return lines.slice(1).filter(l => l.trim()).map(line => {
      const vals: string[] = [];
      let cur = '', inQ = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (inQ) {
          if (ch === '"') {
            // "" inside a quoted field = escaped literal quote
            if (line[i + 1] === '"') { cur += '"'; i++; }
            else { inQ = false; } // closing quote
          } else {
            cur += ch;
          }
        } else {
          if (ch === '"') { inQ = true; }
          else if (ch === ',') { vals.push(cur); cur = ''; }
          else { cur += ch; }
        }
      }
      vals.push(cur);
      const row: Record<string, string> = {};
      // Map by header name — column order in the file doesn't matter
      headers.forEach((h, i) => { row[h] = (vals[i] ?? '').trim(); });
      return row;
    }).filter(r => r.id);
  }

  function computeDiff(parsed: Record<string, string>[]) {
    const colLabel = Object.fromEntries(COL_DEFS.map(c => [c.key, c.label]));
    const diff: typeof importDiff = [];
    for (const row of parsed) {
      const id = parseInt(row.id);
      const builder = builders.find(b => b.id === id);
      if (!builder) continue;
      for (const [field, newVal] of Object.entries(row)) {
        if (field === 'id' || newVal === '') continue;
        const raw = builder[field as keyof Builder];
        const currentVal = Array.isArray(raw) ? (raw as string[]).join(';') : String(raw ?? '');
        if (currentVal !== newVal) {
          diff.push({
            builderId: id,
            builderName: builder.businessName,
            field,
            label: colLabel[field] || field,
            currentVal: currentVal.length > 80 ? currentVal.slice(0, 80) + '…' : currentVal,
            newVal: newVal.length > 80 ? newVal.slice(0, 80) + '…' : newVal,
          });
        }
      }
    }
    return diff;
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const parsed = parseCSV(text);
      const diff = computeDiff(parsed);
      setImportParsed(parsed);
      setImportDiff(diff);
      setImportResult(null);
      setImportDialogOpen(true);
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  async function runImport() {
    setImportRunning(true);
    try {
      const res = await apiRequest('POST', '/api/admin/builders/bulk-update', { updates: importParsed });
      const data = await res.json();
      setImportResult(data);
      await queryClient.invalidateQueries({ queryKey: ['/api/admin/builders'] });
    } catch (err: any) {
      setImportResult({ updated: 0, failed: importParsed.length, errors: [err.message] });
    } finally {
      setImportRunning(false);
    }
  }

  const REVIEWED_STATUSES = new Set(['agent_valid', 'agent_rejected', 'verified', 'disabled']);

  async function handleAgentBatch() {
    // If rows are selected, run on those. Otherwise run on unreviewed filtered builders.
    const pool = selectedRows.size > 0
      ? filteredBuilders.filter(b => selectedRows.has(b.id))
      : filteredBuilders.filter(b => !REVIEWED_STATUSES.has(b.status || ''));
    const toReview = pool.slice(0, 20);
    if (toReview.length === 0) {
      toast({ title: "Nothing to review", description: "All filtered builders are already reviewed, or none are selected." });
      return;
    }
    setAgentBatchRunning(true);
    let done = 0;
    for (const builder of toReview) {
      setAgentRunningRows(prev => new Set(prev).add(builder.id));
      try {
        const res = await apiRequest('POST', `/api/admin/builders/${builder.id}/agent-review`);
        const data = await res.json();
        if (data.success) await queryClient.invalidateQueries({ queryKey: ['/api/admin/builders'] });
        done++;
      } catch { /* continue on individual failure */ }
      finally {
        setAgentRunningRows(prev => { const n = new Set(prev); n.delete(builder.id); return n; });
      }
    }
    setAgentBatchRunning(false);
    setSelectedRows(new Set());
    toast({ title: `Agent batch complete`, description: `Reviewed ${done} of ${toReview.length} builders.` });
  }

  function toggleCol(key: string) {
    setVisibleCols(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  }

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
              <div className="flex items-end gap-3">
                <a href="/admin/dashboard" className="px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors self-center">
                  ← Back to Dashboard
                </a>

                {/* Export */}
                <div className="flex flex-col items-center gap-0.5">
                  <Button variant="outline" size="sm" className="gap-2" onClick={exportBuilders}
                    title={selectedRows.size > 0 ? `Export ${selectedRows.size} selected builders` : `Export all ${sortedBuilders.length} filtered builders`}>
                    <Download className="h-4 w-4" />
                    {selectedRows.size > 0 ? `Export (${selectedRows.size})` : 'Export CSV'}
                  </Button>
                  <span className="text-[10px] text-gray-400 text-center leading-tight">
                    {selectedRows.size > 0 ? 'selected rows' : 'visible columns only'}
                  </span>
                </div>

                {/* Import */}
                <div className="flex flex-col items-center gap-0.5">
                  <input type="file" accept=".csv" className="hidden" id="csv-import-input" onChange={handleFileSelect} />
                  <Button variant="outline" size="sm" className="gap-2" onClick={() => document.getElementById('csv-import-input')?.click()}>
                    <Upload className="h-4 w-4" /> Import CSV
                  </Button>
                  <span className="text-[10px] text-gray-400 text-center leading-tight">shows diff before saving</span>
                </div>

                {/* AI Agent */}
                <div className="flex flex-col items-center gap-0.5">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2 border-teal-300 text-teal-700 hover:bg-teal-50"
                    onClick={handleAgentBatch}
                    disabled={agentBatchRunning}
                  >
                    {agentBatchRunning
                      ? <><span className="animate-spin">⟳</span> Agent running…</>
                      : selectedRows.size > 0
                        ? <><Bot className="h-4 w-4" /> Run Agent on Selected ({Math.min(selectedRows.size, 20)})</>
                        : <><Bot className="h-4 w-4" /> Run Agent on Unreviewed ({Math.min(filteredBuilders.filter(b => !['agent_valid','agent_rejected','verified','disabled'].includes(b.status||'')).length, 20)})</>}
                  </Button>
                  <span className="text-[10px] text-gray-400 text-center leading-tight">scrapes web · sets status · up to 20</span>
                </div>

                {/* Enrich Nearest City */}
                <div className="flex flex-col items-center gap-0.5">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2 border-amber-300 text-amber-700 hover:bg-amber-50"
                    onClick={async () => {
                      toast({ title: "Enriching nearest cities…", description: "Geocoding ZIPs and matching to major US cities. This may take a few minutes." });
                      try {
                        const res = await apiRequest('POST', '/api/admin/builders/enrich-nearest-city');
                        const d = await res.json();
                        toast({ title: `Nearest City enrichment complete`, description: `${d.updated} updated · ${d.geocoded} geocoded · ${d.noMatch} no city within 100mi · ${d.skipped} skipped` });
                        queryClient.invalidateQueries({ queryKey: ['/api/admin/builders'] });
                      } catch {
                        toast({ title: "Enrichment failed", variant: "destructive" });
                      }
                    }}
                  >
                    <MapPin className="h-4 w-4" /> Enrich Nearest City
                  </Button>
                  <span className="text-[10px] text-gray-400 text-center leading-tight">geocodes ZIPs · fixes map pins · ~3 min</span>
                </div>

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

          {/* Pipeline stats */}
          {(() => {
            const unreviewedCount = builders.filter(b => !['valid','agent_valid','agent_rejected','verified','disabled'].includes(b.status||'')).length;
            const validCount = builders.filter(b => ['valid','agent_valid'].includes(b.status||'')).length;
            const hasCoords = (b: Builder) => !!(b.latitude && b.longitude && parseFloat(b.latitude) !== 0 && parseFloat(b.longitude) !== 0);
            const validWithCoords = builders.filter(b => ['valid','agent_valid'].includes(b.status||'') && hasCoords(b)).length;
            const validMissingCoords = validCount - validWithCoords;
            const onMapCount = builders.filter(b => !b.isDisabled && hasCoords(b)).length;
            const optedInCount = builders.filter(b => !!b.optedIn).length;
            const contactedCount = builders.filter(b => !!b.adminContactedAt).length;
            const disabledCount = builders.filter(b => !!b.isDisabled).length;
            const rejectedCount = builders.filter(b => b.status === 'agent_rejected').length;

            const Stage = ({ count, label, sub, color }: { count: number; label: string; sub: string; color: string }) => (
              <div className={`flex flex-col items-center justify-center bg-white rounded-xl border-2 ${color} px-5 py-4 min-w-[100px] shadow-sm`}>
                <div className="text-3xl font-bold tabular-nums">{count}</div>
                <div className="text-sm font-semibold text-gray-700 mt-0.5">{label}</div>
                <div className="text-[10px] text-gray-400 mt-0.5 text-center leading-tight">{sub}</div>
              </div>
            );

            const Gap = ({ blocking, action, color, actionColor }: { blocking: string; action: string; color: string; actionColor: string }) => (
              <div className="flex flex-col items-center justify-center gap-1.5 px-2 min-w-[120px]">
                <div className="text-gray-300 text-lg">→</div>
                <div className={`text-[10px] font-semibold ${color} text-center leading-tight`}>{blocking}</div>
                <div className={`text-[10px] ${actionColor} text-center leading-tight italic`}>{action}</div>
              </div>
            );

            return (
              <div className="mb-6">
                <div className="flex items-stretch gap-0 bg-gray-50 rounded-xl border border-gray-200 p-4 overflow-x-auto">
                  <Stage count={builders.length} label="Total" sub="in database" color="border-gray-300" />

                  <Gap
                    blocking={unreviewedCount > 0 ? `${unreviewedCount} not yet reviewed` : '✓ all reviewed'}
                    action={unreviewedCount > 0 ? '→ Run Agent on Unreviewed' : ''}
                    color={unreviewedCount > 0 ? 'text-teal-700' : 'text-green-600'}
                    actionColor="text-teal-500"
                  />

                  <Stage count={validCount} label="Validated" sub="agent_valid or valid" color="border-teal-300" />

                  <Gap
                    blocking={validMissingCoords > 0 ? `${validMissingCoords} missing coordinates` : '✓ all geocoded'}
                    action={validMissingCoords > 0 ? '→ Enrich Nearest City' : ''}
                    color={validMissingCoords > 0 ? 'text-amber-700' : 'text-green-600'}
                    actionColor="text-amber-500"
                  />

                  <Stage count={onMapCount} label="On Map" sub="geocoded & visible" color="border-amber-300" />

                  <Gap
                    blocking={optedInCount === 0 ? `${validCount - contactedCount} not yet contacted` : `${validCount - optedInCount} not yet opted in`}
                    action={contactedCount === 0 ? '→ Start outreach to builders' : optedInCount < validCount ? '→ Follow up on outreach' : ''}
                    color={optedInCount < validCount ? 'text-violet-700' : 'text-green-600'}
                    actionColor="text-violet-500"
                  />

                  <Stage count={optedInCount} label="Real Listings" sub="opted in by builder" color="border-violet-300" />
                </div>

                {/* Secondary stats row */}
                <div className="flex items-center gap-4 mt-2 px-1">
                  {contactedCount > 0 && (
                    <span className="text-xs text-gray-500"><span className="font-semibold text-blue-600">{contactedCount}</span> contacted by admin</span>
                  )}
                  {rejectedCount > 0 && (
                    <span className="text-xs text-gray-500"><span className="font-semibold text-red-500">{rejectedCount}</span> rejected by agent</span>
                  )}
                  {disabledCount > 0 && (
                    <span className="text-xs text-gray-500"><span className="font-semibold text-gray-500">{disabledCount}</span> disabled</span>
                  )}
                  <span className="text-xs text-gray-400 ml-auto">{builders.length - validCount - rejectedCount - disabledCount} other statuses (identified, pending, etc.)</span>
                </div>
              </div>
            );
          })()}

          {/* Pending builder changes alert */}
          {globalPendingChanges.length > 0 && (
            <div className="mb-6 border border-amber-300 bg-amber-50 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <AlertCircle className="h-4 w-4 text-amber-600" />
                <h3 className="text-sm font-semibold text-amber-800">
                  {globalPendingChanges.length} Pending Builder Change{globalPendingChanges.length !== 1 ? "s" : ""}
                </h3>
                <span className="text-xs text-amber-600">— builder-submitted profile edits awaiting review</span>
              </div>
              <div className="space-y-2">
                {globalPendingChanges.map((pc) => (
                  <div key={pc.id} className="flex items-center gap-3 text-sm bg-white border border-amber-200 rounded-lg px-4 py-2.5">
                    <div className="flex-1 min-w-0">
                      <span className="font-medium text-gray-800">{pc.businessName}</span>
                      <span className="text-gray-400 mx-1.5">·</span>
                      <span className="text-gray-500 capitalize">{pc.fieldName.replace(/_/g, " ")}</span>
                      <span className="text-gray-400 mx-1.5">→</span>
                      <span className="text-amber-800 truncate max-w-[200px] inline-block align-bottom">{pc.proposedValue}</span>
                    </div>
                    <div className="flex gap-1.5 flex-shrink-0">
                      <Button size="sm" variant="outline" className="h-7 text-xs border-green-300 text-green-700 hover:bg-green-50"
                        onClick={() => {
                          apiRequest('POST', `/api/admin/builder-pending-changes/${pc.id}/approve`, {}).then(() => {
                            queryClient.invalidateQueries({ queryKey: ['/api/admin/builder-pending-changes'] });
                            toast({ title: "Change approved" });
                          });
                        }}>
                        <CheckCircle className="h-3 w-3 mr-1" />Approve
                      </Button>
                      <Button size="sm" variant="outline" className="h-7 text-xs border-red-300 text-red-700 hover:bg-red-50"
                        onClick={() => {
                          apiRequest('POST', `/api/admin/builder-pending-changes/${pc.id}/reject`, {}).then(() => {
                            queryClient.invalidateQueries({ queryKey: ['/api/admin/builder-pending-changes'] });
                            toast({ title: "Change rejected" });
                          });
                        }}>
                        <XCircle className="h-3 w-3 mr-1" />Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Charts toggle + panel */}
          <div className="mb-6">
            <button
              onClick={() => setShowCharts(v => !v)}
              className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors mb-3 select-none"
            >
              <TrendingUp className="h-4 w-4" />
              {showCharts ? "Hide Charts" : "Show Charts"}
              <span className="text-gray-400">{showCharts ? "▲" : "▼"}</span>
            </button>

            {showCharts && (
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
                {/* Pipeline funnel */}
                <Card className="lg:col-span-2">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">Builder Pipeline</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={160}>
                      <BarChart data={pipelineData} layout="vertical" margin={{ left: 16, right: 24, top: 4, bottom: 4 }}>
                        <XAxis type="number" tick={{ fontSize: 11 }} />
                        <YAxis type="category" dataKey="label" width={64} tick={{ fontSize: 11 }} />
                        <Tooltip formatter={(v: any) => [v, 'Builders']} />
                        <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                          {pipelineData.map((_, i) => (
                            <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Status breakdown */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">By Status</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={160}>
                      <PieChart>
                        <Pie data={statusChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={58} label={({ name, value }) => `${name} ${value}`} labelLine={false} fontSize={10}>
                          {statusChartData.map((_, i) => (
                            <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Maturity breakdown */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">By Maturity</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={160}>
                      <BarChart data={maturityData} margin={{ left: 0, right: 8, top: 4, bottom: 4 }}>
                        <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                        <YAxis tick={{ fontSize: 10 }} />
                        <Tooltip formatter={(v: any) => [v, 'Builders']} />
                        <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                          {maturityData.map((_, i) => (
                            <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Top cities */}
                <Card className="lg:col-span-2">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">Top Cities</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={180}>
                      <BarChart data={cityData} layout="vertical" margin={{ left: 8, right: 24, top: 4, bottom: 4 }}>
                        <XAxis type="number" tick={{ fontSize: 11 }} />
                        <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 10 }} />
                        <Tooltip formatter={(v: any) => [v, 'Builders']} />
                        <Bar dataKey="value" fill="#0d9488" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Social presence */}
                <Card className="lg:col-span-2">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">Social Presence</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={180}>
                      <BarChart data={socialData} margin={{ left: 0, right: 8, top: 4, bottom: 4 }}>
                        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip formatter={(v: any) => [v, 'Builders']} />
                        <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                          {socialData.map((_, i) => (
                            <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>

          {/* Filters */}
          {(() => {
            const selectedCol = COL_DEFS.find(c => c.key === addFilterField);
            const isBoolLike = selectedCol && (selectedCol.type === 'boolean' || selectedCol.type === 'readonly-boolean');
            const isSelect = selectedCol && selectedCol.type === 'select' && selectedCol.options;
            const isCategories = selectedCol && selectedCol.type === 'categories' && selectedCol.options;

            return (
              <Card className="mb-4">
                <CardContent className="pt-4 pb-4">
                  {/* Row 1: search + add filter + count */}
                  <div className="flex items-center gap-2 mb-3">
                    <Input
                      placeholder="Search name, location, zip, city, region, specialties…"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="flex-1 h-8 text-sm"
                    />

                    {/* Add Filter popover */}
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" size="sm" className="gap-1.5 h-8 text-xs shrink-0">
                          <Plus className="h-3.5 w-3.5" /> Add filter
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent align="end" className="w-72 p-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500 mb-2">Filter by field</p>
                        <div className="space-y-2">
                          <select
                            value={addFilterField}
                            onChange={e => { setAddFilterField(e.target.value); setAddFilterValue(''); }}
                            className="w-full text-xs border rounded px-2 py-1.5 bg-white text-gray-700 cursor-pointer"
                          >
                            <option value="">Pick a column…</option>
                            {COL_DEFS.filter(c => c.type !== 'computed').map(c => (
                              <option key={c.key} value={c.key}>{c.label}</option>
                            ))}
                          </select>

                          {addFilterField && isBoolLike && (
                            <select
                              value={addFilterValue}
                              onChange={e => setAddFilterValue(e.target.value)}
                              className="w-full text-xs border rounded px-2 py-1.5 bg-white text-gray-700 cursor-pointer"
                            >
                              <option value="">Pick…</option>
                              <option value="yes">Yes</option>
                              <option value="no">No</option>
                            </select>
                          )}

                          {addFilterField && isSelect && (
                            <select
                              value={addFilterValue}
                              onChange={e => setAddFilterValue(e.target.value)}
                              className="w-full text-xs border rounded px-2 py-1.5 bg-white text-gray-700 cursor-pointer"
                            >
                              <option value="">Any</option>
                              {selectedCol!.options!.map(o => <option key={o} value={o}>{o}</option>)}
                            </select>
                          )}

                          {addFilterField && isCategories && (
                            <select
                              value={addFilterValue}
                              onChange={e => setAddFilterValue(e.target.value)}
                              className="w-full text-xs border rounded px-2 py-1.5 bg-white text-gray-700 cursor-pointer"
                            >
                              <option value="">Any category</option>
                              {selectedCol!.options!.map(o => <option key={o} value={o}>{o}</option>)}
                            </select>
                          )}

                          {addFilterField && !isBoolLike && !isSelect && !isCategories && (
                            <Input
                              placeholder={`Filter value for "${selectedCol?.label}"…`}
                              value={addFilterValue}
                              onChange={e => setAddFilterValue(e.target.value)}
                              onKeyDown={e => e.key === 'Enter' && addFilter()}
                              className="h-8 text-xs"
                            />
                          )}

                          <Button size="sm" className="w-full h-7 text-xs" onClick={addFilter}
                            disabled={!addFilterField || !addFilterValue}>
                            Apply filter
                          </Button>
                        </div>
                      </PopoverContent>
                    </Popover>

                    {(activeFilterCount > 0 || searchTerm) && (
                      <button onClick={clearAllFilters} className="text-xs text-gray-400 hover:text-gray-700 underline underline-offset-2 whitespace-nowrap shrink-0">
                        Clear all
                      </button>
                    )}
                    <Badge variant="outline" className="text-xs whitespace-nowrap shrink-0">{filteredBuilders.length} / {builders.length}</Badge>
                  </div>

                  {/* Status pills */}
                  <div className="flex items-center gap-1 flex-wrap mb-2">
                    <span className="text-[11px] text-gray-500 font-medium uppercase tracking-wide mr-1">Status:</span>
                    {[null, ...Object.keys(statusCounts).sort()].map(s => {
                      const isActive = statusFilter === s;
                      const colorMap: Record<string, string> = {
                        identified: "border-gray-400 bg-gray-100 text-gray-700",
                        valid: "border-green-400 bg-green-100 text-green-700",
                        rejected: "border-red-400 bg-red-100 text-red-700",
                        agent_valid: "border-teal-400 bg-teal-100 text-teal-700",
                        agent_rejected: "border-orange-400 bg-orange-100 text-orange-700",
                        unknown: "border-stone-400 bg-stone-100 text-stone-600",
                      };
                      const col = s ? (colorMap[s] ?? "border-gray-300 bg-gray-50 text-gray-700") : "border-gray-300 bg-white text-gray-600";
                      return (
                        <button key={String(s)} onClick={() => setStatusFilter(isActive ? null : s)}
                          className={`text-[11px] px-2 py-0.5 rounded border font-medium transition-all ${col} ${isActive ? 'ring-1 ring-offset-1 ring-gray-400 shadow-sm' : 'opacity-70 hover:opacity-100'}`}>
                          {s ?? "All"}{s ? ` (${statusCounts[s] ?? 0})` : ''}
                        </button>
                      );
                    })}
                  </div>

                  {/* Active filter chips */}
                  {activeFilters.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {activeFilters.map(f => {
                        const col = COL_DEFS.find(c => c.key === f.key);
                        return (
                          <span key={f.key} className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full border border-indigo-300 bg-indigo-50 text-indigo-700 font-medium">
                            {col?.label ?? f.key}: <span className="font-semibold">{f.value}</span>
                            <button onClick={() => removeFilter(f.key)} className="ml-0.5 hover:text-red-500 transition-colors">×</button>
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {/* Sort */}
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-[11px] text-gray-500 font-medium uppercase tracking-wide">Sort:</span>
                    <select
                      value={sortField}
                      onChange={e => { setSortField(e.target.value); }}
                      className="text-xs border rounded px-2 py-1 bg-white text-gray-700 h-7 cursor-pointer"
                    >
                      <option value="quality">Quality score</option>
                      <option value="businessName">Name</option>
                      <option value="createdAt">Date added</option>
                      {COL_DEFS.filter(c => c.sortable && c.key !== 'businessName').map(c => (
                        <option key={c.key} value={c.key}>{c.label}</option>
                      ))}
                    </select>
                    <button
                      onClick={() => setSortDir(d => d === 'asc' ? 'desc' : 'asc')}
                      className="flex items-center gap-1 text-xs px-2 py-1 rounded border border-gray-300 bg-white text-gray-600 hover:border-gray-400 h-7"
                    >
                      {sortDir === 'asc' ? <><ArrowUp className="h-3 w-3" /> A→Z / low→high</> : <><ArrowDown className="h-3 w-3" /> Z→A / high→low</>}
                    </button>
                  </div>
                </CardContent>
              </Card>
            );
          })()}

          {/* Table */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <CardTitle>All Builders</CardTitle>
                  <CardDescription>Click any cell to edit inline. Switches save instantly. Text changes appear in the row until you hit Save.</CardDescription>
                </div>
                {/* Column visibility popover */}
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" size="sm" className="flex items-center gap-1.5 shrink-0">
                      <Columns3 className="h-3.5 w-3.5" />
                      Columns
                      <Badge variant="secondary" className="text-[10px] px-1 py-0 ml-1">{visibleCols.size}</Badge>
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent align="end" className="w-56 p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500 mb-2">Show / Hide Columns</p>
                    <div className="space-y-1.5 max-h-72 overflow-y-auto">
                      {COL_DEFS.map(col => (
                        <label key={col.key} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 rounded px-1 py-0.5">
                          <input type="checkbox" checked={visibleCols.has(col.key)} onChange={() => toggleCol(col.key)}
                            className="accent-primary h-3 w-3" />
                          <span className="text-xs text-gray-700">{col.label}</span>
                        </label>
                      ))}
                    </div>
                    <div className="mt-2 pt-2 border-t flex gap-1.5">
                      <button onClick={() => setVisibleCols(new Set(COL_DEFS.map(c => c.key)))}
                        className="text-[10px] text-gray-500 hover:text-gray-800 underline">All</button>
                      <button onClick={() => setVisibleCols(DEFAULT_VISIBLE)}
                        className="text-[10px] text-gray-500 hover:text-gray-800 underline">Reset</button>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      {/* Select-all checkbox */}
                      <TableHead className="py-2 px-3 w-8">
                        <input
                          type="checkbox"
                          className="accent-primary h-3.5 w-3.5 cursor-pointer"
                          checked={sortedBuilders.length > 0 && sortedBuilders.every(b => selectedRows.has(b.id))}
                          ref={el => { if (el) el.indeterminate = selectedRows.size > 0 && !sortedBuilders.every(b => selectedRows.has(b.id)); }}
                          onChange={e => {
                            if (e.target.checked) setSelectedRows(new Set(sortedBuilders.map(b => b.id)));
                            else setSelectedRows(new Set());
                          }}
                        />
                      </TableHead>
                      {COL_DEFS.filter(c => visibleCols.has(c.key)).map(col => (
                        <TableHead key={col.key} className="text-[11px] font-semibold uppercase tracking-wide whitespace-nowrap py-2 px-3">
                          <div className="flex items-center gap-1">
                            {col.sortable ? (
                              <button onClick={() => toggleSort(col.key as any)} className="flex items-center gap-0.5 hover:text-foreground">
                                {col.label}<SortIcon field={col.key as any} />
                              </button>
                            ) : col.label}
                            <UITooltip>
                              <UITooltipTrigger asChild>
                                <Info className="h-3 w-3 text-muted-foreground/50 hover:text-muted-foreground cursor-help shrink-0" />
                              </UITooltipTrigger>
                              <UITooltipContent side="bottom" align="start" className="max-w-xs p-3 space-y-2 text-left">
                                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Field</p>
                                <p className="text-xs">{col.meta.def}</p>
                                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground mt-1">Public display</p>
                                <p className="text-xs">{col.meta.public}</p>
                                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground mt-1">How it's used</p>
                                <p className="text-xs">{col.meta.usage}</p>
                              </UITooltipContent>
                            </UITooltip>
                          </div>
                        </TableHead>
                      ))}
                      <TableHead className="text-[11px] font-semibold uppercase tracking-wide text-right py-2 px-3">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sortedBuilders.map((builder) => {
                      const rowPending = pendingEdits[builder.id] || {};
                      const hasPending = Object.keys(rowPending).length > 0;

                      function getCellVal(key: string): unknown {
                        return (key in rowPending) ? rowPending[key as keyof Builder] : builder[key as keyof Builder];
                      }

                      function EditableText({ col, multiline = false }: { col: ColDef; multiline?: boolean }) {
                        const isActive = editingCell?.rowId === builder.id && editingCell?.field === col.key;
                        const val = getCellVal(col.key);
                        const displayStr = col.type === 'specialties'
                          ? (Array.isArray(val) ? (val as string[]).join(', ') : (val as string) || '')
                          : ((val as string) || '');

                        if (isActive) {
                          const onDone = (v: string) => {
                            const finalVal = col.type === 'specialties'
                              ? v.split(',').map(s => s.trim()).filter(Boolean)
                              : col.type === 'number'
                                ? (v ? parseInt(v) || null : null)
                                : (v || null);
                            commitEdit(builder.id, col.key, finalVal);
                            setEditingCell(null);
                          };
                          if (multiline) {
                            return (
                              <textarea autoFocus defaultValue={displayStr} rows={3}
                                className="text-xs border border-primary rounded px-1.5 py-1 w-full min-w-[140px] resize-y focus:outline-none focus:ring-1 focus:ring-primary"
                                onBlur={e => onDone(e.target.value)}
                                onKeyDown={e => { if (e.key === 'Escape') setEditingCell(null); }}
                              />
                            );
                          }
                          return (
                            <input autoFocus type={col.type === 'number' ? 'number' : 'text'} defaultValue={displayStr}
                              className="text-xs border border-primary rounded px-1.5 py-0.5 w-full min-w-[80px] focus:outline-none focus:ring-1 focus:ring-primary"
                              onBlur={e => onDone(e.target.value)}
                              onKeyDown={e => {
                                if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                                if (e.key === 'Escape') setEditingCell(null);
                              }}
                            />
                          );
                        }

                        const isEmpty = !displayStr;
                        return (
                          <div
                            title="Click to edit"
                            onClick={() => setEditingCell({ rowId: builder.id, field: col.key })}
                            className={`cursor-pointer rounded px-1 py-0.5 min-h-[22px] text-xs hover:bg-blue-50 hover:outline hover:outline-1 hover:outline-blue-200 transition-all ${isEmpty ? 'text-gray-300 italic' : 'text-gray-800'} ${col.key in rowPending ? 'bg-amber-50 font-medium' : ''}`}
                          >
                            {col.type === 'url' && displayStr ? (
                              <div className="flex items-center gap-0.5">
                                <a href={displayStr} target="_blank" rel="noopener noreferrer"
                                  onClick={e => e.stopPropagation()}
                                  className="text-blue-600 hover:underline truncate max-w-[120px]">
                                  {displayStr.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]}
                                </a>
                                <ExternalLink className="h-2.5 w-2.5 text-blue-400 flex-shrink-0" />
                              </div>
                            ) : isEmpty ? 'empty' : (
                              <span className={`${multiline ? 'line-clamp-2' : 'truncate max-w-[140px] block'}`}>{displayStr}</span>
                            )}
                          </div>
                        );
                      }

                      function EditableSelect({ col }: { col: ColDef }) {
                        const isActive = editingCell?.rowId === builder.id && editingCell?.field === col.key;
                        const val = getCellVal(col.key) as string;
                        if (isActive) {
                          return (
                            <select autoFocus value={val || ''} className="text-xs border border-primary rounded px-1 py-0.5 bg-white focus:outline-none"
                              onChange={e => { commitEdit(builder.id, col.key, e.target.value); setEditingCell(null); }}
                              onBlur={() => setEditingCell(null)}>
                              {col.options!.map(o => <option key={o} value={o}>{o}</option>)}
                            </select>
                          );
                        }
                        const statusColors: Record<string, string> = {
                          identified: 'bg-gray-100 text-gray-700', submitted: 'bg-blue-100 text-blue-700',
                          active: 'bg-green-100 text-green-700', verified: 'bg-teal-100 text-teal-700',
                          claimed: 'bg-purple-100 text-purple-700', rejected: 'bg-red-100 text-red-700',
                          pending: 'bg-yellow-100 text-yellow-700',
                          Master: 'bg-amber-100 text-amber-800', Established: 'bg-teal-50 text-teal-700',
                          Professional: 'bg-blue-50 text-blue-700', Emerging: 'bg-gray-100 text-gray-600',
                          Hobbyist: 'bg-stone-100 text-stone-600',
                        };
                        return (
                          <div onClick={() => setEditingCell({ rowId: builder.id, field: col.key })}
                            className={`cursor-pointer inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-medium hover:ring-1 hover:ring-blue-300 transition-all ${statusColors[val] || 'bg-gray-100 text-gray-600'} ${col.key in rowPending ? 'ring-1 ring-amber-400' : ''}`}>
                            {val || '—'}
                          </div>
                        );
                      }

                      function BooleanCell({ col }: { col: ColDef }) {
                        const val = getCellVal(col.key);
                        return (
                          <Switch checked={!!val} disabled={updateBuilderMutation.isPending}
                            onCheckedChange={v => updateBuilderMutation.mutate({ builderId: builder.id, updates: { [col.key]: v } })}
                          />
                        );
                      }

                      function QualityCell() {
                        const q = computeQuality(builder);
                        const pct = Math.round((q / MAX_QUALITY) * 100);
                        const color = pct >= 75 ? 'bg-green-500' : pct >= 45 ? 'bg-yellow-400' : 'bg-red-400';
                        const textColor = pct >= 75 ? 'text-green-700' : pct >= 45 ? 'text-yellow-700' : 'text-red-600';
                        return (
                          <div className="flex flex-col items-center gap-1 min-w-[48px]">
                            <span className={`text-sm font-bold ${textColor}`}>{q}<span className="text-[10px] font-normal text-gray-400">/{MAX_QUALITY}</span></span>
                            <div className="w-full h-1.5 rounded-full bg-gray-200">
                              <div className={`h-1.5 rounded-full ${color}`} style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      }

                      function EditableCategories({ col }: { col: ColDef }) {
                        const raw = getCellVal(col.key);
                        const selected: string[] = Array.isArray(raw) ? raw as string[] : [];
                        const pending = col.key in rowPending;
                        const opts = col.options || [];
                        const toggle = (opt: string) => {
                          const next = selected.includes(opt)
                            ? selected.filter(s => s !== opt)
                            : [...selected, opt];
                          commitEdit(builder.id, col.key, next);
                        };
                        return (
                          <Popover>
                            <PopoverTrigger asChild>
                              <div className={`cursor-pointer rounded px-1 py-0.5 min-h-[22px] text-xs hover:bg-blue-50 hover:outline hover:outline-1 hover:outline-blue-200 transition-all min-w-[80px] ${pending ? 'bg-amber-50' : ''}`}>
                                {selected.length === 0 ? (
                                  <span className="text-gray-300 italic">none</span>
                                ) : (
                                  <div className="flex flex-wrap gap-0.5">
                                    {selected.map(s => (
                                      <span key={s} className="inline-block bg-teal-100 text-teal-700 rounded px-1 py-0 text-[10px] font-medium">{s}</span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </PopoverTrigger>
                            <PopoverContent className="w-44 p-2" align="start">
                              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground mb-1.5">Furniture categories</p>
                              <div className="space-y-1">
                                {opts.map(opt => (
                                  <label key={opt} className="flex items-center gap-2 cursor-pointer text-xs py-0.5 hover:text-foreground">
                                    <input type="checkbox" checked={selected.includes(opt)} onChange={() => toggle(opt)}
                                      className="h-3 w-3 rounded border-gray-300 text-teal-600 cursor-pointer" />
                                    {opt}
                                  </label>
                                ))}
                              </div>
                            </PopoverContent>
                          </Popover>
                        );
                      }

                      function renderCol(col: ColDef) {
                        if (col.type === 'computed') return QualityCell();
                        if (col.type === 'date') return <span className="text-xs text-muted-foreground whitespace-nowrap">{fmtDate(getCellVal(col.key) as string)}</span>;
                        if (col.type === 'boolean') return BooleanCell({ col });
                        if (col.type === 'readonly-boolean') {
                          const onMap = !!(
                            builder.latitude && builder.longitude &&
                            parseFloat(builder.latitude) !== 0 &&
                            parseFloat(builder.longitude) !== 0
                          );
                          return onMap
                            ? <span className="inline-flex items-center gap-1 text-xs font-medium text-green-700"><CheckCircle className="h-3.5 w-3.5 text-green-500" />Yes</span>
                            : <span className="inline-flex items-center gap-1 text-xs font-medium text-gray-400"><XCircle className="h-3.5 w-3.5 text-gray-300" />No</span>;
                        }
                        if (col.type === 'select') return EditableSelect({ col });
                        if (col.type === 'textarea') return EditableText({ col, multiline: true });
                        if (col.type === 'categories') return EditableCategories({ col });
                        return EditableText({ col });
                      }

                      return (
                        <TableRow key={builder.id} className={`${builder.isDisabled ? 'opacity-50' : ''} ${selectedRows.has(builder.id) ? 'bg-blue-50/50' : hasPending ? 'bg-amber-50/40' : 'hover:bg-gray-50/60'} transition-colors`}>
                          {/* Row checkbox */}
                          <TableCell className="py-1.5 px-3 align-middle w-8">
                            <input
                              type="checkbox"
                              className="accent-primary h-3.5 w-3.5 cursor-pointer"
                              checked={selectedRows.has(builder.id)}
                              onChange={e => {
                                setSelectedRows(prev => {
                                  const next = new Set(prev);
                                  if (e.target.checked) next.add(builder.id);
                                  else next.delete(builder.id);
                                  return next;
                                });
                              }}
                            />
                          </TableCell>
                          {COL_DEFS.filter(c => visibleCols.has(c.key)).map(col => (
                            <TableCell key={col.key} className="py-1.5 px-3 align-top">
                              {renderCol(col)}
                            </TableCell>
                          ))}

                          {/* Actions column */}
                          <TableCell className="py-1.5 px-3 text-right align-top">
                            <div className="flex items-center justify-end gap-1 flex-wrap">
                              {hasPending && (
                                <>
                                  <Button size="sm" variant="default" className="h-6 px-2 text-[11px] gap-1 bg-green-600 hover:bg-green-700"
                                    onClick={() => saveRow(builder)} disabled={updateBuilderMutation.isPending}>
                                    <Save className="h-3 w-3" />Save
                                  </Button>
                                  <Button size="sm" variant="ghost" className="h-6 px-2 text-[11px] gap-1 text-gray-500"
                                    onClick={() => discardRow(builder.id)}>
                                    <X className="h-3 w-3" />Discard
                                  </Button>
                                </>
                              )}
                              <Button variant="outline" size="sm" className="h-6 w-6 p-0 text-violet-600 hover:bg-violet-50"
                                title="AI Enrich — suggest website, social links, bio (staged for review)"
                                onClick={() => handleEnrich(builder)}
                                disabled={enrichingRows.has(builder.id)}>
                                {enrichingRows.has(builder.id)
                                  ? <span className="animate-spin text-[10px]">⟳</span>
                                  : <Sparkles className="h-3 w-3" />}
                              </Button>
                              <Button variant="outline" size="sm"
                                className={`h-6 w-6 p-0 ${agentRunningRows.has(builder.id) ? 'text-teal-500' : 'text-teal-700 hover:bg-teal-50'}`}
                                title="Run AI Agent — autonomously research, validate & update this builder"
                                onClick={() => handleAgentReview(builder)}
                                disabled={agentRunningRows.has(builder.id)}>
                                {agentRunningRows.has(builder.id)
                                  ? <span className="animate-spin text-[10px]">⟳</span>
                                  : <Bot className="h-3 w-3" />}
                              </Button>
                              <Button variant="outline" size="sm" className="h-6 w-6 p-0" title="View details"
                                onClick={() => setSelectedBuilderId(builder.id)}>
                                <Eye className="h-3 w-3" />
                              </Button>
                              <Button variant="outline" size="sm" className="h-6 w-6 p-0" title="Edit (full form)"
                                onClick={() => setEditingBuilder(builder)}>
                                <Edit className="h-3 w-3" />
                              </Button>
                              <Button variant="outline" size="sm" className="h-6 w-6 p-0 text-destructive hover:bg-destructive/10"
                                title="Delete" onClick={() => handleDeleteBuilder(builder.id)} disabled={deleteBuilderMutation.isPending}>
                                <Trash2 className="h-3 w-3" />
                              </Button>
                              {!builder.isDisabled && (
                                <Button variant="outline" size="sm" className="h-6 w-6 p-0 text-orange-600 hover:bg-orange-50"
                                  title="Disable builder" onClick={() => handleToggleDisabled(builder)}>
                                  <EyeOff className="h-3 w-3" />
                                </Button>
                              )}
                              {builder.isDisabled && (
                                <Button variant="outline" size="sm" className="h-6 w-6 p-0 text-green-600 hover:bg-green-50"
                                  title="Re-enable builder" onClick={() => handleToggleDisabled(builder)}>
                                  <Check className="h-3 w-3" />
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              {sortedBuilders.length === 0 && (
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

        {/* ── Import CSV Dialog ─────────────────────────────────────────── */}
        <Dialog open={importDialogOpen} onOpenChange={(v) => { if (!v) { setImportDialogOpen(false); setImportResult(null); setImportDiff([]); } }}>
          <DialogContent className="max-w-3xl max-h-[85vh] flex flex-col">
            <DialogHeader className="shrink-0">
              <DialogTitle className="flex items-center gap-2"><Upload className="h-4 w-4" /> Import Builders from CSV</DialogTitle>
              <DialogDescription>
                {!importResult
                  ? `Review the ${importDiff.length} proposed change${importDiff.length !== 1 ? 's' : ''} across ${importParsed.length} row${importParsed.length !== 1 ? 's' : ''}. Empty cells are skipped. Apply when ready.`
                  : 'Import complete.'}
              </DialogDescription>
            </DialogHeader>

            {!importResult ? (
              <>
                {importDiff.length === 0 ? (
                  <div className="rounded-lg border bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">
                    No differences found — the CSV matches the current data exactly.
                  </div>
                ) : (
                  <div className="overflow-auto flex-1 border rounded-lg">
                    <table className="w-full text-xs">
                      <thead className="bg-gray-50 sticky top-0">
                        <tr>
                          <th className="text-left px-3 py-2 font-semibold text-gray-600 whitespace-nowrap">Builder</th>
                          <th className="text-left px-3 py-2 font-semibold text-gray-600 whitespace-nowrap">Field</th>
                          <th className="text-left px-3 py-2 font-semibold text-gray-600 w-1/3">Current value</th>
                          <th className="text-left px-3 py-2 font-semibold text-gray-600 w-1/3">New value</th>
                        </tr>
                      </thead>
                      <tbody>
                        {importDiff.map((d, i) => (
                          <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
                            <td className="px-3 py-1.5 text-gray-700 whitespace-nowrap font-medium">{d.builderName}</td>
                            <td className="px-3 py-1.5 text-gray-500 whitespace-nowrap">{d.label}</td>
                            <td className="px-3 py-1.5 text-red-600 break-all">{d.currentVal || <span className="italic text-gray-300">empty</span>}</td>
                            <td className="px-3 py-1.5 text-green-700 break-all font-medium">{d.newVal}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                <DialogFooter className="shrink-0 pt-2">
                  <Button variant="outline" onClick={() => setImportDialogOpen(false)}>Cancel</Button>
                  <Button onClick={runImport} disabled={importRunning || importDiff.length === 0}>
                    {importRunning
                      ? <><span className="animate-spin mr-1">⟳</span> Applying…</>
                      : `Apply ${importDiff.length} change${importDiff.length !== 1 ? 's' : ''}`}
                  </Button>
                </DialogFooter>
              </>
            ) : (
              <>
                <div className="space-y-3">
                  <div className={`rounded-lg border px-4 py-3 ${importResult.failed === 0 ? 'border-green-200 bg-green-50' : 'border-amber-200 bg-amber-50'}`}>
                    <p className="text-sm font-semibold">{importResult.updated} builder{importResult.updated !== 1 ? 's' : ''} updated · {importResult.failed} failed</p>
                  </div>
                  {importResult.errors.length > 0 && (
                    <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 max-h-40 overflow-y-auto">
                      <p className="text-xs font-medium text-red-700 mb-1">Errors:</p>
                      {importResult.errors.map((e, i) => <p key={i} className="text-xs text-red-600">{e}</p>)}
                    </div>
                  )}
                </div>
                <DialogFooter>
                  <Button onClick={() => { setImportDialogOpen(false); setImportResult(null); setImportDiff([]); }}>Done</Button>
                </DialogFooter>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AdminRouteGuard>
  );
}
