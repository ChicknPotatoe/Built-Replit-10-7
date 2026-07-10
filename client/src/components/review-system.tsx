import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle, XCircle, MinusCircle, MessageSquare, ThumbsUp } from "lucide-react";

interface Review {
  id: number;
  quality: boolean | null;
  timing: boolean | null;
  recommend: string | null;
  body: string | null;
  createdAt: string;
  buyer: {
    firstName: string;
    lastName: string;
    profileImageUrl?: string;
  };
  order?: {
    title: string;
  };
}

interface ReviewFormProps {
  orderId: string;
  builderName: string;
  orderTitle: string;
  onSuccess?: () => void;
}

interface ReviewDisplayProps {
  reviews: Review[];
  builderName: string;
}

function TrustPill({ label, value }: { label: string; value: boolean | null }) {
  if (value === null || value === undefined) return null;
  return (
    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
      value ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
    }`}>
      {value ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
      {label}: {value ? 'Yes' : 'No'}
    </div>
  );
}

function RecommendPill({ value }: { value: string | null }) {
  if (!value) return null;
  const config = {
    yes:     { icon: CheckCircle, color: 'bg-green-50 text-green-700 border-green-200', label: 'Recommends' },
    depends: { icon: MinusCircle, color: 'bg-amber-50 text-amber-700 border-amber-200', label: 'Maybe' },
    no:      { icon: XCircle,     color: 'bg-red-50 text-red-700 border-red-200',       label: "Wouldn't recommend" },
  }[value] || { icon: MinusCircle, color: 'bg-gray-50 text-gray-600 border-gray-200', label: value };
  const Icon = config.icon;
  return (
    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border ${config.color}`}>
      <Icon className="h-3 w-3" />
      {config.label}
    </div>
  );
}

