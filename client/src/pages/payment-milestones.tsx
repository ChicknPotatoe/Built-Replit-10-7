import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { 
  CreditCard, 
  CheckCircle, 
  Clock, 
  DollarSign, 
  AlertCircle,
  Calendar,
  Package,
  Truck,
  Star
} from 'lucide-react';
import { BuyerProtectionPanel } from '@/components/buyer-protection-panel';

// Initialize Stripe
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

interface PaymentMilestone {
  id: string;
  title: string;
  description: string;
  amount: number;
  percentage: number;
  status: 'pending' | 'ready' | 'paid' | 'completed';
  dueDate?: string;
  completedDate?: string;
}

const PaymentForm = ({ milestone, onSuccess }: { milestone: PaymentMilestone; onSuccess: () => void }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements) return;

    setIsProcessing(true);

    try {
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: window.location.origin + `/payment/success?milestone=${milestone.id}`,
        },
      });

      if (error) {
        toast({
          title: 'Payment Failed',
          description: error.message,
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Payment Successful',
          description: `Payment for ${milestone.title} has been processed.`,
        });
        onSuccess();
      }
    } catch (error) {
      toast({
        title: 'Payment Error',
        description: 'An unexpected error occurred. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="p-4 bg-muted rounded-lg">
        <h3 className="font-semibold mb-2">{milestone.title}</h3>
        <p className="text-sm text-muted-foreground mb-2">{milestone.description}</p>
        <div className="flex items-center justify-between">
          <span className="text-lg font-bold">${milestone.amount}</span>
          <Badge variant="secondary">{milestone.percentage}% of total</Badge>
        </div>
      </div>
      
      <PaymentElement />
      
      <Button type="submit" disabled={!stripe || isProcessing} className="w-full">
        {isProcessing ? 'Processing...' : `Pay $${milestone.amount}`}
      </Button>
    </form>
  );
};

export default function PaymentMilestones() {
  const params = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const orderId = params.id as string;
  const [selectedMilestone, setSelectedMilestone] = useState<PaymentMilestone | null>(null);
  const [clientSecret, setClientSecret] = useState<string>('');

  const { data: order } = useQuery({
    queryKey: ['/api/orders', orderId],
    queryFn: async () => {
      const response = await fetch(`/api/orders/${orderId}`);
      return response.json();
    },
  });

  const { data: paymentCheckpointRows = [] } = useQuery({
    queryKey: ['/api/orders', orderId, 'payment-checkpoints'],
    queryFn: async () => {
      const response = await fetch(`/api/orders/${orderId}/payment-checkpoints`);
      if (!response.ok) throw new Error("Could not load the payment schedule.");
      return response.json();
    },
  });

  const rawPaymentMilestones = paymentCheckpointRows as Omit<PaymentMilestone, "percentage">[];
  const quotedTotal = rawPaymentMilestones.reduce((sum, milestone) => sum + Number(milestone.amount), 0);
  const paymentMilestones: PaymentMilestone[] = rawPaymentMilestones.map((milestone) => ({
    ...milestone,
    percentage: quotedTotal > 0 ? Math.round((Number(milestone.amount) / quotedTotal) * 100) : 0,
  }));

  const createPaymentIntentMutation = useMutation({
    mutationFn: async (milestoneId: string) => {
      const response = await fetch('/api/create-payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, milestoneId }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.message || "Could not prepare this payment.");
      }
      return response.json();
    },
    onSuccess: (data) => {
      setClientSecret(data.clientSecret);
    },
  });

  const handlePayment = async (milestone: PaymentMilestone) => {
    if (milestone.status !== 'ready') return;
    
    setSelectedMilestone(milestone);
    createPaymentIntentMutation.mutate(milestone.id);
  };

  const onPaymentSuccess = async () => {
    if (selectedMilestone) {
      await fetch(`/api/orders/${orderId}/payment-checkpoints/${selectedMilestone.id}/refresh`, { method: "POST" });
    }
    queryClient.invalidateQueries({ queryKey: ['/api/orders', orderId, 'payment-checkpoints'] });
    setSelectedMilestone(null);
    setClientSecret('');
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'ready':
        return <Clock className="h-5 w-5 text-blue-500" />;
      case 'pending':
        return <AlertCircle className="h-5 w-5 text-yellow-500" />;
      default:
        return <Clock className="h-5 w-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'ready':
        return 'bg-blue-100 text-blue-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const totalPaid = paymentMilestones?.reduce((sum: number, milestone: PaymentMilestone) => 
    sum + (milestone.status === 'paid' ? milestone.amount : 0), 0) || 0;
  
  const totalAmount = paymentMilestones?.reduce((sum: number, milestone: PaymentMilestone) => 
    sum + milestone.amount, 0) || 0;
  
  const progressPercentage = totalAmount > 0 ? (totalPaid / totalAmount) * 100 : 0;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Payment Milestones</h1>
        <p className="text-muted-foreground">
          Track and manage payments for your custom furniture project
        </p>
      </div>

      <div className="mb-8">
        <BuyerProtectionPanel />
      </div>

      {/* Progress Overview */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Payment Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Total Progress</span>
              <span className="text-sm text-muted-foreground">
                ${totalPaid} of ${totalAmount} paid
              </span>
            </div>
            <Progress value={progressPercentage} className="h-2" />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>{Math.round(progressPercentage)}% Complete</span>
              <span>${totalAmount - totalPaid} remaining</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Milestones */}
      <div className="space-y-4">
        {paymentMilestones.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-sm text-muted-foreground">
              Your payment schedule will appear here after a quote is accepted.
            </CardContent>
          </Card>
        ) : paymentMilestones.map((milestone: PaymentMilestone, index: number) => (
          <Card key={milestone.id} className="relative">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className="flex flex-col items-center">
                    {getStatusIcon(milestone.status)}
                    {index < paymentMilestones.length - 1 && (
                      <div className="w-px h-16 bg-border mt-2" />
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold text-lg">{milestone.title}</h3>
                      <Badge className={getStatusColor(milestone.status)}>
                        {milestone.status}
                      </Badge>
                    </div>
                    
                    <p className="text-muted-foreground mb-3">
                      {milestone.description}
                    </p>
                    
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      {milestone.dueDate && (
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          Due: {new Date(milestone.dueDate).toLocaleDateString()}
                        </div>
                      )}
                      {milestone.completedDate && (
                        <div className="flex items-center gap-1">
                          <CheckCircle className="h-4 w-4" />
                          Completed: {new Date(milestone.completedDate).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="text-2xl font-bold mb-2">${milestone.amount}</div>
                  <div className="text-sm text-muted-foreground mb-3">
                    {milestone.percentage}% of total
                  </div>
                  
                  {milestone.status === 'ready' && (
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button onClick={() => handlePayment(milestone)}>
                          <CreditCard className="h-4 w-4 mr-2" />
                          Pay Now
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-md">
                        <DialogHeader>
                          <DialogTitle>Payment Checkout</DialogTitle>
                        </DialogHeader>
                        
                        {clientSecret && selectedMilestone && (
                          <Elements stripe={stripePromise} options={{ clientSecret }}>
                            <PaymentForm 
                              milestone={selectedMilestone} 
                              onSuccess={onPaymentSuccess}
                            />
                          </Elements>
                        )}
                      </DialogContent>
                    </Dialog>
                  )}
                  
                  {milestone.status === 'paid' && (
                    <Badge variant="secondary" className="bg-green-100 text-green-800">
                      ✓ Paid
                    </Badge>
                  )}
                  
                  {milestone.status === 'pending' && (
                    <Badge variant="outline">
                      Awaiting Previous Payment
                    </Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Price Breakdown */}
      {totalAmount > 0 && (
        <Card className="mt-8 border-blue-100">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Star className="h-4 w-4 text-blue-500" />
              Where does your money go?
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { label: "Materials (wood, hardware, supplies)", pct: 40, color: "bg-amber-400" },
                { label: "Builder labor & craftsmanship", pct: 55, color: "bg-primary" },
                { label: "Platform & payment processing", pct: 5, color: "bg-gray-300" },
              ].map((item) => (
                <div key={item.label}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">{item.label}</span>
                    <span className="font-medium">
                      {item.pct}% · ${Math.round(totalAmount * item.pct / 100).toLocaleString()}
                    </span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className={`h-full ${item.color} rounded-full`} style={{ width: `${item.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              Approximate breakdown. Actual split varies by project and builder quote.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Payment History */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Payment History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {paymentMilestones?.filter((m: PaymentMilestone) => m.status === 'paid').length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No payments made yet
              </p>
            ) : (
              paymentMilestones
                ?.filter((m: PaymentMilestone) => m.status === 'paid')
                .map((milestone: PaymentMilestone) => (
                  <div key={milestone.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <div className="font-medium">{milestone.title}</div>
                      <div className="text-sm text-muted-foreground">
                        Paid on {milestone.completedDate ? new Date(milestone.completedDate).toLocaleDateString() : 'N/A'}
                      </div>
                    </div>
                    <div className="text-lg font-semibold">${milestone.amount}</div>
                  </div>
                ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Dispute / Something wrong */}
      <div className="mt-8 rounded-xl border border-orange-200 bg-orange-50 p-5">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-orange-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-orange-900 mb-1">Something wrong?</p>
            <p className="text-sm text-orange-800 mb-3 leading-relaxed">
              If the piece does not match what was agreed, arrives damaged, is delayed, or you have a
              payment question, report it from your order. A Built team member will review the project context.
            </p>
            <div className="flex flex-wrap gap-2">
              <a href={`/orders/${orderId}`}>
                <button className="text-sm font-medium text-orange-700 underline underline-offset-2 hover:text-orange-900 transition-colors">
                  View order and report a concern →
                </button>
              </a>
            </div>
            <p className="text-xs text-orange-700 mt-2">
              A concern does not automatically cancel your order or promise a particular outcome.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}