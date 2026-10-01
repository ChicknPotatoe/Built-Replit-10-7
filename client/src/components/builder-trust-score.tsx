import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { CheckCircle2, Circle, ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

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
  items: ScoreItem[];
}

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

  const { score, maxScore, items } = data;
  const pct = Math.round((score / maxScore) * 100);
  const incomplete = items.filter(i => !i.done);
  const complete = items.filter(i => i.done);

  return (
    <Card className="border border-gray-100 mb-6">
      <CardHeader className="pb-3 pt-5 px-5">
        <CardTitle className="text-base font-semibold text-neutral">Profile Completion</CardTitle>
      </CardHeader>

      <CardContent className="px-5 pb-5 space-y-4">
        {/* Score bar */}
        <div>
          <div className="flex items-end justify-between mb-1.5">
            <span className="text-2xl font-bold text-neutral">{score}<span className="text-sm font-normal text-neutral-light">/{maxScore}</span></span>
            <span className="text-xs text-neutral-light">{pct}% complete</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div
              className="bg-primary h-2 rounded-full transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Incomplete items — show first 4 */}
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
              <span className="ml-1">— all profile details are complete.</span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Legacy trust-level response fields are intentionally not displayed.
