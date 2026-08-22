import { ShieldCheck, MessageCircle, CircleDollarSign, ClipboardCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function BuyerProtectionPanel({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-3">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-700" />
          <div>
            <p className="text-xs font-semibold text-emerald-900">Built payment protection</p>
            <p className="mt-0.5 text-xs leading-snug text-emerald-800">
              Your quote becomes a documented agreement. Payments are scheduled around build checkpoints, and you can raise a concern for human review from your order at any time.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Card className="border-emerald-200 bg-emerald-50/40">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base text-emerald-950">
          <ShieldCheck className="h-5 w-5 text-emerald-700" />
          How payment protection works
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm leading-relaxed text-emerald-900">
          Built makes each payment checkpoint visible before you pay. Review the agreed quote, track the build in your order timeline, and only pay the next scheduled step when it is marked ready.
        </p>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-emerald-100 bg-white p-3">
            <ClipboardCheck className="mb-2 h-4 w-4 text-emerald-700" />
            <p className="text-xs font-semibold text-neutral">1. Agreement recorded</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">Your accepted quote and deposit percentage are saved with the project.</p>
          </div>
          <div className="rounded-lg border border-emerald-100 bg-white p-3">
            <CircleDollarSign className="mb-2 h-4 w-4 text-emerald-700" />
            <p className="text-xs font-semibold text-neutral">2. Checkpoints stay visible</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">The schedule shows what is due now, what is complete, and what remains.</p>
          </div>
          <div className="rounded-lg border border-emerald-100 bg-white p-3">
            <MessageCircle className="mb-2 h-4 w-4 text-emerald-700" />
            <p className="text-xs font-semibold text-neutral">3. Concerns get human review</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">Report a mismatch, delay, damage, or payment question directly from the order.</p>
          </div>
        </div>
        <p className="text-xs text-emerald-800">
          Payment processing is secure. A concern is reviewed by the Built team; it does not automatically cancel a project or promise a particular outcome.
        </p>
      </CardContent>
    </Card>
  );
}