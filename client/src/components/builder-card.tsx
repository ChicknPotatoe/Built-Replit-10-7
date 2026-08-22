import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Instagram, Shield, ThumbsUp, ShieldCheck, CheckCircle, XCircle, MinusCircle } from "lucide-react";
import { Link } from "wouter";
import { StaticMapImage } from "@/components/location-map";
import type { Builder } from "@shared/schema";
import { BuilderVerificationBadge, isBuilderVerified } from "@/components/builder-verification-summary";

function getQuickTrustLevel(builder: Builder): { label: string; color: string } | null {
  let score = 0;
  if (builder.bio && builder.bio.length > 30) score += 10;
  if (builder.specialties && builder.specialties.length > 0) score += 10;
  if (builder.hourlyRate && parseFloat(String(builder.hourlyRate)) > 0) score += 5;
  if (builder.verified || builder.status === "verified") score += 25;
  if ((builder.reviewCount ?? 0) > 0) score += 10;
  if (builder.instagramUrl || builder.websiteUrl) score += 5;
  if (score >= 55) return { label: "Trusted", color: "green" };
  if (score >= 35) return { label: "Established", color: "teal" };
  if (score >= 15) return { label: "Getting Started", color: "blue" };
  return null;
}

const CARD_TRUST_STYLES: Record<string, string> = {
  blue:  "bg-blue-50 text-blue-700",
  teal:  "bg-teal-50 text-teal-700",
  green: "bg-green-50 text-green-700",
};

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

  const getMaturityColor = (maturity: string) => {
    switch (maturity) {
      case 'Expert':       return 'bg-green-100 text-green-800';
      case 'Professional': return 'bg-blue-100 text-blue-800';
      case 'Amateur':      return 'bg-amber-100 text-amber-800';
      default:             return 'bg-gray-100 text-gray-800';
    }
  };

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
                : ((builder as any).aliasName || `${builder.maturity || "Custom"} Furniture Maker`)
              }
            </h3>
          </Link>
          {(() => {
            const trust = getQuickTrustLevel(builder);
            if (!trust) return null;
            const cls = CARD_TRUST_STYLES[trust.color] ?? "";
            return (
              <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap flex-shrink-0 ${cls}`}>
                <ShieldCheck className="h-2.5 w-2.5" />
                {trust.label}
              </span>
            );
          })()}
        </div>

        {/* Maturity + social */}
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <Badge className={`text-[10px] py-0.5 ${getMaturityColor(builder.maturity || 'Professional')}`}>
            {builder.maturity || 'Professional'}
          </Badge>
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
