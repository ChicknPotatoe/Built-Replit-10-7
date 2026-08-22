import { type ReactNode } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams } from "wouter";
import { useState } from "react";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { MessageThread } from "@/components/message-thread";
import {
  CheckCircle,
  Clock,
  Truck,
  MessageCircle,
  AlertCircle,
  Package,
  CreditCard,
  Hammer,
  ThumbsUp,
  ImageIcon,
  Handshake,
  FileText,
  ThumbsDown,
  Minus,
} from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { BuyerProtectionPanel } from "@/components/buyer-protection-panel";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

const STAGE_LABELS: Record<string, string> = {
  rough_lumber: "Rough Lumber",
  milling: "Milling",
  joinery: "Joinery",
  shaping: "Shaping",
  finish: "Finishing",
  assembly: "Assembly",
};

const STATUS_STEPS = [
  { key: "submitted",       label: "Request Submitted",  icon: Clock },
  { key: "quoted",          label: "Quote Received",     icon: CreditCard },
  { key: "deposit_pending", label: "Deposit",            icon: CreditCard },
  { key: "in_progress",     label: "In Production",      icon: Hammer },
  { key: "ready_to_ship",   label: "Ready to Ship",      icon: Package },
  { key: "delivered",       label: "Delivered",          icon: Truck },
  { key: "completed",       label: "Completed",          icon: CheckCircle },
];

const LEGACY_MAP: Record<string, string> = { pending: "submitted", accepted: "deposit_pending", draft: "submitted" };
function normalise(s: string) { return LEGACY_MAP[s] ?? s; }
function stepIndex(s: string) { return STATUS_STEPS.findIndex(x => x.key === normalise(s)); }
function statusLabel(s: string) { return STATUS_STEPS.find(x => x.key === normalise(s))?.label ?? s.replace(/_/g, " "); }
function statusBadgeClass(s: string) {
  const m: Record<string, string> = {
    submitted: "bg-yellow-100 text-yellow-800", pending: "bg-yellow-100 text-yellow-800",
    quoted: "bg-blue-100 text-blue-800", deposit_pending: "bg-orange-100 text-orange-800",
    accepted: "bg-orange-100 text-orange-800", in_progress: "bg-purple-100 text-purple-800",
    ready_to_ship: "bg-teal-100 text-teal-800", delivered: "bg-green-100 text-green-800",
    completed: "bg-emerald-100 text-emerald-800", cancelled: "bg-red-100 text-red-800",
  };
  return m[s] ?? "bg-gray-100 text-gray-800";
}

// ─── Build Story event types ──────────────────────────────────────────────────
type StoryEvent =
  | { type: "order_created"; at: string; data: any }
  | { type: "quote"; at: string; data: any }
  | { type: "handshake"; at: string; data: any }
  | { type: "milestone"; at: string; data: any }
  | { type: "status"; at: string; label: string; icon: any };

function buildStory(order: any, quotes: any[], milestones: any[]): StoryEvent[] {
  const events: StoryEvent[] = [];

  events.push({ type: "order_created", at: order.createdAt, data: order });

  for (const q of quotes) {
    events.push({ type: "quote", at: q.createdAt, data: q });
    if (q.status === "accepted" && order.handshakeAt) {
      events.push({ type: "handshake", at: order.handshakeAt, data: q });
    }
  }

  for (const m of milestones) {
    events.push({ type: "milestone", at: m.createdAt, data: m });
  }

  const statusEvents: { key: string; label: string; icon: any }[] = [
    { key: "in_progress", label: "Build started", icon: Hammer },
    { key: "ready_to_ship", label: "Ready to ship", icon: Package },
    { key: "delivered", label: "Delivered", icon: Truck },
    { key: "completed", label: "Order complete", icon: CheckCircle },
  ];
  const currentIdx = stepIndex(order.status);
  for (const s of statusEvents) {
    const idx = STATUS_STEPS.findIndex(x => x.key === s.key);
    if (idx < currentIdx || (idx === currentIdx && order.status === s.key)) {
      events.push({ type: "status", at: order.updatedAt ?? order.createdAt, label: s.label, icon: s.icon });
    }
  }

  events.sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime());
  return events;
}