export function ReviewForm({ orderId, builderName, orderTitle, onSuccess }: ReviewFormProps) {
  const [quality, setQuality]     = useState<boolean | null>(null);
  const [timing, setTiming]       = useState<boolean | null>(null);
  const [recommend, setRecommend] = useState<string>('');
  const [body, setBody]           = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const submitMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('POST', `/api/orders/${orderId}/review`, {
        quality,
        timing,
        recommend,
        body: body || null,
      });
    },
    onSuccess: () => {
      toast({ title: "Feedback sent", description: "Thank you for helping the community." });
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
      queryClient.invalidateQueries({ queryKey: ['/api/reviews'] });
      onSuccess?.();
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to submit", variant: "destructive" });
    },
  });

  const isReady = quality !== null && timing !== null && recommend !== '';

  function YesNo({ label, value, onChange }: { label: string; value: boolean | null; onChange: (v: boolean) => void }) {
    return (
      <div>
        <p className="text-sm font-medium text-neutral mb-2">{label}</p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onChange(true)}
            className={`flex-1 py-2 rounded-lg border text-sm font-medium transition-colors ${
              value === true
                ? 'bg-green-600 text-white border-green-600'
                : 'bg-white text-neutral-light border-gray-200 hover:border-green-400'
            }`}
          >
            Yes
          </button>
          <button
            type="button"
            onClick={() => onChange(false)}
            className={`flex-1 py-2 rounded-lg border text-sm font-medium transition-colors ${
              value === false
                ? 'bg-red-500 text-white border-red-500'
                : 'bg-white text-neutral-light border-gray-200 hover:border-red-400'
            }`}
          >
            No
          </button>
        </div>
      </div>
    );
  }

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Share your experience with {builderName}</CardTitle>
        <p className="text-sm text-neutral-light">"{orderTitle}"</p>
      </CardHeader>
      <CardContent className="space-y-5">
        <YesNo
          label="Did the quality meet your expectations?"
          value={quality}
          onChange={setQuality}
        />

        <YesNo
          label="Did it arrive on the expected timeline?"
          value={timing}
          onChange={setTiming}
        />

        <div>
          <p className="text-sm font-medium text-neutral mb-2">Would you recommend this builder?</p>
          <div className="flex gap-2">
            {(['yes', 'depends', 'no'] as const).map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setRecommend(val)}
                className={`flex-1 py-2 rounded-lg border text-sm font-medium capitalize transition-colors ${
                  recommend === val
                    ? val === 'yes'   ? 'bg-green-600 text-white border-green-600'
                    : val === 'no'    ? 'bg-red-500 text-white border-red-500'
                    :                   'bg-amber-500 text-white border-amber-500'
                    : 'bg-white text-neutral-light border-gray-200 hover:border-gray-400'
                }`}
              >
                {val === 'depends' ? 'Depends' : val.charAt(0).toUpperCase() + val.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-medium text-neutral mb-2">Anything else to share? <span className="text-neutral-light font-normal">(optional)</span></p>
          <Textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Craftsmanship, communication, overall experience..."
            rows={3}
          />
        </div>

        <div className="flex justify-end">
          <Button
            onClick={() => submitMutation.mutate()}
            disabled={!isReady || submitMutation.isPending}
            className="bg-primary hover:bg-primary/90"
          >
            {submitMutation.isPending ? 'Sending…' : 'Submit Feedback'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function ReviewDisplay({ reviews, builderName }: ReviewDisplayProps) {
  const [showAll, setShowAll] = useState(false);
  const displayReviews = showAll ? reviews : reviews.slice(0, 3);

  const qualityYes   = reviews.filter(r => r.quality === true).length;
  const timingYes    = reviews.filter(r => r.timing === true).length;
  const recommendYes = reviews.filter(r => r.recommend === 'yes').length;
  const recommendDep = reviews.filter(r => r.recommend === 'depends').length;
  const total        = reviews.length;

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <ThumbsUp className="h-4 w-4 text-primary" />
          Buyer Feedback — {builderName}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {total === 0 ? (
          <div className="text-center py-8">
            <MessageSquare className="h-10 w-10 text-gray-300 mx-auto mb-3" />
            <p className="text-neutral-light text-sm">No feedback yet</p>
          </div>
        ) : (
          <>
            {/* Trust summary bar */}
            <div className="grid grid-cols-3 gap-3 mb-6 p-4 bg-gray-50 rounded-lg">
              <div className="text-center">
                <p className="text-2xl font-bold text-neutral">{Math.round((qualityYes / total) * 100)}%</p>
                <p className="text-xs text-neutral-light mt-0.5">Quality met expectations</p>
              </div>
              <div className="text-center border-x border-gray-200">
                <p className="text-2xl font-bold text-neutral">{Math.round((timingYes / total) * 100)}%</p>
                <p className="text-xs text-neutral-light mt-0.5">On time</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-neutral">{Math.round(((recommendYes + recommendDep) / total) * 100)}%</p>
                <p className="text-xs text-neutral-light mt-0.5">Would recommend</p>
              </div>
            </div>

            {/* Per-review list */}
            <div className="space-y-4">
              {displayReviews.map((review) => (
                <div key={review.id} className="border-b border-gray-100 pb-4 last:border-b-0">
                  <div className="flex items-start gap-3">
                    <Avatar className="h-8 w-8 shrink-0">
                      <AvatarImage src={review.buyer.profileImageUrl} />
                      <AvatarFallback className="text-xs">
                        {review.buyer.firstName[0]}{review.buyer.lastName[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-sm font-medium text-neutral">
                          {review.buyer.firstName} {review.buyer.lastName[0]}.
                        </span>
                        <span className="text-xs text-neutral-light">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 mb-2">
                        <TrustPill label="Quality" value={review.quality} />
                        <TrustPill label="On time" value={review.timing} />
                        <RecommendPill value={review.recommend} />
                      </div>
                      {review.body && (
                        <p className="text-sm text-neutral-light leading-relaxed">{review.body}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {reviews.length > 3 && !showAll && (
              <Button variant="ghost" onClick={() => setShowAll(true)} className="w-full mt-3 text-sm">
                Show all {reviews.length} reviews
              </Button>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

export function ReviewModal({ orderId, builderName, orderTitle }: { orderId: string; builderName: string; orderTitle: string }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="bg-primary hover:bg-primary/90">
          <ThumbsUp className="h-4 w-4 mr-2" />
          Leave Feedback
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Share Your Experience</DialogTitle>
        </DialogHeader>
        <ReviewForm
          orderId={orderId}
          builderName={builderName}
          orderTitle={orderTitle}
          onSuccess={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
