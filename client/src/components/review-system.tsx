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
import { Star, MessageSquare, ThumbsUp, Calendar, User } from "lucide-react";

interface Review {
  id: number;
  rating: number;
  comment: string;
  createdAt: string;
  buyer: {
    firstName: string;
    lastName: string;
    profileImageUrl?: string;
  };
  order: {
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
  averageRating: number;
}

export function ReviewForm({ orderId, builderName, orderTitle, onSuccess }: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [hoveredRating, setHoveredRating] = useState(0);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const submitReviewMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('POST', '/api/reviews', {
        orderId,
        rating,
        comment
      });
    },
    onSuccess: () => {
      toast({
        title: "Review Submitted",
        description: "Thank you for your feedback!",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
      queryClient.invalidateQueries({ queryKey: ['/api/reviews'] });
      onSuccess?.();
      setRating(0);
      setComment('');
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to submit review",
        variant: "destructive",
      });
    },
  });

  const renderStars = () => {
    return Array.from({ length: 5 }, (_, index) => {
      const starValue = index + 1;
      const isActive = starValue <= (hoveredRating || rating);
      
      return (
        <button
          key={index}
          type="button"
          className={`text-2xl transition-colors ${
            isActive ? 'text-yellow-400' : 'text-gray-300'
          }`}
          onClick={() => setRating(starValue)}
          onMouseEnter={() => setHoveredRating(starValue)}
          onMouseLeave={() => setHoveredRating(0)}
        >
          <Star className={`h-6 w-6 ${isActive ? 'fill-current' : ''}`} />
        </button>
      );
    });
  };

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Star className="h-5 w-5 text-yellow-500" />
          <span>Review Your Experience</span>
        </CardTitle>
        <p className="text-sm text-neutral-light">
          Rate your experience with {builderName} for "{orderTitle}"
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Star Rating */}
        <div>
          <label className="block text-sm font-medium text-neutral mb-2">
            Overall Rating
          </label>
          <div className="flex space-x-1">
            {renderStars()}
          </div>
          {rating > 0 && (
            <p className="text-sm text-neutral-light mt-1">
              {rating === 1 && "Poor"}
              {rating === 2 && "Fair"}
              {rating === 3 && "Good"}
              {rating === 4 && "Very Good"}
              {rating === 5 && "Excellent"}
            </p>
          )}
        </div>

        {/* Written Review */}
        <div>
          <label className="block text-sm font-medium text-neutral mb-2">
            Share Your Experience (Optional)
          </label>
          <Textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Tell other buyers about the quality, communication, timeline, and overall experience..."
            rows={4}
            className="w-full"
          />
        </div>

        {/* Submit Button */}
        <div className="flex justify-end space-x-3">
          <Button
            onClick={() => submitReviewMutation.mutate()}
            disabled={rating === 0 || submitReviewMutation.isPending}
            className="bg-primary hover:bg-primary/90"
          >
            {submitReviewMutation.isPending ? 'Submitting...' : 'Submit Review'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function ReviewDisplay({ reviews, builderName, averageRating }: ReviewDisplayProps) {
  const [showAll, setShowAll] = useState(false);
  const displayReviews = showAll ? reviews : reviews.slice(0, 3);

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, index) => (
      <Star
        key={index}
        className={`h-4 w-4 ${
          index < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
        }`}
      />
    ));
  };

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <Star className="h-5 w-5 text-yellow-500" />
              <span>Reviews for {builderName}</span>
            </CardTitle>
            <div className="flex items-center space-x-2 mt-1">
              <div className="flex">{renderStars(Math.round(averageRating))}</div>
              <span className="text-sm font-medium">{averageRating.toFixed(1)}</span>
              <span className="text-sm text-neutral-light">({reviews.length} reviews)</span>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {reviews.length === 0 ? (
          <div className="text-center py-8">
            <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-3" />
            <p className="text-neutral-light">No reviews yet</p>
            <p className="text-sm text-neutral-light">Be the first to leave a review!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {displayReviews.map((review) => (
              <div key={review.id} className="border-b border-gray-100 pb-4 last:border-b-0">
                <div className="flex items-start space-x-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={review.buyer.profileImageUrl} />
                    <AvatarFallback>
                      {review.buyer.firstName[0]}{review.buyer.lastName[0]}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="font-medium text-sm">
                        {review.buyer.firstName} {review.buyer.lastName[0]}.
                      </span>
                      <div className="flex">{renderStars(review.rating)}</div>
                      <span className="text-xs text-neutral-light">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    
                    <p className="text-sm text-neutral-light mb-2">
                      Project: {review.order.title}
                    </p>
                    
                    {review.comment && (
                      <p className="text-sm text-neutral leading-relaxed">
                        {review.comment}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
            
            {reviews.length > 3 && !showAll && (
              <Button
                variant="ghost"
                onClick={() => setShowAll(true)}
                className="w-full mt-4"
              >
                Show All {reviews.length} Reviews
              </Button>
            )}
          </div>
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
          <Star className="h-4 w-4 mr-2" />
          Leave Review
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Review Your Experience</DialogTitle>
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