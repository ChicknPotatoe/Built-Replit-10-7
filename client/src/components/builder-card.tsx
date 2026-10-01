import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, Instagram, ThumbsUp, CheckCircle } from "lucide-react";
import { Link } from "wouter";
import { StaticMapImage } from "@/components/location-map";
import type { Builder } from "@shared/schema";
import { BuilderVerificationBadge, isBuilderVerified } from "@/components/builder-verification-summary";

interface BuilderCardProps {
  builder: Builder & {
    user?: {
      firstName?: string | null;
      lastName?: string | null;
      profileImageUrl?: string | null;
    };
  };
}

export function BuilderCard({ builder }: BuilderCardProps) {
  const hasProfileImage = !!builder.user?.profileImageUrl;
  const profileImage = builder.user?.profileImageUrl;

  const reviewCount = builder.reviewCount ?? 0;

  return (
    <Card className="hover:shadow-lg transition-shadow cursor-pointer overflow-hidden">
      <Link href={`/builder/${builder.id}`}>
        {/* Header image — profile photo if available, otherwise OSM location map */}
        <div className="relative w-full h-48 bg-gray-100">
          {hasProfileImage ? (
            <img
              src={profileImage!}
              alt={builder.businessName || "Builder"}
              className="w-full h-full object-cover"
            />
          ) : (
            <StaticMapImage
              zipCode={builder.zipCode ?? undefined}
              location={builder.location ?? undefined}
              height={192}
              className="w-full"
            />
          )}

          {/* Location badge overlaid on image */}
          <div className="absolute bottom-2 left-2 flex items-center gap-1.5 bg-white/90 backdrop-blur-sm rounded-full px-2.5 py-1 shadow-sm">
            <MapPin className="h-3 w-3 text-primary flex-shrink-0" />
            <span className="text-[11px] font-medium text-neutral truncate max-w-[140px]">{builder.location}</span>
          </div>

          {/* Verified badge overlaid top-right */}
          {isBuilderVerified(builder) && (
            <div className="absolute top-2 right-2 flex items-center gap-1 bg-white/90 backdrop-blur-sm rounded-full px-2 py-0.5 shadow-sm">
              <BuilderVerificationBadge builder={builder} compact />
            </div>
          )}
        </div>
      </Link>

      <CardContent className="p-5">
        {/* Name row */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <Link href={`/builder/${builder.id}`}>
            <h3 className="text-base font-semibold text-neutral leading-snug hover:text-primary transition-colors">
              {builder.verified
                ? (builder.businessName || `${builder.user?.firstName} ${builder.user?.lastName}`)
                : ((builder as any).aliasName || builder.businessName || "Furniture Maker")
              }
            </h3>
          </Link>
        </div>

        {/* Social links */}
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          {builder.instagramUrl && (
            <a
              href={builder.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={e => e.stopPropagation()}
              className="text-pink-500 hover:text-pink-600"
            >
              <Instagram className="h-3.5 w-3.5" />
            </a>
          )}
        </div>

        {/* Specialties */}
        <p className="text-xs text-neutral-light mb-3 truncate">
          {builder.specialties?.join(" · ") || "Custom Furniture"}
        </p>

        {/* Trust pills from review count */}
        {reviewCount > 0 && (
          <div className="flex items-center gap-1.5 mb-3">
            <ThumbsUp className="h-3 w-3 text-gray-400" />
            <span className="text-xs text-neutral-light">{reviewCount} {reviewCount === 1 ? "review" : "reviews"}</span>
          </div>
        )}

        {builder.bio && (
          <p className="text-xs text-neutral-light mb-4 line-clamp-2">
            {builder.bio}
          </p>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-gray-50">
          <div>
            {builder.hourlyRate && (
              <span className="text-sm font-semibold text-neutral">
                ${builder.hourlyRate}/hr
              </span>
            )}
            {builder.foundedYear && (
              <span className="text-xs text-gray-400 ml-2">Est. {builder.foundedYear}</span>
            )}
          </div>
          <Link href={`/builder/${builder.id}`}>
            <Button size="sm" variant="outline" className="text-xs h-7 px-3">
              View Profile
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
