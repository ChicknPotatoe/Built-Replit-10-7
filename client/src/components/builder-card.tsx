import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, DollarSign, Instagram, Shield, ThumbsUp, ShieldCheck } from "lucide-react";
import { Link } from "wouter";
import type { Builder } from "@shared/schema";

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
  builder: Builder;
}

export function BuilderCard({ builder }: BuilderCardProps) {
  const profileImage = builder.user?.profileImageUrl ||
    `https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&w=400&h=300&fit=crop`;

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
            {builder.status === "verified" || builder.verified
              ? (builder.businessName || `${builder.user?.firstName} ${builder.user?.lastName}`)
              : `${builder.maturity} Furniture Maker`
            }
          </h3>
          <div className="flex items-center gap-2">
            {(builder.verified || builder.status === "verified") && (
              <Shield className="h-4 w-4 text-green-500" title="Verified Builder" />
            )}
            {reviewCount > 0 && (
              <span className="flex items-center gap-1 text-xs text-neutral-light">
                <ThumbsUp className="h-3 w-3" />
                {reviewCount}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <Badge className={getMaturityColor(builder.maturity || 'Professional')}>
            {builder.maturity || 'Professional'}
          </Badge>
          {(() => {
            const trust = getQuickTrustLevel(builder);
            if (!trust) return null;
            const cls = CARD_TRUST_STYLES[trust.color] ?? "";
            return (
              <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${cls}`}>
                <ShieldCheck className="h-2.5 w-2.5" />
                {trust.label}
              </span>
            );
          })()}
          {builder.instagramUrl && (
            <a
              href={builder.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-pink-500 hover:text-pink-600"
            >
              <Instagram className="h-4 w-4" />
            </a>
          )}
        </div>

        <p className="text-neutral-light mb-3 truncate">
          {builder.specialties?.join(" · ") || "Custom Furniture"}
        </p>

        <div className="flex items-center justify-between text-sm text-neutral-light mb-4">
          <div className="flex items-center">
            <MapPin className="h-4 w-4 mr-1" />
            <span>{builder.location}</span>
          </div>
          {builder.foundedYear && (
            <span className="text-xs bg-neutral-100 px-2 py-1 rounded">
              Est. {builder.foundedYear}
            </span>
          )}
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
          <Link href={`/builder/${builder.id}`}>
            <Button size="sm" className="bg-primary hover:bg-primary/90">
              View Profile
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