// ─── Review form ──────────────────────────────────────────────────────────────
function ReviewForm({ orderId, onDone }: { orderId: string; onDone: () => void }) {
  const { toast } = useToast();
  const [quality, setQuality] = useState<boolean | null>(null);
  const [timing, setTiming] = useState<boolean | null>(null);
  const [recommend, setRecommend] = useState<"yes" | "depends" | "no" | null>(null);
  const [body, setBody] = useState("");

  const mutation = useMutation({
    mutationFn: () => apiRequest("POST", `/api/orders/${orderId}/review`, { quality, timing, recommend, body }),
    onSuccess: () => { toast({ title: "Review submitted — thank you!" }); onDone(); },
    onError: () => toast({ title: "Error", description: "Could not submit review.", variant: "destructive" }),
  });

  const ynBtn = (label: string, val: boolean, current: boolean | null, set: (v: boolean) => void) => (
    <button
      type="button"
      onClick={() => set(val)}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm border transition-colors ${
        current === val
          ? val ? "bg-emerald-100 border-emerald-400 text-emerald-800" : "bg-red-100 border-red-400 text-red-800"
          : "border-gray-300 text-gray-600 hover:border-gray-400"
      }`}
    >
      {val ? <ThumbsUp className="h-3.5 w-3.5" /> : <ThumbsDown className="h-3.5 w-3.5" />}
      {label}
    </button>
  );

  const recBtn = (label: string, val: "yes" | "depends" | "no", color: string) => (
    <button
      type="button"
      onClick={() => setRecommend(val)}
      className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
        recommend === val ? color : "border-gray-300 text-gray-600 hover:border-gray-400"
      }`}
    >
      {label}
    </button>
  );

  const ready = quality !== null && timing !== null && recommend !== null;

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-5 space-y-5">
      <p className="font-semibold text-neutral text-sm uppercase tracking-wide">Share your experience</p>

      <div className="space-y-3">
        <div>
          <p className="text-sm text-neutral mb-2">Was the craftsmanship what you expected?</p>
          <div className="flex gap-2">
            {ynBtn("Yes", true, quality, setQuality)}
            {ynBtn("No", false, quality, setQuality)}
          </div>
        </div>

        <div>
          <p className="text-sm text-neutral mb-2">Did it arrive on the expected timeline?</p>
          <div className="flex gap-2">
            {ynBtn("Yes", true, timing, setTiming)}
            {ynBtn("No", false, timing, setTiming)}
          </div>
        </div>

        <div>
          <p className="text-sm text-neutral mb-2">Would you recommend this builder?</p>
          <div className="flex gap-2 flex-wrap">
            {recBtn("Yes", "yes", "bg-emerald-100 border-emerald-400 text-emerald-800")}
            {recBtn("Depends", "depends", "bg-yellow-100 border-yellow-400 text-yellow-800")}
            {recBtn("No", "no", "bg-red-100 border-red-400 text-red-800")}
          </div>
        </div>

        <div>
          <p className="text-sm text-neutral mb-1">Anything else? <span className="text-gray-400">(optional)</span></p>
          <Textarea
            placeholder="Share any extra thoughts…"
            value={body}
            onChange={e => setBody(e.target.value)}
            className="min-h-[70px] text-sm"
          />
        </div>
      </div>

      <Button
        onClick={() => mutation.mutate()}
        disabled={!ready || mutation.isPending}
        className="bg-primary hover:bg-primary/90 text-white"
        size="sm"
      >
        {mutation.isPending ? "Submitting…" : "Submit review"}
      </Button>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function OrderTracking() {
  const params = useParams();
  const { toast } = useToast();
  const { user } = useAuth();
  const [showMessages, setShowMessages] = useState(false);
  const [reviewDone, setReviewDone] = useState(false);
  const [showDisputeDialog, setShowDisputeDialog] = useState(false);
  const [disputeReason, setDisputeReason] = useState("work_does_not_match");
  const [disputeDetails, setDisputeDetails] = useState("");

  const orderId = params.id as string;

  const { data: order, isLoading } = useQuery({
    queryKey: ["/api/orders", orderId],
    queryFn: async () => {
      const r = await fetch(`/api/orders/${orderId}`);
      if (!r.ok) throw new Error("Order not found");
      return r.json();
    },
    refetchInterval: 20000,
  });

  const { data: milestones = [] } = useQuery({
    queryKey: ["/api/orders", orderId, "milestones"],
    queryFn: async () => { const r = await fetch(`/api/orders/${orderId}/milestones`); return r.ok ? r.json() : []; },
    enabled: !!orderId,
  });

  const { data: quotes = [] } = useQuery({
    queryKey: ["/api/orders", orderId, "quotes"],
    queryFn: async () => { const r = await fetch(`/api/orders/${orderId}/quotes`); return r.ok ? r.json() : []; },
    enabled: !!orderId,
  });

  const { data: messages = [] } = useQuery({
    queryKey: ["/api/orders", orderId, "messages"],
    queryFn: async () => { const r = await fetch(`/api/orders/${orderId}/messages`); return r.ok ? r.json() : []; },
  });

  const { data: existingReview } = useQuery({
    queryKey: ["/api/orders", orderId, "review"],
    queryFn: async () => { const r = await fetch(`/api/orders/${orderId}/review`); return r.ok ? r.json() : null; },
    enabled: !!orderId,
  });

  const { data: disputes = [] } = useQuery<any[]>({
    queryKey: ["/api/orders", orderId, "disputes"],
    queryFn: async () => {
      const r = await fetch(`/api/orders/${orderId}/disputes`);
      return r.ok ? r.json() : [];
    },
    enabled: !!orderId,
    refetchInterval: 20000,
  });

  function inv() {
    queryClient.invalidateQueries({ queryKey: ["/api/orders", orderId] });
    queryClient.invalidateQueries({ queryKey: ["/api/orders", orderId, "quotes"] });
  }

  const acceptQuote  = useMutation({ mutationFn: () => apiRequest("POST", `/api/orders/${orderId}/accept-quote`, {}),  onSuccess: () => { inv(); toast({ title: "Quote accepted! 🤝" }); }, onError: () => toast({ title: "Error", description: "Failed to accept quote.", variant: "destructive" }) });
  const declineQuote = useMutation({ mutationFn: () => apiRequest("POST", `/api/orders/${orderId}/decline-quote`, {}), onSuccess: () => { inv(); toast({ title: "Quote declined" }); },         onError: () => toast({ title: "Error", description: "Failed to decline quote.", variant: "destructive" }) });
  const confirmDel   = useMutation({ mutationFn: () => apiRequest("POST", `/api/orders/${orderId}/confirm-delivery`, {}), onSuccess: () => { inv(); toast({ title: "Delivery confirmed!" }); }, onError: () => toast({ title: "Error", variant: "destructive" }) });
  const complete     = useMutation({ mutationFn: () => apiRequest("POST", `/api/orders/${orderId}/complete`, {}),       onSuccess: () => { inv(); toast({ title: "Order marked complete!" }); }, onError: () => toast({ title: "Error", variant: "destructive" }) });
  const createDispute = useMutation({
    mutationFn: () => apiRequest("POST", `/api/orders/${orderId}/disputes`, { reason: disputeReason, details: disputeDetails }),
    onSuccess: () => {
      setShowDisputeDialog(false);
      setDisputeDetails("");
      queryClient.invalidateQueries({ queryKey: ["/api/orders", orderId, "disputes"] });
      toast({ title: "Concern sent for review", description: "The Built team has been notified and will review the order context." });
    },
    onError: (error: any) => toast({ title: "Could not send concern", description: error.message || "Please add more detail and try again.", variant: "destructive" }),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-3xl mx-auto px-4 py-12">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/3" />
            <div className="h-40 bg-gray-200 rounded-xl" />
            <div className="h-40 bg-gray-200 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-3xl mx-auto px-4 py-12 text-center">
          <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-neutral mb-2">Order Not Found</h1>
          <p className="text-neutral-light">The order you're looking for doesn't exist or you don't have access.</p>
        </div>
      </div>
    );
  }

  const isBuyer = user?.id === order.buyerId;
  const pendingQuote = quotes.find((q: any) => q.status === "pending");
  const story = buildStory(order, quotes, milestones);
  const showReview = isBuyer && order.status === "completed" && !existingReview && !reviewDone;

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        {/* Page header */}
        <div className="mb-6 flex items-start justify-between flex-wrap gap-3">
          <div>
            <h1 className="font-playfair text-2xl font-bold text-neutral mb-0.5">{order.title}</h1>
            <p className="text-sm text-neutral-light capitalize">{order.category?.replace(/_/g, " ")}</p>
          </div>
          <div className="flex items-center gap-3">
            <Badge className={`${statusBadgeClass(order.status)} capitalize px-3 py-1 text-sm`}>
              {statusLabel(order.status)}
            </Badge>
            <Button variant="outline" size="sm" onClick={() => setShowMessages(true)}>
              <MessageCircle className="h-4 w-4 mr-1.5" /> Message
            </Button>
            {isBuyer && (
              <Button variant="outline" size="sm" className="border-amber-200 text-amber-800 hover:bg-amber-50" onClick={() => setShowDisputeDialog(true)}>
                <AlertCircle className="h-4 w-4 mr-1.5" /> Report concern
              </Button>
            )}
          </div>
        </div>

        {/* ── Build Story timeline ─────────────────────────────────────── */}
        <div className="relative">
          {/* vertical line */}
          <div className="absolute left-4 top-0 bottom-0 w-px bg-gray-200" />

          <div className="space-y-0">
            {story.map((ev, i) => {
              const isLast = i === story.length - 1;

              if (ev.type === "order_created") {
                return (
                  <StoryRow key={i} icon={<FileText className="h-4 w-4" />} dot="bg-gray-400" last={isLast}>
                    <p className="text-sm font-semibold text-neutral">Order submitted</p>
                    <p className="text-xs text-neutral-light mt-0.5 line-clamp-2">{ev.data.description}</p>
                    <p className="text-xs text-gray-400 mt-1">{new Date(ev.at).toLocaleDateString()}</p>
                  </StoryRow>
                );
              }

              if (ev.type === "quote") {
                const q = ev.data;
                const isPending = q.status === "pending" && order.status === "quoted";
                return (
                  <StoryRow key={i} icon={<CreditCard className="h-4 w-4" />} dot="bg-blue-400" last={isLast && !isPending}>
                    <p className="text-sm font-semibold text-neutral">
                      Quote received {q.status === "declined" && <span className="text-red-500 font-normal">(declined)</span>}
                    </p>
                    <div className="flex flex-wrap gap-4 mt-1">
                      <span className="text-base font-bold text-neutral">${parseFloat(q.amount).toLocaleString()}</span>
                      {q.depositPct && <span className="text-xs text-neutral-light self-end">{q.depositPct}% deposit</span>}
                      {q.leadTimeWeeks && <span className="text-xs text-neutral-light self-end">{q.leadTimeWeeks} wk lead</span>}
                    </div>
                    {q.notes && <p className="text-xs text-neutral-light italic border-l-2 border-blue-200 pl-2 mt-1">{q.notes}</p>}
                    <p className="text-xs text-gray-400 mt-1">{new Date(ev.at).toLocaleDateString()}</p>

                    {/* Buyer action inline */}
                    {isPending && isBuyer && (
                      <div className="mt-3 space-y-3">
                        <BuyerProtectionPanel compact />
                        <div className="flex gap-2">
                          <Button size="sm" className="bg-primary hover:bg-primary/90" onClick={() => acceptQuote.mutate()} disabled={acceptQuote.isPending}>
                            <ThumbsUp className="h-3.5 w-3.5 mr-1.5" /> Accept &amp; Lock In
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => declineQuote.mutate()} disabled={declineQuote.isPending}>Decline</Button>
                        </div>
                      </div>
                    )}
                  </StoryRow>
                );
              }

              if (ev.type === "handshake") {
                return (
                  <StoryRow key={i} icon={<Handshake className="h-4 w-4" />} dot="bg-primary" last={isLast}>
                    <p className="text-sm font-semibold text-primary">You're locked in — let's build.</p>
                    <p className="text-xs text-neutral-light mt-0.5">Quote accepted · build begins soon</p>
                    <p className="text-xs text-gray-400 mt-1">{new Date(ev.at).toLocaleDateString()}</p>
                  </StoryRow>
                );
              }

              if (ev.type === "milestone") {
                const m = ev.data;
                return (
                  <StoryRow key={i} icon={<Hammer className="h-4 w-4" />} dot="bg-amber-400" last={isLast}>
                    <div className="flex items-start gap-3">
                      {m.photoUrl ? (
                        <img src={m.photoUrl} alt={m.title} className="w-16 h-16 object-cover rounded-lg flex-shrink-0" />
                      ) : (
                        <div className="w-16 h-16 bg-gray-100 rounded-lg flex-shrink-0 flex items-center justify-center">
                          <ImageIcon className="h-5 w-5 text-gray-400" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-sm font-semibold text-neutral">{m.title}</p>
                          {m.stage && (
                            <span className="text-[10px] uppercase tracking-wide bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded">
                              {STAGE_LABELS[m.stage] ?? m.stage}
                            </span>
                          )}
                        </div>
                        {m.note && <p className="text-xs text-neutral-light mt-0.5">{m.note}</p>}
                        <p className="text-xs text-gray-400 mt-1">{new Date(ev.at).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </StoryRow>
                );
              }

              if (ev.type === "status") {
                const Icon = ev.icon;
                const isDelivered = ev.label === "Delivered" || ev.label === "Ready to ship";
                const isComplete  = ev.label === "Order complete";
                return (
                  <StoryRow key={i} icon={<Icon className="h-4 w-4" />} dot={isComplete ? "bg-emerald-500" : isDelivered ? "bg-teal-500" : "bg-purple-400"} last={isLast}>
                    <p className="text-sm font-semibold text-neutral">{ev.label}</p>

                    {/* Buyer actions */}
                    {ev.label === "Ready to ship" && isBuyer && order.status === "ready_to_ship" && (
                      <Button size="sm" className="mt-2 bg-teal-600 hover:bg-teal-700 text-white" onClick={() => confirmDel.mutate()} disabled={confirmDel.isPending}>
                        <Truck className="h-3.5 w-3.5 mr-1.5" /> Confirm Delivery
                      </Button>
                    )}
                    {ev.label === "Delivered" && isBuyer && order.status === "delivered" && (
                      <Button size="sm" className="mt-2 bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => complete.mutate()} disabled={complete.isPending}>
                        <CheckCircle className="h-3.5 w-3.5 mr-1.5" /> Mark Complete
                      </Button>
                    )}
                  </StoryRow>
                );
              }

              return null;
            })}

            {/* Review prompt — always last if eligible */}
            {showReview && (
              <StoryRow icon={<ThumbsUp className="h-4 w-4" />} dot="bg-amber-500" last>
                <ReviewForm orderId={orderId} onDone={() => { setReviewDone(true); queryClient.invalidateQueries({ queryKey: ["/api/orders", orderId, "review"] }); }} />
              </StoryRow>
            )}

            {existingReview && (
              <StoryRow icon={<CheckCircle className="h-4 w-4" />} dot="bg-emerald-400" last>
                <p className="text-sm font-semibold text-neutral">Review submitted</p>
                <div className="flex flex-wrap gap-3 mt-1 text-xs text-neutral-light">
                  <span>Quality: <strong>{existingReview.quality ? "Yes" : "No"}</strong></span>
                  <span>On time: <strong>{existingReview.timing ? "Yes" : "No"}</strong></span>
                  <span>Recommend: <strong className="capitalize">{existingReview.recommend}</strong></span>
                </div>
                {existingReview.body && <p className="text-xs text-neutral-light italic mt-1">{existingReview.body}</p>}
              </StoryRow>
            )}
          </div>
        </div>

        {disputes.length > 0 && (
          <Card className="mt-8 border-amber-200">
            <CardContent className="p-5 space-y-4">
              <div>
                <p className="font-semibold text-neutral">Concern review</p>
                <p className="text-sm text-neutral-light">A concern does not change your order automatically. The Built team reviews the order context and keeps this history updated.</p>
              </div>
              {disputes.map((dispute: any) => (
                <div key={dispute.id} className="rounded-lg border border-gray-100 p-3 space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium capitalize">{String(dispute.reason).replace(/_/g, " ")}</p>
                    <Badge className={dispute.status === "resolved" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}>
                      {String(dispute.status).replace(/_/g, " ")}
                    </Badge>
                  </div>
                  <p className="text-sm text-neutral-light">{dispute.details}</p>
                  {Array.isArray(dispute.events) && dispute.events.map((event: any, index: number) => (
                    <p key={index} className="text-xs text-muted-foreground">
                      {new Date(event.createdAt).toLocaleDateString()}: {event.note}
                    </p>
                  ))}
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Sidebar cards row */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Pricing */}
          <Card>
            <CardContent className="p-4 space-y-2 text-sm">
              <p className="font-semibold text-neutral text-xs uppercase tracking-wide mb-2">Pricing</p>
              {order.budget && <div className="flex justify-between"><span className="text-neutral-light">Budget</span><span className="font-medium">${order.budget}</span></div>}
              {order.quotedPrice && <div className="flex justify-between"><span className="text-neutral-light">Quoted</span><span className="font-medium">${parseFloat(order.quotedPrice).toLocaleString()}</span></div>}
              {order.finalPrice && <div className="flex justify-between"><span className="text-neutral-light">Final</span><span className="font-bold text-primary">${parseFloat(order.finalPrice).toLocaleString()}</span></div>}
              {!order.budget && !order.quotedPrice && !order.finalPrice && <p className="text-neutral-light italic">Pricing to be quoted</p>}
            </CardContent>
          </Card>

          {/* Builder */}
          {order.builder ? (
            <Card>
              <CardContent className="p-4">
                <p className="font-semibold text-neutral text-xs uppercase tracking-wide mb-3">Builder</p>
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={order.builder.user?.profileImageUrl} />
                    <AvatarFallback>{order.builder.businessName?.[0] ?? "B"}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold text-sm text-neutral">
                      {order.builder.businessName ?? `${order.builder.user?.firstName} ${order.builder.user?.lastName}`}
                    </p>
                    <a href={`/builder/${order.builder.id}`} className="text-xs text-primary hover:underline">View profile</a>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-4">
                <p className="font-semibold text-neutral text-xs uppercase tracking-wide mb-1">Builder</p>
                <p className="text-sm text-neutral-light">Awaiting a builder to quote</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Messages modal */}
      <Dialog open={showDisputeDialog} onOpenChange={setShowDisputeDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Report a concern</DialogTitle>
            <DialogDescription>
              Tell us what is wrong. This creates a private review task for the Built team and does not cancel your order automatically.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="dispute-reason">What best describes the concern?</Label>
              <select
                id="dispute-reason"
                value={disputeReason}
                onChange={(event) => setDisputeReason(event.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="work_does_not_match">The work does not match the agreement</option>
                <option value="missed_timeline">The timeline has been missed</option>
                <option value="damage_or_delivery">Damage or delivery issue</option>
                <option value="payment_question">Payment question</option>
                <option value="other">Something else</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="dispute-details">What happened?</Label>
              <Textarea
                id="dispute-details"
                value={disputeDetails}
                onChange={(event) => setDisputeDetails(event.target.value)}
                placeholder="Include the agreed milestone, what you observed, and what you have already discussed."
                className="min-h-[120px]"
              />
              <p className="text-xs text-muted-foreground">Please include at least 10 characters. Keep payment details out of this form.</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDisputeDialog(false)}>Cancel</Button>
            <Button
              className="bg-amber-700 hover:bg-amber-800"
              disabled={createDispute.isPending || disputeDetails.trim().length < 10}
              onClick={() => createDispute.mutate()}
            >
              {createDispute.isPending ? "Sending…" : "Send for review"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {showMessages && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-hidden">
            <div className="p-5 border-b flex items-center justify-between">
              <h2 className="text-lg font-semibold text-neutral">Messages</h2>
              <Button variant="ghost" size="sm" onClick={() => setShowMessages(false)}>✕</Button>
            </div>
            <div className="h-96 overflow-y-auto">
              <MessageThread orderId={orderId} messages={messages} onMessageSent={() => queryClient.invalidateQueries({ queryKey: ["/api/orders", orderId, "messages"] })} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Timeline row helper ──────────────────────────────────────────────────────
function StoryRow({ icon, dot, children, last }: { icon: ReactNode; dot: string; children: ReactNode; last?: boolean }) {
  return (
    <div className="relative pl-10 pb-6">
      {/* connector */}
      {!last && <div className="absolute left-[15px] top-7 bottom-0 w-px bg-gray-200" />}
      {/* dot */}
      <div className={`absolute left-1 top-1 h-7 w-7 rounded-full ${dot} flex items-center justify-center text-white z-10`}>
        {icon}
      </div>
      <div className="pt-0.5">{children}</div>
    </div>
  );
}
