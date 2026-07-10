import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { CheckCircle2, Circle, ChevronRight, ShieldCheck, Star } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

interface ScoreItem {
  key: string;
  label: string;
  description: string;
  href: string;
  points: number;
  done: boolean;
}

interface ProfileScore {
  score: number;
  maxScore: number;
  trustLevel: { label: string; color: string };
  nextLevel: { label: string; threshold: number } | null;
  items: ScoreItem[];
}

const LEVEL_STYLES: Record<string, { badge: string; bar: string; icon: string }> = {
  gray:  { badge: "bg-gray-100 text-gray-600 border-gray-200",    bar: "bg-gray-400",    icon: "text-gray-400" },
  blue:  { badge: "bg-blue-50 text-blue-700 border-blue-200",     bar: "bg-blue-500",    icon: "text-blue-500" },
  teal:  { badge: "bg-teal-50 text-teal-700 border-teal-200",     bar: "bg-teal-500",    icon: "text-teal-500" },
  green: { badge: "bg-green-50 text-green-700 border-green-200",  bar: "bg-green-500",   icon: "text-green-500" },
  gold:  { badge: "bg-amber-50 text-amber-700 border-amber-200",  bar: "bg-amber-400",   icon: "text-amber-500" },
};

export function BuilderTrustScore() {
  const { data, isLoading } = useQuery<ProfileScore>({
    queryKey: ["/api/builder/profile-score"],
  });

  if (isLoading) {
    return (
      <Card className="border border-gray-100 mb-6">
        <CardContent className="p-5">
          <div className="h-4 bg-gray-100 rounded w-1/3 animate-pulse mb-3" />
          <div className="h-2 bg-gray-100 rounded animate-pulse mb-6" />
          <div className="space-y-2">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-8 bg-gray-50 rounded animate-pulse" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!data) return null;

  const { score, maxScore, trustLevel, nextLevel, items } = data;
  const pct = Math.round((score / maxScore) * 100);
  const style = LEVEL_STYLES[trustLevel.color] ?? LEVEL_STYLES.gray;
  const ptsToNext = nextLevel ? nextLevel.threshold - score : 0;
  const incomplete = items.filter(i => !i.done);
  const complete = items.filter(i => i.done);

  return (
    <Card className="border border-gray-100 mb-6">
      <CardHeader className="pb-3 pt-5 px-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className={`h-4 w-4 ${style.icon}`} />
            <CardTitle className="text-base font-semibold text-neutral">Profile Trust Score</CardTitle>
          </div>
          <Badge variant="outline" className={`text-xs font-medium ${style.badge}`}>
            {trustLevel.label}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="px-5 pb-5 space-y-4">
        {/* Score bar */}
        <div>
          <div className="flex items-end justify-between mb-1.5">
            <span className="text-2xl font-bold text-neutral">{score}<span className="text-sm font-normal text-neutral-light">/{maxScore}</span></span>
            {nextLevel && (
              <span className="text-xs text-neutral-light">
                {ptsToNext} pts to <span className="font-medium text-neutral">{nextLevel.label}</span>
              </span>
            )}
            {!nextLevel && (
              <span className="text-xs text-amber-600 font-medium flex items-center gap-1">
                <Star className="h-3 w-3" /> Top Builder
              </span>
            )}
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div
              className={`${style.bar} h-2 rounded-full transition-all duration-500`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Incomplete items — show top 4 */}
        {incomplete.length > 0 && (
          <div>
            <p className="text-[10px] uppercase tracking-widest text-neutral-light font-semibold mb-2">
              Next steps
            </p>
            <div className="space-y-1">
              {incomplete.slice(0, 4).map(item => (
                <Link key={item.key} href={item.href}>
                  <div className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50 cursor-pointer group transition-colors">
                    <Circle className="h-4 w-4 text-gray-300 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-neutral group-hover:text-primary transition-colors truncate">{item.label}</p>
                      <p className="text-[10px] text-neutral-light truncate">{item.description}</p>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <span className="text-[10px] text-neutral-light font-medium">+{item.points}</span>
                      <ChevronRight className="h-3.5 w-3.5 text-gray-300 group-hover:text-primary transition-colors" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Completed count */}
        {complete.length > 0 && (
          <div className="flex items-center gap-2 text-xs text-neutral-light pt-1 border-t border-gray-50">
            <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
            <span>{complete.length} of {items.length} items complete</span>
            {incomplete.length === 0 && (
              <span className="text-amber-600 font-medium ml-1">— profile fully built!</span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function TrustBadge({ score, trustLevel, size = "sm" }: {
  score: number;
  trustLevel: { label: string; color: string };
  size?: "xs" | "sm" | "md";
}) {
  const style = LEVEL_STYLES[trustLevel.color] ?? LEVEL_STYLES.gray;
  const sizes = {
    xs: "text-[10px] px-1.5 py-0.5",
    sm: "text-xs px-2 py-0.5",
    md: "text-sm px-2.5 py-1",
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border font-medium ${style.badge} ${sizes[size]}`}>
      <ShieldCheck className={`${size === "xs" ? "h-2.5 w-2.5" : "h-3 w-3"}`} />
      {trustLevel.label}
    </span>
  );
}
