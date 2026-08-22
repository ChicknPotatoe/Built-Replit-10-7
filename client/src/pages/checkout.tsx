import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { Header } from '@/components/header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { ShoppingCart, CreditCard, Shield, CheckCircle } from 'lucide-react';

// Initialize Stripe
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY || '');

const CheckoutForm = ({ orderData, checkpoint }: { orderData: any; checkpoint: any }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    try {
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/orders/${orderData.id}`,
        },
        redirect: "if_required",
      });

      if (error) {
        toast({
          title: "Payment Failed",
          description: error.message,
          variant: "destructive",
        });
      } else {
        // The server is the source of truth. A webhook or this authenticated
        // refresh records payment; the browser never marks a checkpoint paid.
        await apiRequest("POST", `/api/orders/${orderData.id}/payment-checkpoints/${checkpoint.id}/refresh`);
        toast({
          title: "Payment submitted",
          description: "We are confirming your payment with Stripe.",
        });
        setLocation(`/orders/${orderData.id}`);
      }
    } catch (err) {
      toast({
        title: "Payment Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Order Summary */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <ShoppingCart className="h-5 w-5 mr-2" />
                Order Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold text-neutral mb-2">{orderData.title}</h3>
                <p className="text-sm text-neutral-light mb-4">{orderData.description}</p>
                
                {orderData.category && (
                  <Badge variant="secondary" className="mb-4">
                    {orderData.category}
                  </Badge>
                )}
                
                {orderData.dimensions && (
                  <div className="mb-4">
                    <span className="text-sm font-medium text-neutral">Dimensions: </span>
                    <span className="text-sm text-neutral-light">{orderData.dimensions}</span>
                  </div>
                )}
                
                {orderData.materials && orderData.materials.length > 0 && (
                  <div className="mb-4">
                    <span className="text-sm font-medium text-neutral">Materials: </span>
                    <span className="text-sm text-neutral-light">{orderData.materials.join(', ')}</span>
                  </div>
                )}
              </div>
              
              <Separator />
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center justify-between text-lg font-bold">
                  <span>{checkpoint.title || "Payment due"}</span>
                  <span>${Number(checkpoint.amount).toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Security Info */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <Shield className="h-5 w-5 text-green-600" />
                <span className="font-medium text-neutral">Secure Payment</span>
              </div>
              <p className="text-sm text-neutral-light">
                Your payment information is encrypted and secure. We use Stripe for payment processing.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Payment Form */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <CreditCard className="h-5 w-5 mr-2" />
                Payment Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="p-4 border border-gray-200 rounded-lg">
                  <PaymentElement />
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="text-sm text-neutral-light">
                      Your card will be charged ${Number(checkpoint.amount).toFixed(2)}
                    </span>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="text-sm text-neutral-light">
                      Your payment confirmation and project milestones will be recorded with your order
                    </span>
                  </div>
                </div>
                
                <Button 
                  type="submit"
                  disabled={!stripe || isProcessing}
                  className="w-full bg-primary hover:bg-primary/90"
                  size="lg"
                >
                  {isProcessing ? "Processing..." : `Pay $${Number(checkpoint.amount).toFixed(2)}`}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default function Checkout() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [clientSecret, setClientSecret] = useState("");
  const [orderData, setOrderData] = useState<any>(null);
  const [checkpoint, setCheckpoint] = useState<any>(null);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const orderId = urlParams.get('orderId');
    const milestoneId = urlParams.get("checkpoint") || "deposit";
    if (!orderId) {
      setLoadError("Choose an order payment from its payment milestones.");
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const orderResponse = await fetch(`/api/orders/${orderId}`);
        if (!orderResponse.ok) throw new Error("We could not load this order.");
        const order = await orderResponse.json();
        const intentResponse = await apiRequest("POST", "/api/create-payment-intent", { orderId, milestoneId });
        const intent = await intentResponse.json();
        if (cancelled) return;
        setOrderData(order);
        setCheckpoint(intent.checkpoint);
        setClientSecret(intent.clientSecret);
      } catch (error: any) {
        if (cancelled) return;
        const message = error?.message || "Failed to prepare this payment.";
        setLoadError(message);
        toast({ title: "Payment unavailable", description: message, variant: "destructive" });
      }
    })();
    return () => { cancelled = true; };
  }, [toast]);

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-neutral mb-4">Please Sign In</h1>
            <p className="text-neutral-light mb-4">You need to be signed in to complete your purchase.</p>
            <Button onClick={() => window.location.href = '/api/login'}>
              Sign In
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-2xl mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold text-neutral mb-3">Payment unavailable</h1>
          <p className="text-neutral-light mb-6">{loadError}</p>
          <Button variant="outline" onClick={() => window.history.back()}>Go back</Button>
        </div>
      </div>
    );
  }

  if (!clientSecret || !orderData || !checkpoint) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-neutral-light">Loading payment information...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-neutral mb-2">Complete Your Order</h1>
            <p className="text-lg text-neutral-light">
              Review your order details and complete your payment
            </p>
          </div>
          
          <Elements stripe={stripePromise} options={{ clientSecret }}>
            <CheckoutForm orderData={orderData} checkpoint={checkpoint} />
          </Elements>
        </div>
      </div>
    </div>
  );
}
