import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, MapPin, DollarSign } from "lucide-react";
import { Link } from "wouter";
import type { Builder } from "@shared/schema";

interface BuilderCardProps {
  builder: Builder;
}

export function BuilderCard({ builder }: BuilderCardProps) {
  const profileImage = builder.user?.profileImageUrl || 
    `https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&w=400&h=300&fit=crop`;

  return (
    <Card className="hover:shadow-lg transition-shadow cursor-pointer">
      <Link href={`/builder/${builder.id}`}>
        <img
          src={profileImage}
          alt={builder.businessName || "Builder"}
          className="w-full h-48 object-cover rounded-t-lg"
        />
      </Link>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xl font-semibold text-neutral truncate">
            {builder.businessName || `${builder.user?.firstName} ${builder.user?.lastName}`}
          </h3>
          <div className="flex items-center">
            <Star className="h-4 w-4 text-yellow-400 fill-current" />
            <span className="ml-1 text-sm text-neutral-light">
              {parseFloat(builder.rating || "0").toFixed(1)}
            </span>
          </div>
        </div>
        
        <p className="text-neutral-light mb-3 truncate">
          {builder.specialties?.join(" • ") || "Custom Furniture"}
        </p>
        
        <div className="flex items-center text-sm text-neutral-light mb-4">
          <MapPin className="h-4 w-4 mr-1" />
          <span>{builder.location}</span>
        </div>
        
        {builder.bio && (
          <p className="text-sm text-neutral-light mb-4 line-clamp-2">
            {builder.bio}
          </p>
        )}
        
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            {builder.hourlyRate && (
              <span className="text-lg font-semibold text-neutral flex items-center">
                <DollarSign className="h-4 w-4" />
                {builder.hourlyRate}/hr
              </span>
            )}
          </div>
          <div className="flex items-center space-x-2">
            {builder.reviewCount > 0 && (
              <Badge variant="secondary" className="text-xs">
                {builder.reviewCount} reviews
              </Badge>
            )}
            <Link href={`/builder/${builder.id}`}>
              <Button size="sm" className="bg-primary hover:bg-primary/90">
                View Profile
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
