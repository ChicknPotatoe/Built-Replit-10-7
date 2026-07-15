import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, XCircle, MinusCircle, ThumbsUp, Award, TrendingUp, Clock, Hammer } from "lucide-react";

interface MetricsRatingDisplayProps {
  builderId: number;
  showDetailed?: boolean;
}

function TrustPct({ pct, label, icon: Icon }: { pct: number; label: string; icon: any }) {
  const color =
    pct >= 80 ? "text-emerald-700 bg-emerald-50 border-emerald-200" :
    pct >= 60 ? "text-amber-700 bg-amber-50 border-amber-200" :
                "text-red-700 bg-red-50 border-red-200";
  const barColor =
    pct >= 80 ? "bg-emerald-500" :
    pct >= 60 ? "bg-amber-400" :
                "bg-red-400";

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-gray-400" />
          <span className="text-sm font-medium text-gray-700">{label}</span>
        </div>
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${color}`}>
          {pct}%
        </span>
      </div>
      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function MetricsRatingDisplay({ builderId, showDetailed = false }: MetricsRatingDisplayProps) {
  const { data: reviews = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/builders", builderId, "reviews"],
    queryFn: async () => {
      const res = await fetch(`/api/builders/${builderId}/reviews`);
      if (!res.ok) return [];
      return res.json();
    },
  });

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-2 text-gray-400 animate-pulse">
            <TrendingUp className="h-5 w-5" />
            <span className="text-sm">Loading feedback…</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  const n = reviews.length;

  if (n === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <Award className="h-10 w-10 mx-auto mb-3 text-gray-200" />
          <p className="text-sm text-gray-500 font-medium">No feedback yet</p>
          <p className="text-xs text-gray-400 mt-1">Buyer feedback appears after completed projects</p>
        </CardContent>
      </Card>
    );
  }

  const qualityPct  = Math.round(reviews.filter(r => r.quality === true).length / n * 100);
  const timingPct   = Math.round(reviews.filter(r => r.timing === true).length / n * 100);
  const recYes      = reviews.filter(r => r.recommend === "yes").length;
  const recDepends  = reviews.filter(r => r.recommend === "depends").length;
  const recNo       = reviews.filter(r => r.recommend === "no").length;
  const recPct      = Math.round((recYes + recDepends) / n * 100);

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold text-gray-700">
            <TrendingUp className="h-4 w-4" />
            Buyer Feedback
          </CardTitle>
          <span className="text-xs text-gray-400">{n} {n === 1 ? "review" : "reviews"}</span>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <TrustPct pct={qualityPct} label="Quality met expectations" icon={Hammer} />
        <TrustPct pct={timingPct}  label="Delivered on time"        icon={Clock} />
        <TrustPct pct={recPct}     label="Would recommend"          icon={ThumbsUp} />

        {showDetailed && (
          <>
            <div className="pt-2 border-t border-gray-100">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Recommendation breakdown</p>
              <div className="flex gap-3">
                <div className="flex-1 text-center p-2 rounded-lg bg-emerald-50">
                  <CheckCircle className="h-4 w-4 text-emerald-600 mx-auto mb-1" />
                  <p className="text-base font-bold text-emerald-700">{recYes}</p>
                  <p className="text-[10px] text-emerald-600">Yes</p>
                </div>
                <div className="flex-1 text-center p-2 rounded-lg bg-amber-50">
                  <MinusCircle className="h-4 w-4 text-amber-600 mx-auto mb-1" />
                  <p className="text-base font-bold text-amber-700">{recDepends}</p>
                  <p className="text-[10px] text-amber-600">Depends</p>
                </div>
                <div className="flex-1 text-center p-2 rounded-lg bg-red-50">
                  <XCircle className="h-4 w-4 text-red-500 mx-auto mb-1" />
                  <p className="text-base font-bold text-red-600">{recNo}</p>
                  <p className="text-[10px] text-red-500">No</p>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-3 space-y-1">
              <p className="text-xs font-semibold text-gray-500 flex items-center gap-1.5">
                <Award className="h-3.5 w-3.5" />
                How feedback works
              </p>
              <p className="text-xs text-gray-400 leading-relaxed">
                Buyers answer three simple questions after every completed project — no numeric scores, no gameable averages. Just honest yes/no answers from real customers.
              </p>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
