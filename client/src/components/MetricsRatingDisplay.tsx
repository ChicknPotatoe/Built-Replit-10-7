import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { 
  Star, 
  Clock, 
  DollarSign, 
  Palette, 
  MessageSquare, 
  ThumbsUp,
  TrendingUp,
  Award
} from "lucide-react";

interface MetricsRatingDisplayProps {
  builderId: number;
  showDetailed?: boolean;
}

export function MetricsRatingDisplay({ builderId, showDetailed = false }: MetricsRatingDisplayProps) {
  const { data: ratings, isLoading } = useQuery({
    queryKey: ["/api/builders", builderId, "ratings"],
    queryFn: async () => {
      const response = await apiRequest("GET", `/api/builders/${builderId}/ratings`);
      return response.json();
    },
  });

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center space-x-2 text-muted-foreground">
            <Star className="h-5 w-5 animate-pulse" />
            <span>Loading ratings...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!ratings || ratings.totalReviews === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <div className="text-muted-foreground">
            <Award className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No ratings available yet</p>
            <p className="text-sm">Ratings will appear after completed projects</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const MetricItem = ({ 
    icon: Icon, 
    label, 
    value, 
    description,
    color = "primary" 
  }: {
    icon: any;
    label: string;
    value: number;
    description: string;
    color?: string;
  }) => (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Icon className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">{label}</span>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="text-xs">
            {value.toFixed(1)}
          </Badge>
          <div className="flex">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`h-3 w-3 ${
                  star <= value 
                    ? 'fill-yellow-400 text-yellow-400' 
                    : 'text-muted-foreground'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
      <Progress value={(value / 5) * 100} className="h-2" />
      <p className="text-xs text-muted-foreground">{description}</p>
    </div>
  );

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5" />
            <span>Performance Metrics</span>
          </CardTitle>
          <Badge variant="secondary">
            {ratings.totalReviews} reviews
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Overall Rating */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center space-x-2">
            <span className="text-3xl font-bold">{ratings.overallRating.toFixed(1)}</span>
            <div className="flex">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`h-6 w-6 ${
                    star <= ratings.overallRating 
                      ? 'fill-yellow-400 text-yellow-400' 
                      : 'text-muted-foreground'
                  }`}
                />
              ))}
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            Overall Rating • Based on system analysis and customer feedback
          </p>
        </div>

        {showDetailed && (
          <>
            <Separator />
            
            {/* Detailed Metrics */}
            <div className="space-y-4">
              <MetricItem
                icon={Clock}
                label="On-Time Delivery"
                value={ratings.onTimeDeliveryAvg}
                description="Consistency in meeting deadlines and delivery estimates"
              />
              
              <MetricItem
                icon={DollarSign}
                label="Price Accuracy"
                value={ratings.priceAccuracyAvg}
                description="How closely final prices match initial quotes"
              />
              
              <MetricItem
                icon={Palette}
                label="Design Quality"
                value={ratings.designAccuracyAvg}
                description="Quality and accuracy of design execution"
              />
              
              <MetricItem
                icon={MessageSquare}
                label="Communication"
                value={ratings.communicationAvg}
                description="Responsiveness and quality of project communication"
              />
            </div>

            <Separator />
            
            {/* Recommendation Rate */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <ThumbsUp className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Customer Recommendation</span>
                </div>
                <Badge variant={ratings.recommendationRate >= 80 ? "default" : "secondary"}>
                  {ratings.recommendationRate.toFixed(0)}%
                </Badge>
              </div>
              <Progress value={ratings.recommendationRate} className="h-2" />
              <p className="text-xs text-muted-foreground">
                Percentage of customers who would recommend this builder
              </p>
            </div>
          </>
        )}

        {/* Rating Explanation */}
        <div className="bg-muted/50 rounded-lg p-4 space-y-2">
          <h4 className="text-sm font-medium flex items-center space-x-2">
            <Award className="h-4 w-4" />
            <span>How Ratings Work</span>
          </h4>
          <div className="text-xs text-muted-foreground space-y-1">
            <p>• <strong>Automated Analysis:</strong> System evaluates delivery times, price accuracy, and project quality</p>
            <p>• <strong>Customer Input:</strong> Simple yes/no recommendation from buyers</p>
            <p>• <strong>Communication:</strong> Based on response times and interaction frequency</p>
            <p>• <strong>Updated Continuously:</strong> Ratings reflect all completed projects</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}