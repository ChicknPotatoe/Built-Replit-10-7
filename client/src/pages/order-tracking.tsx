import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams } from "wouter";
import { useState } from "react";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { MessageThread } from "@/components/message-thread";
import {
  CheckCircle,
  Clock,
  Truck,
  MessageCircle,
  Calendar,
  AlertCircle,
  Star,
  Package,
  CreditCard,
  Hammer,
  ThumbsUp,
  ImageIcon,
} from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

const STATUS_STEPS = [
  { key: "submitted",       label: "Request Submitted",  icon: Clock },
  { key: "quoted",          label: "Quote Received",     icon: CreditCard },
  { key: "deposit_pending", label: "Deposit",            icon: CreditCard },
  { key: "in_progress",     label: "In Production",      icon: Hammer },
  { key: "ready_to_ship",   label: "Ready to Ship",      icon: Package },
  { key: "delivered",       label: "Delivered",          icon: Truck },
  { key: "completed",       label: "Completed",          icon: CheckCircle },
];

const LEGACY_MAP: Record<string, string> = {
  pending:  "submitted",
  accepted: "deposit_pending",
  draft:    "submitted",
};

function normalise(status: string) {
  return LEGACY_MAP[status] ?? status;
}

function stepIndex(status: string) {
  const n = normalise(status);
  return STATUS_STEPS.findIndex(s => s.key === n);
}

function statusLabel(status: string) {
  const n = normalise(status);
  return STATUS_STEPS.find(s => s.key === n)?.label ?? status.replace(/_/g, " ");
}

function statusBadgeClass(status: string) {
  const map: Record<string, string> = {
    submitted:       "bg-yellow-100 text-yellow-800",
    pending:         "bg-yellow-100 text-yellow-800",
    quoted:          "bg-blue-100 text-blue-800",
    deposit_pending: "bg-orange-100 text-orange-800",
    accepted:        "bg-orange-100 text-orange-800",
    in_progress:     "bg-purple-100 text-purple-800",
    ready_to_ship:   "bg-teal-100 text-teal-800",
    delivered:       "bg-green-100 text-green-800",
    completed:       "bg-emerald-100 text-emerald-800",
    cancelled:       "bg-red-100 text-red-800",
  };
  return map[status] ?? "bg-gray-100 text-gray-800";
}

