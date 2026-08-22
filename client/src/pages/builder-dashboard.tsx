import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { X, ArrowRight, Settings, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { BuilderShell } from "@/components/builder-shell";
import { BuilderTrustScore } from "@/components/builder-trust-score";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Calendar,
  Clock,
  DollarSign,
  Hammer,
  MessageSquare,
  Package,
  TrendingUp,
  Users,
  AlertCircle,
  CheckCircle2,
  Timer,
  FileText,
  Trophy,
  Truck,
  Camera,
  Plus,
  BookOpen,
  Instagram,
  RefreshCw,
  ExternalLink,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";

const STAGES = [
  { value: "rough_lumber", label: "Rough Lumber" },
  { value: "milling",      label: "Milling" },
  { value: "joinery",      label: "Joinery" },
  { value: "shaping",      label: "Shaping" },
  { value: "finish",       label: "Finishing" },
  { value: "assembly",     label: "Assembly" },
];

const JOURNAL_CATEGORIES = [
  { value: "technique",    label: "Technique" },
  { value: "material",     label: "Material" },
  { value: "lesson",       label: "Lesson Learned" },
  { value: "inspiration",  label: "Inspiration" },
];

interface QueueItem {
  id: string;
  position: number;
  title: string;
  description: string;
  estimatedHours: number;
  estimatedStartDate: string;
  estimatedCompletionDate: string;
  progressPercentage: number;
  materialsOrderedDate?: string;
  materialsReceivedDate?: string;
  buyer: {
    firstName: string;
    lastName: string;
    profileImageUrl?: string;
  };
}

interface Order {
  id: string;
  title: string;
  description: string;
  status: string;
  budget: number;
  createdAt: string;
  buyer: {
    firstName: string;
    lastName: string;
  };
}

export default function BuilderDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [quoteAmount,        setQuoteAmount]        = useState("");
  const [quoteDepositPct,    setQuoteDepositPct]    = useState("50");
  const [quoteLeadWeeks,     setQuoteLeadWeeks]     = useState("");
  const [quoteNotes,         setQuoteNotes]         = useState("");
  const [selectedOrderId,    setSelectedOrderId]    = useState<string | null>(null);

  // Milestone form state (per-order)
  const [milestoneOrderId,   setMilestoneOrderId]   = useState<string | null>(null);
  const [milestoneTitle,     setMilestoneTitle]     = useState("");
  const [milestoneNote,      setMilestoneNote]      = useState("");
  const [milestoneStage,     setMilestoneStage]     = useState("");
  const [milestonePhoto,     setMilestonePhoto]     = useState<File | null>(null);
  const milestoneFileRef = useRef<HTMLInputElement>(null);

  // Journal form state
  const [journalTitle,    setJournalTitle]    = useState("");
  const [journalCategory, setJournalCategory] = useState("");
  const [journalStage,    setJournalStage]    = useState("");
  const [journalNote,     setJournalNote]     = useState("");
  const [showJournalForm, setShowJournalForm] = useState(false);

  // Instagram feed state
  const [igOptInPending, setIgOptInPending] = useState(false);

  // Production minutes state (per-order)
  const [prodMinOrderId,    setProdMinOrderId]    = useState<string | null>(null);
  const [prodMinutes,       setProdMinutes]       = useState("");
  const [evidenceType, setEvidenceType] = useState<"insurance" | "license">("insurance");
  const [evidenceLabel, setEvidenceLabel] = useState("");
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);

  // Get builder profile
  const { data: builder } = useQuery<any>({
    queryKey: ["/api/builder-profile"],
  });

  const { data: verificationEvidence = [] } = useQuery<any[]>({
    queryKey: ["/api/builder/verification-evidence"],
  });

  const submitEvidenceMutation = useMutation({
    mutationFn: async () => {
      if (!evidenceFile) throw new Error("Choose a PDF or image first.");
      const form = new FormData();
      form.append("evidenceType", evidenceType);
      form.append("label", evidenceLabel);
      form.append("evidence", evidenceFile);
      const response = await fetch("/api/builder/verification-evidence", { method: "POST", body: form });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.message || "Could not submit evidence.");
      }
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Evidence submitted", description: "A team member will review it before anything is shown publicly." });
      setEvidenceLabel("");
      setEvidenceFile(null);
      queryClient.invalidateQueries({ queryKey: ["/api/builder/verification-evidence"] });
    },
    onError: (error: any) => toast({ title: "Could not submit evidence", description: error.message, variant: "destructive" }),
  });

  // Instagram posts for this builder
  const { data: igData, isLoading: igLoading, refetch: igRefetch } = useQuery<{
    posts: any[]; connected: boolean; enabled: boolean;
  }>({
    queryKey: ["/api/builder/instagram/posts"],
  });

  const igOptInMutation = useMutation({
    mutationFn: (enabled: boolean) => apiRequest("POST", "/api/builder/instagram/optin", { enabled }),
    onSuccess: () => {
      toast({ title: "Instagram feed preference saved" });
      queryClient.invalidateQueries({ queryKey: ["/api/builder/instagram/posts"] });
    },
    onError: () => toast({ title: "Error", variant: "destructive" }),
  });

  const igSyncMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/builder/instagram/sync", {}),
    onSuccess: (data: any) => {
      toast({ title: "Sync complete", description: data?.message ?? "Posts added to the approval queue." });
      queryClient.invalidateQueries({ queryKey: ["/api/builder/instagram/posts"] });
    },
    onError: (err: any) => toast({
      title: "Sync failed",
      description: err?.message ?? "Could not sync Instagram posts.",
      variant: "destructive",
    }),
  });

  // Get builder queue
  const { data: queue = [], isLoading: queueLoading } = useQuery<any[]>({
    queryKey: ["/api/builder-queue"],
  });

  // Get pending orders (available for bidding)
  const { data: pendingOrders = [], isLoading: ordersLoading } = useQuery<any[]>({
    queryKey: ["/api/pending-orders"],
  });

  // Get builder's accepted orders
  const { data: builderOrders = [] } = useQuery<any[]>({
    queryKey: ["/api/builder-orders"],
  });

  // Submit quote
  const submitQuoteMutation = useMutation({
    mutationFn: async ({ orderId, amount, depositPct, leadTimeWeeks, notes }: any) =>
      apiRequest("POST", "/api/submit-quote", { orderId, amount: parseFloat(amount), depositPct: parseInt(depositPct), leadTimeWeeks: leadTimeWeeks ? parseInt(leadTimeWeeks) : undefined, notes }),
    onSuccess: () => {
      toast({ title: "Quote submitted!", description: "The customer will be notified." });
      queryClient.invalidateQueries({ queryKey: ["/api/pending-orders"] });
      setSelectedOrderId(null);
      setQuoteAmount(""); setQuoteDepositPct("50"); setQuoteLeadWeeks(""); setQuoteNotes("");
    },
    onError: () => toast({ title: "Error", description: "Failed to submit quote.", variant: "destructive" }),
  });

  // Mark ready to ship
  const markReadyMutation = useMutation({
    mutationFn: (orderId: string) => apiRequest("POST", `/api/orders/${orderId}/mark-ready`, {}),
    onSuccess: () => {
      toast({ title: "Marked ready to ship", description: "The buyer will be notified." });
      queryClient.invalidateQueries({ queryKey: ["/api/builder-orders"] });
    },
    onError: () => toast({ title: "Error", description: "Failed to mark ready.", variant: "destructive" }),
  });

  // Post a milestone
  const milestoneMutation = useMutation({
    mutationFn: async ({ orderId, title, note, stage, photo }: any) => {
      const fd = new FormData();
      fd.append("title", title);
      if (note) fd.append("note", note);
      if (stage) fd.append("stage", stage);
      if (photo) fd.append("photo", photo);
      const r = await fetch(`/api/orders/${orderId}/milestones`, { method: "POST", body: fd });
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
    onSuccess: () => {
      toast({ title: "Milestone posted!" });
      queryClient.invalidateQueries({ queryKey: ["/api/builder-orders"] });
      setMilestoneOrderId(null);
      setMilestoneTitle(""); setMilestoneNote(""); setMilestoneStage(""); setMilestonePhoto(null);
    },
    onError: () => toast({ title: "Error", description: "Failed to post milestone.", variant: "destructive" }),
  });

  // Journal
  const { data: journalEntries = [], isLoading: journalLoading } = useQuery({
    queryKey: ["/api/journal"],
  });

  const journalMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/journal", { title: journalTitle, category: journalCategory || undefined, stage: journalStage || undefined, note: journalNote || undefined }),
    onSuccess: () => {
      toast({ title: "Journal entry saved!" });
      queryClient.invalidateQueries({ queryKey: ["/api/journal"] });
      setJournalTitle(""); setJournalCategory(""); setJournalStage(""); setJournalNote(""); setShowJournalForm(false);
    },
    onError: () => toast({ title: "Error", description: "Failed to save journal entry.", variant: "destructive" }),
  });

  // Log production minutes
  const prodMinutesMutation = useMutation({
    mutationFn: ({ orderId, productionMinutes }: any) =>
      apiRequest("PATCH", `/api/orders/${orderId}/production-minutes`, { productionMinutes: parseInt(productionMinutes) }),
    onSuccess: () => {
      toast({ title: "Production time logged" });
      queryClient.invalidateQueries({ queryKey: ["/api/builder-orders"] });
      setProdMinOrderId(null); setProdMinutes("");
    },
    onError: () => toast({ title: "Error", description: "Failed to log time.", variant: "destructive" }),
  });

  // Update progress (legacy queue-based)
  const updateProgressMutation = useMutation({
    mutationFn: async ({ orderId, progress, milestone }: { orderId: string; progress: number; milestone?: string }) =>
      apiRequest("POST", "/api/update-order-progress", { orderId, progress, milestone }),
    onSuccess: () => {
      toast({ title: "Progress Updated" });
      queryClient.invalidateQueries({ queryKey: ["/api/builder-queue"] });
      queryClient.invalidateQueries({ queryKey: ["/api/builder-orders"] });
    },
  });

  const handleSubmitQuote = () => {
    if (!selectedOrderId || !quoteAmount) {
      toast({
        title: "Missing Information",
        description: "Please enter a quote amount.",
        variant: "destructive",
      });
      return;
    }

    submitQuoteMutation.mutate({
      orderId: selectedOrderId,
      amount: parseFloat(quoteAmount),
      notes: quoteNotes,
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'quoted': return 'bg-blue-100 text-blue-800';
      case 'accepted': return 'bg-green-100 text-green-800';
      case 'in_progress': return 'bg-purple-100 text-purple-800';
      case 'completed': return 'bg-emerald-100 text-emerald-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getProgressIcon = (progress: number) => {
    if (progress === 0) return <Timer className="h-4 w-4" />;
    if (progress === 25) return <FileText className="h-4 w-4" />;
    if (progress === 50) return <Hammer className="h-4 w-4" />;
    if (progress === 75) return <Package className="h-4 w-4" />;
    if (progress === 100) return <CheckCircle2 className="h-4 w-4" />;
    return <Clock className="h-4 w-4" />;
  };

  const completedOrders = builderOrders?.filter((o: Order) => o.status === 'completed').length || 0;
  const hasEarnedAdvanced = completedOrders >= 2;

  const stats = {
    totalOrders: builderOrders?.length || 0,
    activeOrders: builderOrders?.filter((o: Order) => ['accepted', 'in_progress'].includes(o.status)).length || 0,
    queueLength: queue?.length || 0,
    avgRating: builder?.rating || 0,
    totalReviews: builder?.reviewCount || 0,
  };

  const [builderOnboardingDismissed, setBuilderOnboardingDismissed] = useState(
    () => localStorage.getItem("builder-onboarding-dismissed") === "true"
  );

  const isNewBuilder = !builder || !builderOrders?.length;

  return (
    <BuilderShell>
      <div className="w-full">
        {/* Builder Onboarding Checklist */}
        {isNewBuilder && !builderOnboardingDismissed && (
          <Card className="border border-primary/20 bg-gradient-to-r from-primary/5 to-transparent relative mb-6">
            <button
              onClick={() => {
                setBuilderOnboardingDismissed(true);
                localStorage.setItem("builder-onboarding-dismissed", "true");
              }}
              className="absolute top-3 right-3 p-1 rounded-full text-neutral-light hover:text-neutral hover:bg-gray-100 transition-colors"
              aria-label="Dismiss"
            >
              <X className="h-4 w-4" />
            </button>
            <CardContent className="p-5">
              <p className="text-sm font-medium text-primary mb-3">Get started as a builder</p>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Claim Profile", description: "Verify your identity as a local builder", href: "/claim-builder", done: !!builder },
                  { label: "Add Portfolio", description: "Upload photos of past work to attract buyers", href: "/portfolio", done: false },
                  { label: "Set Your Rates", description: "Define your hourly rate and project minimums", href: "/builder/profitability", done: false },
                ].map((step, i) => (
                  <div key={i} className="flex flex-col items-center text-center gap-1.5">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step.done ? 'bg-green-100' : 'bg-primary/10'}`}>
                      <span className={`text-sm font-bold ${step.done ? 'text-green-600' : 'text-primary'}`}>{step.done ? '✓' : i + 1}</span>
                    </div>
                    <span className="text-xs font-semibold text-neutral">{step.label}</span>
                    <span className="text-[10px] text-neutral-light hidden sm:block">{step.description}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex gap-2">
                <a href={builder ? "/portfolio" : "/claim-builder"}>
                  <Button size="sm" className="bg-primary hover:bg-primary/90 text-white text-xs">
                    Complete Setup <ArrowRight className="h-3 w-3 ml-1" />
                  </Button>
                </a>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Profile Trust Score */}
        <BuilderTrustScore />

        <Card className="mt-6 border-sky-200 bg-sky-50/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <FileText className="h-5 w-5 text-sky-700" />
              Insurance & licence evidence
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Submit a PDF or image for private review. It is not public until the Built team verifies it.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 md:grid-cols-[160px_1fr_1fr_auto]">
              <Select value={evidenceType} onValueChange={(value: "insurance" | "license") => setEvidenceType(value)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="insurance">Insurance</SelectItem>
                  <SelectItem value="license">Licence</SelectItem>
                </SelectContent>
              </Select>
              <Input value={evidenceLabel} onChange={(event) => setEvidenceLabel(event.target.value)} placeholder="e.g. General liability 2026" />
              <Input type="file" accept=".pdf,image/jpeg,image/png,image/webp" onChange={(event) => setEvidenceFile(event.target.files?.[0] ?? null)} />
              <Button onClick={() => submitEvidenceMutation.mutate()} disabled={!evidenceFile || evidenceLabel.trim().length < 2 || submitEvidenceMutation.isPending}>
                {submitEvidenceMutation.isPending ? "Submitting…" : "Submit"}
              </Button>
            </div>
            {verificationEvidence.length > 0 && (
              <div className="space-y-2">
                {verificationEvidence.slice(0, 4).map((evidence) => (
                  <div key={evidence.id} className="flex items-center justify-between rounded-md border bg-white px-3 py-2 text-sm">
                    <span><strong className="capitalize">{evidence.evidenceType}</strong> · {evidence.label}</span>
                    <Badge variant={evidence.status === "reviewed" ? "default" : "secondary"}>{String(evidence.status).replace(/_/g, " ")}</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Welcome Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-neutral mb-2">
                Builder Dashboard
              </h1>
              <p className="text-lg text-neutral-light">
                Manage your orders, queue, and customer requests
              </p>
            </div>
            <div className="flex gap-3">
              {hasEarnedAdvanced ? (
                <>
                  <a href="/builder-points">
                    <Button variant="outline" className="flex items-center gap-2">
                      <Trophy className="w-4 h-4" />
                      Points & Rewards
                    </Button>
                  </a>
                  <a href="/builder-equity">
                    <Button variant="outline" className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4" />
                      Equity Dashboard
                    </Button>
                  </a>
                </>
              ) : (
                <div className="flex items-center gap-2 text-xs text-neutral-light bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
                  <Trophy className="w-3.5 h-3.5" />
                  Points &amp; Equity unlock after {2 - completedOrders} more completed order{2 - completedOrders !== 1 ? "s" : ""}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Users className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-neutral-light">Total Orders</p>
                  <p className="text-2xl font-bold text-neutral">{stats.totalOrders}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Hammer className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-neutral-light">Active Orders</p>
                  <p className="text-2xl font-bold text-neutral">{stats.activeOrders}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Clock className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-neutral-light">Queue Length</p>
                  <p className="text-2xl font-bold text-neutral">{stats.queueLength}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Trophy className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-neutral-light">Completed</p>
                  <p className="text-2xl font-bold text-neutral">
                    {builderOrders?.filter((o: Order) => o.status === 'completed').length || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <MessageSquare className="h-5 w-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm text-neutral-light">Reviews</p>
                  <p className="text-2xl font-bold text-neutral">{stats.totalReviews}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="queue" className="space-y-6">
          <TabsList className={`grid w-full ${hasEarnedAdvanced ? 'grid-cols-7' : 'grid-cols-6'}`}>
            <TabsTrigger value="queue">My Queue</TabsTrigger>
            <TabsTrigger value="requests">New Requests</TabsTrigger>
            <TabsTrigger value="orders">My Orders</TabsTrigger>
            <TabsTrigger value="journal">Journal</TabsTrigger>
            <TabsTrigger value="instagram" className="flex items-center gap-1">
              <Instagram className="h-3.5 w-3.5" /> Feed
            </TabsTrigger>
            {hasEarnedAdvanced && <TabsTrigger value="analytics">Analytics</TabsTrigger>}
            <TabsTrigger value="listing" className="flex items-center gap-1">
              <Settings className="h-3.5 w-3.5" /> Listing
            </TabsTrigger>
          </TabsList>

          {/* Queue Management */}
          <TabsContent value="queue" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Project Queue
                </CardTitle>
              </CardHeader>
              <CardContent>
                {queueLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="animate-pulse">
                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    ))}
                  </div>
                ) : queue?.length > 0 ? (
                  <div className="space-y-4">
                    {queue.map((item: QueueItem) => (
                      <Card key={item.id} className="border border-gray-200">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <Badge variant="outline" className="text-xs">
                                #{item.position}
                              </Badge>
                              <h4 className="font-medium">{item.title}</h4>
                            </div>
                            <div className="flex items-center gap-2">
                              {getProgressIcon(item.progressPercentage)}
                              <span className="text-sm text-gray-600">{item.progressPercentage}%</span>
                            </div>
                          </div>
                          
                          <p className="text-sm text-gray-600 mb-3">{item.description}</p>
                          
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                            <div>
                              <Label className="text-xs text-gray-500">Estimated Hours</Label>
                              <p className="text-sm font-medium">{item.estimatedHours}h</p>
                            </div>
                            <div>
                              <Label className="text-xs text-gray-500">Start Date</Label>
                              <p className="text-sm font-medium">
                                {new Date(item.estimatedStartDate).toLocaleDateString()}
                              </p>
                            </div>
                            <div>
                              <Label className="text-xs text-gray-500">Completion Date</Label>
                              <p className="text-sm font-medium">
                                {new Date(item.estimatedCompletionDate).toLocaleDateString()}
                              </p>
                            </div>
                          </div>

                          <div className="mb-4">
                            <div className="flex items-center justify-between mb-2">
                              <Label className="text-xs text-gray-500">Progress</Label>
                              <span className="text-xs text-gray-500">{item.progressPercentage}%</span>
                            </div>
                            <Progress value={item.progressPercentage} className="h-2" />
                          </div>

                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Avatar className="h-6 w-6">
                                <AvatarImage src={item.buyer.profileImageUrl} />
                                <AvatarFallback>
                                  {item.buyer.firstName[0]}{item.buyer.lastName[0]}
                                </AvatarFallback>
                              </Avatar>
                              <span className="text-sm text-gray-600">
                                {item.buyer.firstName} {item.buyer.lastName}
                              </span>
                            </div>
                            
                            <div className="flex gap-2">
                              {item.progressPercentage < 100 && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => updateProgressMutation.mutate({
                                    orderId: item.id,
                                    progress: Math.min(item.progressPercentage + 25, 100),
                                    milestone: item.progressPercentage === 0 ? 'materials_ordered' :
                                              item.progressPercentage === 25 ? 'construction_started' :
                                              item.progressPercentage === 50 ? 'ready_for_finishing' :
                                              'ready_for_delivery'
                                  })}
                                >
                                  Update Progress
                                </Button>
                              )}
                              <Button size="sm" variant="ghost">
                                <MessageSquare className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Clock className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No items in queue</h3>
                    <p className="text-gray-600">New orders will appear here once accepted</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* New Requests */}
          <TabsContent value="requests" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Available Requests
                </CardTitle>
              </CardHeader>
              <CardContent>
                {ordersLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="animate-pulse">
                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    ))}
                  </div>
                ) : pendingOrders?.length > 0 ? (
                  <div className="space-y-4">
                    {pendingOrders.map((order: Order) => (
                      <Card key={order.id} className="border border-gray-200">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="font-medium">{order.title}</h4>
                            <Badge className={getStatusColor(order.status)}>
                              {order.status}
                            </Badge>
                          </div>
                          
                          <p className="text-sm text-gray-600 mb-3">{order.description}</p>
                          
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-4">
                              <div>
                                <Label className="text-xs text-gray-500">Budget</Label>
                                <p className="text-sm font-medium">${order.budget}</p>
                              </div>
                              <div>
                                <Label className="text-xs text-gray-500">Customer</Label>
                                <p className="text-sm font-medium">
                                  {order.buyer.firstName} {order.buyer.lastName}
                                </p>
                              </div>
                              <div>
                                <Label className="text-xs text-gray-500">Requested</Label>
                                <p className="text-sm font-medium">
                                  {new Date(order.createdAt).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                          </div>

                          {selectedOrderId === order.id ? (
                            <div className="border-t pt-4 space-y-3">
                              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                <div>
                                  <Label className="text-xs">Quote Amount ($) *</Label>
                                  <Input
                                    type="number"
                                    placeholder="e.g. 2400"
                                    value={quoteAmount}
                                    onChange={e => setQuoteAmount(e.target.value)}
                                  />
                                </div>
                                <div>
                                  <Label className="text-xs">Deposit % (default 50)</Label>
                                  <Input
                                    type="number"
                                    min="0"
                                    max="100"
                                    placeholder="50"
                                    value={quoteDepositPct}
                                    onChange={e => setQuoteDepositPct(e.target.value)}
                                  />
                                </div>
                                <div>
                                  <Label className="text-xs">Lead Time (weeks)</Label>
                                  <Input
                                    type="number"
                                    min="1"
                                    placeholder="e.g. 6"
                                    value={quoteLeadWeeks}
                                    onChange={e => setQuoteLeadWeeks(e.target.value)}
                                  />
                                </div>
                              </div>
                              <div>
                                <Label className="text-xs">Notes for buyer (optional)</Label>
                                <Textarea
                                  placeholder="Materials, process, any changes from spec…"
                                  value={quoteNotes}
                                  onChange={e => setQuoteNotes(e.target.value)}
                                  className="min-h-[60px]"
                                />
                              </div>
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  onClick={() => submitQuoteMutation.mutate({ orderId: order.id, amount: quoteAmount, depositPct: quoteDepositPct, leadTimeWeeks: quoteLeadWeeks, notes: quoteNotes })}
                                  disabled={!quoteAmount || submitQuoteMutation.isPending}
                                >
                                  {submitQuoteMutation.isPending ? "Submitting…" : "Send Quote"}
                                </Button>
                                <Button size="sm" variant="outline" onClick={() => setSelectedOrderId(null)}>Cancel</Button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex gap-2">
                              <Button 
                                size="sm" 
                                onClick={() => setSelectedOrderId(order.id)}
                              >
                                <DollarSign className="h-4 w-4 mr-1" />
                                Submit Quote
                              </Button>
                              <Button size="sm" variant="outline">
                                <MessageSquare className="h-4 w-4 mr-1" />
                                Ask Question
                              </Button>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <TrendingUp className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No new requests</h3>
                    <p className="text-gray-600">New customer requests will appear here</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* My Orders */}
          <TabsContent value="orders" className="space-y-6">
            {/* Hidden file input for milestone photos */}
            <input
              ref={milestoneFileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={e => setMilestonePhoto(e.target.files?.[0] ?? null)}
            />

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Active &amp; Recent Orders
                </CardTitle>
              </CardHeader>
              <CardContent>
                {builderOrders?.length > 0 ? (
                  <div className="space-y-4">
                    {builderOrders.map((order: Order) => (
                      <Card key={order.id} className="border border-gray-200">
                        <CardContent className="p-4 space-y-3">
                          {/* Header row */}
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium">{order.title}</h4>
                            <Badge className={getStatusColor(order.status)}>
                              {order.status.replace(/_/g, ' ')}
                            </Badge>
                          </div>

                          <p className="text-sm text-gray-600">{order.description}</p>

                          <div className="flex flex-wrap gap-4 text-sm">
                            {order.budget && (
                              <div>
                                <span className="text-xs text-gray-500">Budget </span>
                                <span className="font-medium">${order.budget}</span>
                              </div>
                            )}
                            <div>
                              <span className="text-xs text-gray-500">Customer </span>
                              <span className="font-medium">{order.buyer?.firstName} {order.buyer?.lastName}</span>
                            </div>
                          </div>

                          {/* Lifecycle action buttons */}
                          <div className="flex flex-wrap gap-2 pt-1 border-t">

                            {/* Mark ready to ship (when in_progress) */}
                            {order.status === 'in_progress' && (
                              <Button
                                size="sm"
                                className="bg-teal-600 hover:bg-teal-700 text-white"
                                onClick={() => markReadyMutation.mutate(order.id)}
                                disabled={markReadyMutation.isPending}
                              >
                                <Truck className="h-3 w-3 mr-1" /> Mark Ready to Ship
                              </Button>
                            )}

                            {/* Post milestone (when in_progress or ready_to_ship) */}
                            {['in_progress', 'ready_to_ship', 'deposit_pending', 'accepted'].includes(order.status) && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setMilestoneOrderId(milestoneOrderId === order.id ? null : order.id)}
                              >
                                <Camera className="h-3 w-3 mr-1" /> Post Update
                              </Button>
                            )}

                            {/* Log production time (when in_progress or ready_to_ship) */}
                            {['in_progress', 'ready_to_ship', 'completed'].includes(order.status) && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setProdMinOrderId(prodMinOrderId === order.id ? null : order.id)}
                              >
                                <Clock className="h-3 w-3 mr-1" /> Log Time
                              </Button>
                            )}

                            <Button size="sm" variant="ghost">
                              <MessageSquare className="h-3 w-3 mr-1" /> Message
                            </Button>
                          </div>

                          {/* Milestone form (inline) */}
                          {milestoneOrderId === order.id && (
                            <div className="border rounded-lg p-3 space-y-2 bg-gray-50">
                              <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Post Build Update</p>
                              <Input
                                placeholder="Milestone title (e.g. Joinery complete)"
                                value={milestoneTitle}
                                onChange={e => setMilestoneTitle(e.target.value)}
                              />
                              <Textarea
                                placeholder="Optional note for the buyer…"
                                value={milestoneNote}
                                onChange={e => setMilestoneNote(e.target.value)}
                                className="min-h-[60px]"
                              />
                              <div className="flex items-center gap-2 flex-wrap">
                                <Select value={milestoneStage} onValueChange={setMilestoneStage}>
                                  <SelectTrigger className="h-8 w-36 text-xs">
                                    <SelectValue placeholder="Stage (optional)" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {STAGES.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
                                  </SelectContent>
                                </Select>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  type="button"
                                  onClick={() => milestoneFileRef.current?.click()}
                                >
                                  <Camera className="h-3 w-3 mr-1" />
                                  {milestonePhoto ? milestonePhoto.name.slice(0,20) + '…' : 'Attach Photo'}
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => milestoneMutation.mutate({ orderId: order.id, title: milestoneTitle, note: milestoneNote, stage: milestoneStage, photo: milestonePhoto })}
                                  disabled={!milestoneTitle || milestoneMutation.isPending}
                                >
                                  <Plus className="h-3 w-3 mr-1" /> Post
                                </Button>
                                <Button size="sm" variant="ghost" onClick={() => setMilestoneOrderId(null)}>Cancel</Button>
                              </div>
                            </div>
                          )}

                          {/* Production minutes form (inline) */}
                          {prodMinOrderId === order.id && (
                            <div className="border rounded-lg p-3 space-y-2 bg-gray-50">
                              <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Log Production Time</p>
                              <div className="flex items-center gap-2">
                                <Input
                                  type="number"
                                  min="0"
                                  placeholder="Total minutes on this project"
                                  value={prodMinutes}
                                  onChange={e => setProdMinutes(e.target.value)}
                                  className="max-w-[200px]"
                                />
                                <Button
                                  size="sm"
                                  onClick={() => prodMinutesMutation.mutate({ orderId: order.id, productionMinutes: prodMinutes })}
                                  disabled={!prodMinutes || prodMinutesMutation.isPending}
                                >
                                  Save
                                </Button>
                                <Button size="sm" variant="ghost" onClick={() => setProdMinOrderId(null)}>Cancel</Button>
                              </div>
                              <p className="text-xs text-gray-500">Enter cumulative minutes spent building this piece.</p>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Package className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No orders yet</h3>
                    <p className="text-gray-600">Accepted orders will appear here</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Journal */}
          <TabsContent value="journal" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5" />
                    Build Journal
                  </CardTitle>
                  <Button size="sm" onClick={() => setShowJournalForm(!showJournalForm)}>
                    <Plus className="h-3 w-3 mr-1" /> New Entry
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {showJournalForm && (
                  <div className="border rounded-lg p-4 space-y-3 bg-gray-50 mb-5">
                    <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">New Journal Entry</p>
                    <Input
                      placeholder="Title *"
                      value={journalTitle}
                      onChange={e => setJournalTitle(e.target.value)}
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <Select value={journalCategory} onValueChange={setJournalCategory}>
                        <SelectTrigger className="h-9 text-sm">
                          <SelectValue placeholder="Category (optional)" />
                        </SelectTrigger>
                        <SelectContent>
                          {JOURNAL_CATEGORIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <Select value={journalStage} onValueChange={setJournalStage}>
                        <SelectTrigger className="h-9 text-sm">
                          <SelectValue placeholder="Stage (optional)" />
                        </SelectTrigger>
                        <SelectContent>
                          {STAGES.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <Textarea
                      placeholder="Write your notes, observations, or ideas…"
                      value={journalNote}
                      onChange={e => setJournalNote(e.target.value)}
                      className="min-h-[100px]"
                    />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => journalMutation.mutate()}
                        disabled={!journalTitle.trim() || journalMutation.isPending}
                      >
                        {journalMutation.isPending ? "Saving…" : "Save Entry"}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setShowJournalForm(false)}>Cancel</Button>
                    </div>
                  </div>
                )}

                {journalLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map(i => <div key={i} className="animate-pulse h-16 bg-gray-100 rounded-lg" />)}
                  </div>
                ) : (journalEntries as any[]).length > 0 ? (
                  <div className="space-y-3">
                    {(journalEntries as any[]).map((entry: any) => (
                      <div key={entry.id} className="border rounded-lg p-3 bg-white">
                        <div className="flex items-start justify-between flex-wrap gap-2 mb-1">
                          <p className="font-medium text-sm text-neutral">{entry.title}</p>
                          <div className="flex gap-1.5">
                            {entry.category && (
                              <span className="text-[10px] uppercase tracking-wide bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded">
                                {JOURNAL_CATEGORIES.find(c => c.value === entry.category)?.label ?? entry.category}
                              </span>
                            )}
                            {entry.stage && (
                              <span className="text-[10px] uppercase tracking-wide bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded">
                                {STAGES.find(s => s.value === entry.stage)?.label ?? entry.stage}
                              </span>
                            )}
                          </div>
                        </div>
                        {entry.note && <p className="text-xs text-neutral-light leading-relaxed">{entry.note}</p>}
                        <p className="text-[10px] text-gray-400 mt-1.5">{new Date(entry.createdAt).toLocaleDateString()}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10">
                    <BookOpen className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                    <p className="text-sm text-gray-500">Your journal is empty</p>
                    <p className="text-xs text-gray-400 mt-1">Capture techniques, materials, and lessons from your builds</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Instagram Feed */}
          <TabsContent value="instagram" className="space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Instagram className="h-5 w-5 text-[#E1306C]" />
                  Instagram Feed
                </CardTitle>
                <p className="text-sm text-gray-500">
                  Opt in to display your public Instagram posts on the{" "}
                  <a href="/builder-feed" target="_blank" className="text-teal-600 underline underline-offset-2">
                    Builder Feed
                  </a>{" "}
                  page. All posts require admin approval before going public.
                </p>
              </CardHeader>
              <CardContent className="space-y-5">
                {/* Opt-in toggle */}
                <div className="flex items-center justify-between p-4 rounded-lg bg-gray-50 border border-gray-100">
                  <div>
                    <p className="text-sm font-medium text-gray-800">Show my work on the Builder Feed</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {igData?.enabled
                        ? "You're opted in — synced posts go to the approval queue."
                        : "Opt in to let your Instagram posts appear on the site after admin review."}
                    </p>
                  </div>
                  <button
                    onClick={() => igOptInMutation.mutate(!igData?.enabled)}
                    disabled={igOptInMutation.isPending || igLoading}
                    className="text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50"
                  >
                    {igData?.enabled
                      ? <ToggleRight className="h-9 w-9 text-teal-600" />
                      : <ToggleLeft className="h-9 w-9" />}
                  </button>
                </div>

                {/* Connection status */}
                {igData?.enabled && (
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    {igData.connected ? (
                      <>
                        <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 rounded-lg px-3 py-2 flex-1">
                          <CheckCircle2 className="h-4 w-4 shrink-0" />
                          Instagram account connected
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => igSyncMutation.mutate()}
                          disabled={igSyncMutation.isPending}
                          className="gap-1.5"
                        >
                          <RefreshCw className={`h-3.5 w-3.5 ${igSyncMutation.isPending ? "animate-spin" : ""}`} />
                          {igSyncMutation.isPending ? "Syncing…" : "Sync Posts Now"}
                        </Button>
                      </>
                    ) : (
                      <>
                        <div className="flex items-center gap-2 text-sm text-amber-700 bg-amber-50 rounded-lg px-3 py-2 flex-1">
                          <AlertCircle className="h-4 w-4 shrink-0" />
                          Instagram account not connected
                        </div>
                        <a href="/api/auth/instagram">
                          <Button size="sm" className="gap-1.5 bg-[#E1306C] hover:bg-[#c2185b] text-white">
                            <Instagram className="h-3.5 w-3.5" />
                            Connect Instagram
                          </Button>
                        </a>
                      </>
                    )}
                  </div>
                )}

                {/* Posts grid */}
                {igData?.enabled && (
                  <>
                    {igLoading ? (
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                        {Array.from({ length: 8 }).map((_, i) => (
                          <div key={i} className="aspect-square rounded bg-gray-100 animate-pulse" />
                        ))}
                      </div>
                    ) : (igData?.posts ?? []).length > 0 ? (
                      <>
                        <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">
                          Your Posts ({(igData.posts).length})
                        </p>
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                          {(igData.posts).map((post: any) => (
                            <div key={post.id} className="relative aspect-square rounded overflow-hidden bg-gray-100 group">
                              <img
                                src={post.image_url}
                                alt={post.caption?.slice(0, 40) ?? "Post"}
                                className="w-full h-full object-cover"
                              />
                              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors" />
                              <div className="absolute top-1 right-1">
                                <span className={`text-[9px] font-semibold px-1.5 py-0.5 rounded-full ${
                                  post.status === "approved"  ? "bg-green-500 text-white" :
                                  post.status === "rejected"  ? "bg-red-500 text-white" :
                                  "bg-amber-400 text-white"
                                }`}>
                                  {post.status === "approved" ? "✓" : post.status === "rejected" ? "✕" : "…"}
                                </span>
                              </div>
                              {post.permalink && (
                                <a
                                  href={post.permalink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="absolute bottom-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 rounded-full p-0.5"
                                >
                                  <ExternalLink className="h-3 w-3 text-gray-600" />
                                </a>
                              )}
                            </div>
                          ))}
                        </div>
                        <p className="text-xs text-gray-400">
                          Legend: <span className="text-amber-500">●</span> Pending &nbsp;
                          <span className="text-green-500">●</span> Approved &nbsp;
                          <span className="text-red-500">●</span> Rejected
                        </p>
                      </>
                    ) : igData?.connected ? (
                      <div className="text-center py-10 border-2 border-dashed border-gray-100 rounded-lg">
                        <Instagram className="h-10 w-10 text-gray-200 mx-auto mb-3" />
                        <p className="text-sm text-gray-500">No posts synced yet</p>
                        <p className="text-xs text-gray-400 mt-1">Click "Sync Posts Now" to pull your latest Instagram photos.</p>
                      </div>
                    ) : (
                      <div className="text-center py-10 border-2 border-dashed border-gray-100 rounded-lg">
                        <Instagram className="h-10 w-10 text-gray-200 mx-auto mb-3" />
                        <p className="text-sm text-gray-500">Connect your Instagram to get started</p>
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Performance Metrics
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Completed Orders</span>
                    <span className="font-medium">
                      {builderOrders?.filter((o: Order) => o.status === 'completed').length || 0}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Buyer Reviews</span>
                    <span className="font-medium">{stats.totalReviews}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Completion Rate</span>
                    <span className="font-medium">95%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Response Time</span>
                    <span className="font-medium">&lt; 2 hours</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    This Month
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Orders Completed</span>
                    <span className="font-medium">8</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Revenue</span>
                    <span className="font-medium">$12,400</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Active Projects</span>
                    <span className="font-medium">{stats.activeOrders}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Customer Messages</span>
                    <span className="font-medium">24</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Listing Settings */}
          <TabsContent value="listing" className="space-y-6">
            <ListingSettingsTab builder={builder} />
          </TabsContent>
        </Tabs>
      </div>
    </BuilderShell>
  );
}

const BUILDER_OPT_OUT_REASONS = [
  "Taking a break from new projects",
  "Too busy at the moment",
  "Moving or relocating",
  "Temporarily closing my business",
  "Permanently closing my business",
  "Not satisfied with the platform",
  "Privacy concerns",
  "Prefer direct referrals only",
  "Medical or personal leave",
  "Seasonal pause",
  "Other",
];

function ListingSettingsTab({ builder }: { builder: any }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [listed, setListed] = useState<boolean>(builder?.listed ?? false);
  const [aliasName, setAliasName] = useState<string>(builder?.aliasName ?? "");
  const [optOutOpen, setOptOutOpen] = useState(false);
  const [optOutReason, setOptOutReason] = useState("");

  useEffect(() => {
    if (builder) {
      setListed(builder.listed ?? false);
      setAliasName(builder.aliasName ?? "");
    }
  }, [builder]);

  const updateMutation = useMutation({
    mutationFn: (data: Record<string, any>) =>
      apiRequest("PUT", `/api/builders/${builder?.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/builder-profile"] });
      toast({ title: "Settings saved" });
    },
    onError: () => {
      toast({ title: "Failed to save", variant: "destructive" });
    },
  });

  const optOutMutation = useMutation({
    mutationFn: (reason: string) =>
      apiRequest("PUT", `/api/builders/${builder?.id}`, {
        isDisabled: true,
        listed: false,
        disabledReason: `Builder opt-out: ${reason}`,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/builder-profile"] });
      setOptOutOpen(false);
      setOptOutReason("");
      toast({ title: "You have been opted out", description: "Your profile has been hidden from the marketplace." });
    },
    onError: () => {
      toast({ title: "Failed to opt out", variant: "destructive" });
    },
  });

  const reactivateMutation = useMutation({
    mutationFn: () =>
      apiRequest("PUT", `/api/builders/${builder?.id}`, {
        isDisabled: false,
        listed: true,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/builder-profile"] });
      toast({ title: "Profile reactivated", description: "You are now visible on the marketplace again." });
    },
    onError: () => {
      toast({ title: "Failed to reactivate", variant: "destructive" });
    },
  });

  if (!builder) return null;

  // If builder has been disabled (by admin or self), show opted-out state
  if (builder.isDisabled) {
    const isOptOut = builder.disabledReason?.startsWith("Builder opt-out:");
    const reason = builder.disabledReason?.replace("Builder opt-out: ", "") ?? "No reason recorded";
    const disabledDate = builder.disabledAt
      ? new Date(builder.disabledAt).toLocaleString("en-US", { month: "long", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" })
      : null;

    return (
      <div className="max-w-xl space-y-6">
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base text-red-800">
              <EyeOff className="h-4 w-4" />
              {isOptOut ? "You have opted out" : "Account disabled"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm text-red-700 font-medium">Reason</p>
              <p className="text-sm text-red-800">{reason}</p>
            </div>
            {disabledDate && (
              <div>
                <p className="text-sm text-red-700 font-medium">Date &amp; time</p>
                <p className="text-sm text-red-800">{disabledDate}</p>
              </div>
            )}
            {isOptOut && (
              <Button
                size="sm"
                className="mt-2"
                onClick={() => reactivateMutation.mutate()}
                disabled={reactivateMutation.isPending}
              >
                {reactivateMutation.isPending ? "Reactivating…" : "Reactivate my profile"}
              </Button>
            )}
            {!isOptOut && (
              <p className="text-xs text-red-600">
                Your account was disabled by an administrator. Please contact support to resolve this.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-xl space-y-6">
      {/* Listing visibility */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            {listed ? <Eye className="h-4 w-4 text-teal-600" /> : <EyeOff className="h-4 w-4 text-gray-400" />}
            Public Listing
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Show me on the marketplace</p>
              <p className="text-xs text-gray-500 mt-0.5">
                When on, customers can find and contact you through Browse Builders.
              </p>
            </div>
            <Switch checked={listed} onCheckedChange={setListed} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="aliasName" className="text-sm font-medium">
              Public alias <span className="text-gray-400 font-normal">(optional)</span>
            </Label>
            <Input
              id="aliasName"
              placeholder="e.g. Oak & Iron Studio"
              value={aliasName}
              onChange={(e) => setAliasName(e.target.value)}
            />
            <p className="text-xs text-gray-500">
              Shown publicly instead of your real name until verified. Leave blank to use your business name.
            </p>
          </div>

          <Button
            onClick={() => updateMutation.mutate({ listed, aliasName })}
            disabled={updateMutation.isPending}
            size="sm"
          >
            {updateMutation.isPending ? "Saving…" : "Save settings"}
          </Button>
        </CardContent>
      </Card>

      {!builder.verified && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="pt-5">
            <p className="text-sm text-amber-800">
              <strong>Not yet verified.</strong> Your alias or business name is shown publicly until an admin verifies your profile.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Opt-out section */}
      <Card className="border-gray-200">
        <CardHeader>
          <CardTitle className="text-sm font-medium text-gray-700">Leave the marketplace</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-xs text-gray-500 mb-3">
            You can opt out at any time. Your profile will be hidden immediately and you can reactivate whenever you're ready.
          </p>
          <Button variant="outline" size="sm" className="text-red-600 border-red-200 hover:bg-red-50" onClick={() => setOptOutOpen(true)}>
            Opt out of the marketplace
          </Button>
        </CardContent>
      </Card>

      {/* Opt-out dialog */}
      <Dialog open={optOutOpen} onOpenChange={setOptOutOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Opt out of the marketplace</DialogTitle>
            <DialogDescription>
              Your profile will be hidden from Browse Builders immediately. You can reactivate any time. Please tell us why you're leaving.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <Label className="text-sm font-medium">Reason *</Label>
            <Select value={optOutReason} onValueChange={setOptOutReason}>
              <SelectTrigger>
                <SelectValue placeholder="Select a reason…" />
              </SelectTrigger>
              <SelectContent>
                {BUILDER_OPT_OUT_REASONS.map((r) => (
                  <SelectItem key={r} value={r}>{r}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setOptOutOpen(false)}>Cancel</Button>
            <Button
              variant="destructive"
              size="sm"
              disabled={!optOutReason || optOutMutation.isPending}
              onClick={() => optOutMutation.mutate(optOutReason)}
            >
              {optOutMutation.isPending ? "Opting out…" : "Confirm opt-out"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}