export default function OrderTracking() {
  const params = useParams();
  const { toast } = useToast();
  const { user } = useAuth();
  const [showMessages, setShowMessages] = useState(false);

  const orderId = params.id as string;

  const { data: order, isLoading } = useQuery({
    queryKey: ["/api/orders", orderId],
    queryFn: async () => {
      const r = await fetch(`/api/orders/${orderId}`);
      if (!r.ok) throw new Error("Order not found");
      return r.json();
    },
  });

  const { data: milestones = [] } = useQuery({
    queryKey: ["/api/orders", orderId, "milestones"],
    queryFn: async () => {
      const r = await fetch(`/api/orders/${orderId}/milestones`);
      if (!r.ok) return [];
      return r.json();
    },
    enabled: !!orderId,
  });

  const { data: quotes = [] } = useQuery({
    queryKey: ["/api/orders", orderId, "quotes"],
    queryFn: async () => {
      const r = await fetch(`/api/orders/${orderId}/quotes`);
      if (!r.ok) return [];
      return r.json();
    },
    enabled: !!orderId,
  });

  const { data: messages = [] } = useQuery({
    queryKey: ["/api/orders", orderId, "messages"],
    queryFn: async () => {
      const r = await fetch(`/api/orders/${orderId}/messages`);
      if (!r.ok) return [];
      return r.json();
    },
  });

  function invalidate() {
    queryClient.invalidateQueries({ queryKey: ["/api/orders", orderId] });
    queryClient.invalidateQueries({ queryKey: ["/api/orders", orderId, "quotes"] });
  }

  const acceptQuoteMutation = useMutation({
    mutationFn: () => apiRequest("POST", `/api/orders/${orderId}/accept-quote`, {}),
    onSuccess: () => { invalidate(); toast({ title: "Quote accepted!" }); },
    onError:   () => toast({ title: "Error", description: "Failed to accept quote.", variant: "destructive" }),
  });

  const declineQuoteMutation = useMutation({
    mutationFn: () => apiRequest("POST", `/api/orders/${orderId}/decline-quote`, {}),
    onSuccess: () => { invalidate(); toast({ title: "Quote declined" }); },
    onError:   () => toast({ title: "Error", description: "Failed to decline quote.", variant: "destructive" }),
  });

  const confirmDeliveryMutation = useMutation({
    mutationFn: () => apiRequest("POST", `/api/orders/${orderId}/confirm-delivery`, {}),
    onSuccess: () => { invalidate(); toast({ title: "Delivery confirmed! Thank you." }); },
    onError:   () => toast({ title: "Error", description: "Failed to confirm delivery.", variant: "destructive" }),
  });

  const completeMutation = useMutation({
    mutationFn: () => apiRequest("POST", `/api/orders/${orderId}/complete`, {}),
    onSuccess: () => { invalidate(); toast({ title: "Order completed!" }); },
    onError:   () => toast({ title: "Error", description: "Failed to mark complete.", variant: "destructive" }),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-5xl mx-auto px-4 py-12">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/3" />
            <div className="h-48 bg-gray-200 rounded-lg" />
            <div className="h-48 bg-gray-200 rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-5xl mx-auto px-4 py-12 text-center">
          <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-neutral mb-2">Order Not Found</h1>
          <p className="text-neutral-light">The order you're looking for doesn't exist or you don't have access.</p>
        </div>
      </div>
    );
  }

  const currentStep = stepIndex(order.status);
  const isBuyer     = user?.id === order.buyerId;
  const pendingQuote = quotes.find((q: any) => q.status === "pending");

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page header */}
        <div className="mb-8">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <h1 className="font-playfair text-3xl font-bold text-neutral mb-1">{order.title}</h1>
              <p className="text-neutral-light capitalize">{order.category?.replace(/_/g, " ")}</p>
            </div>
            <Badge className={`${statusBadgeClass(order.status)} capitalize px-3 py-1 text-sm`}>
              {statusLabel(order.status)}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left column: progress + milestones */}
          <div className="lg:col-span-2 space-y-6">

            {/* 7-step status track */}
            {order.status !== "cancelled" && (
              <Card>
                <CardHeader><CardTitle>Order Progress</CardTitle></CardHeader>
                <CardContent>
                  <ol className="relative ml-4 border-l border-gray-200 space-y-6">
                    {STATUS_STEPS.map((step, i) => {
                      const done    = i < currentStep;
                      const active  = i === currentStep;
                      const pending = i > currentStep;
                      const Icon = step.icon;
                      return (
                        <li key={step.key} className="ml-6">
                          <span className={`absolute -left-3.5 flex h-7 w-7 items-center justify-center rounded-full border-2
                            ${done   ? "bg-primary border-primary text-white"   : ""}
                            ${active ? "bg-white border-primary text-primary"  : ""}
                            ${pending? "bg-white border-gray-300 text-gray-400": ""}
                          `}>
                            {done ? <CheckCircle className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                          </span>
                          <p className={`font-medium text-sm ${active ? "text-primary" : done ? "text-neutral" : "text-gray-400"}`}>
                            {step.label}
                          </p>
                        </li>
                      );
                    })}
                  </ol>
                </CardContent>
              </Card>
            )}

            {/* Quote review (buyer action) */}
            {order.status === "quoted" && isBuyer && pendingQuote && (
              <Card className="border border-blue-200 bg-blue-50/40">
                <CardHeader><CardTitle className="text-blue-800">Quote Received</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-neutral-light">Amount</span>
                      <p className="font-bold text-2xl text-neutral">${parseFloat(pendingQuote.amount).toLocaleString()}</p>
                    </div>
                    {pendingQuote.depositPct && (
                      <div>
                        <span className="text-neutral-light">Deposit required</span>
                        <p className="font-semibold text-neutral">{pendingQuote.depositPct}% (${(parseFloat(pendingQuote.amount) * pendingQuote.depositPct / 100).toFixed(0)})</p>
                      </div>
                    )}
                    {pendingQuote.leadTimeWeeks && (
                      <div>
                        <span className="text-neutral-light">Lead time</span>
                        <p className="font-semibold text-neutral">{pendingQuote.leadTimeWeeks} weeks</p>
                      </div>
                    )}
                  </div>
                  {pendingQuote.notes && (
                    <p className="text-sm text-neutral-light italic border-l-4 border-blue-300 pl-3">{pendingQuote.notes}</p>
                  )}
                  <div className="flex gap-3 pt-2">
                    <Button
                      onClick={() => acceptQuoteMutation.mutate()}
                      disabled={acceptQuoteMutation.isPending}
                      className="bg-primary hover:bg-primary/90"
                    >
                      <ThumbsUp className="h-4 w-4 mr-2" /> Accept Quote
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => declineQuoteMutation.mutate()}
                      disabled={declineQuoteMutation.isPending}
                    >
                      Decline
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Confirm delivery (buyer action) */}
            {order.status === "ready_to_ship" && isBuyer && (
              <Card className="border border-teal-200 bg-teal-50/40">
                <CardContent className="p-6 flex items-center justify-between flex-wrap gap-4">
                  <div>
                    <p className="font-semibold text-teal-800">Your piece is ready!</p>
                    <p className="text-sm text-neutral-light">Confirm once you've received it.</p>
                  </div>
                  <Button
                    onClick={() => confirmDeliveryMutation.mutate()}
                    disabled={confirmDeliveryMutation.isPending}
                    className="bg-teal-600 hover:bg-teal-700 text-white"
                  >
                    <Truck className="h-4 w-4 mr-2" /> Confirm Delivery
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Mark complete (buyer, after delivered) */}
            {order.status === "delivered" && isBuyer && (
              <Card className="border border-emerald-200 bg-emerald-50/40">
                <CardContent className="p-6 flex items-center justify-between flex-wrap gap-4">
                  <div>
                    <p className="font-semibold text-emerald-800">Delivery confirmed</p>
                    <p className="text-sm text-neutral-light">When you're happy, mark the order complete and leave a review.</p>
                  </div>
                  <Button
                    onClick={() => completeMutation.mutate()}
                    disabled={completeMutation.isPending}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" /> Mark Complete
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Milestone feed */}
            {milestones.length > 0 && (
              <Card>
                <CardHeader><CardTitle className="flex items-center gap-2"><Hammer className="h-5 w-5" /> Build Progress</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  {milestones.map((m: any) => (
                    <div key={m.id} className="flex gap-4 pb-4 border-b last:border-b-0 last:pb-0">
                      {m.photoUrl ? (
                        <img src={m.photoUrl} alt={m.title} className="w-20 h-20 object-cover rounded-lg flex-shrink-0" />
                      ) : (
                        <div className="w-20 h-20 bg-gray-100 rounded-lg flex-shrink-0 flex items-center justify-center">
                          <ImageIcon className="h-6 w-6 text-gray-400" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-neutral">{m.title}</p>
                        {m.note && <p className="text-sm text-neutral-light mt-1">{m.note}</p>}
                        <p className="text-xs text-gray-400 mt-1">{new Date(m.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Order description */}
            <Card>
              <CardHeader><CardTitle>Order Details</CardTitle></CardHeader>
              <CardContent className="space-y-3 text-sm">
                <p className="text-neutral-light">{order.description}</p>
                {order.parameters && Object.keys(order.parameters).length > 0 && (
                  <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t">
                    {Object.entries(order.parameters).map(([k, v]) => (
                      <div key={k}>
                        <span className="text-neutral-light capitalize">{k.replace(/_/g, " ")}: </span>
                        <span className="font-medium text-neutral">{String(v)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right sidebar */}
          <div className="space-y-6">
            {/* Pricing card */}
            <Card>
              <CardHeader><CardTitle>Pricing</CardTitle></CardHeader>
              <CardContent className="space-y-3 text-sm">
                {order.budget && (
                  <div className="flex justify-between">
                    <span className="text-neutral-light">Budget</span>
                    <span className="font-semibold">${order.budget}</span>
                  </div>
                )}
                {order.quotedPrice && (
                  <div className="flex justify-between">
                    <span className="text-neutral-light">Quoted Price</span>
                    <span className="font-semibold">${parseFloat(order.quotedPrice).toLocaleString()}</span>
                  </div>
                )}
                {order.finalPrice && (
                  <div className="flex justify-between">
                    <span className="text-neutral-light">Final Price</span>
                    <span className="font-bold text-primary">${parseFloat(order.finalPrice).toLocaleString()}</span>
                  </div>
                )}
                {!order.quotedPrice && !order.finalPrice && !order.budget && (
                  <p className="text-neutral-light italic">Pricing to be quoted</p>
                )}
              </CardContent>
            </Card>

            {/* Builder info */}
            {order.builder && (
              <Card>
                <CardHeader><CardTitle>Builder</CardTitle></CardHeader>
                <CardContent>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={order.builder.user?.profileImageUrl} />
                      <AvatarFallback>{order.builder.businessName?.[0] ?? "B"}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold text-neutral">
                        {order.builder.businessName ?? `${order.builder.user?.firstName} ${order.builder.user?.lastName}`}
                      </p>
                      <div className="flex items-center gap-1 text-sm text-neutral-light">
                        <Star className="h-3 w-3 text-yellow-400 fill-current" />
                        {parseFloat(order.builder.rating ?? "0").toFixed(1)}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Timeline */}
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><Calendar className="h-4 w-4" /> Timeline</CardTitle></CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-neutral-light">Submitted</span>
                  <span className="font-semibold">{new Date(order.createdAt).toLocaleDateString()}</span>
                </div>
                {order.estimatedCompletion && (
                  <div className="flex justify-between">
                    <span className="text-neutral-light">Est. completion</span>
                    <span className="font-semibold">{new Date(order.estimatedCompletion).toLocaleDateString()}</span>
                  </div>
                )}
                {order.actualCompletion && (
                  <div className="flex justify-between">
                    <span className="text-neutral-light">Completed</span>
                    <span className="font-semibold text-primary">{new Date(order.actualCompletion).toLocaleDateString()}</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Actions */}
            <Card>
              <CardContent className="p-5 space-y-3">
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => setShowMessages(true)}
                >
                  <MessageCircle className="h-4 w-4 mr-2" /> Message Builder
                </Button>
                {order.status === "completed" && (
                  <Button variant="outline" className="w-full">
                    <Star className="h-4 w-4 mr-2" /> Leave Review
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Messages modal */}
      {showMessages && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-hidden">
            <div className="p-5 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-neutral">Messages</h2>
              <Button variant="ghost" size="sm" onClick={() => setShowMessages(false)}>✕</Button>
            </div>
            <div className="h-96 overflow-y-auto">
              <MessageThread
                orderId={orderId}
                messages={messages}
                onMessageSent={() => queryClient.invalidateQueries({ queryKey: ["/api/orders", orderId, "messages"] })}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
