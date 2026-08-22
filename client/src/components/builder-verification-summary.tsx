import { BadgeCheck, CheckCircle2, Clock3, FileCheck2, ShieldCheck, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

type EvidenceStatus = "verified" | "pending" | "rejected" | "not_provided";

export interface BuilderVerificationData {
  verified?: boolean | null;
  status?: string | null;
  verificationIdentityStatus?: string | null;
  verificationWorkSamplesStatus?: string | null;
  verificationReferencesStatus?: string | null;
  verificationInsuranceStatus?: string | null;
  verificationLicenseStatus?: string | null;
  verificationInsuranceLabel?: string | null;
  verificationLicenseLabel?: string | null;
}

const STATUS_COPY: Record<EvidenceStatus, { label: string; description: string }> = {
  verified: { label: "Reviewed", description: "Built reviewed and approved this evidence." },
  pending: { label: "In review", description: "This evidence has been submitted and is still being reviewed." },
  rejected: { label: "Not approved", description: "Built could not approve this evidence." },
  not_provided: { label: "Not provided", description: "This evidence has not been provided or reviewed." },
};

function statusFor(value: string | null | undefined, fallback: EvidenceStatus): EvidenceStatus {
  return value && value in STATUS_COPY ? value as EvidenceStatus : fallback;
}

export function isBuilderVerified(builder: BuilderVerificationData) {
  return [
    builder.verificationIdentityStatus,
    builder.verificationWorkSamplesStatus,
    builder.verificationReferencesStatus,
  ].every((status) => status === "verified");
}

export function BuilderVerificationBadge({
  builder,
  compact = false,
}: {
  builder: BuilderVerificationData;
  compact?: boolean;
}) {
  if (!isBuilderVerified(builder)) return null;

  const badge = (
    <span className={`inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 text-blue-700 font-semibold ${compact ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-xs"}`}>
      <BadgeCheck className={compact ? "h-3 w-3" : "h-3.5 w-3.5"} />
      Verified Builder
    </span>
  );

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <button type="button" aria-label="Show verification details" className="cursor-help">{badge}</button>
        </TooltipTrigger>
        <TooltipContent side="bottom" align="start" className="w-[min(360px,calc(100vw-2rem))] p-4">
          <div className="space-y-2">
            <p className="font-semibold text-sm">What Built reviewed</p>
            <BuilderVerificationSummary builder={builder} />
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export function BuilderVerificationSummary({ builder }: { builder: BuilderVerificationData }) {
  const evidence = [
    {
      label: "Identity",
      status: statusFor(builder.verificationIdentityStatus, "not_provided"),
      icon: BadgeCheck,
    },
    {
      label: "Work samples",
      status: statusFor(builder.verificationWorkSamplesStatus, "not_provided"),
      icon: FileCheck2,
    },
    {
      label: "Customer references",
      status: statusFor(builder.verificationReferencesStatus, "not_provided"),
      icon: CheckCircle2,
    },
    {
      label: "Liability insurance",
      status: statusFor(builder.verificationInsuranceStatus, "not_provided"),
      detail: builder.verificationInsuranceLabel,
      icon: ShieldCheck,
    },
    {
      label: "License",
      status: statusFor(builder.verificationLicenseStatus, "not_provided"),
      detail: builder.verificationLicenseLabel,
      icon: FileCheck2,
    },
  ];

  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground">
        Built only marks evidence as reviewed when an admin has checked it. “Not provided” is different from “not approved.”
      </p>
      <div className="space-y-2">
        {evidence.map(({ label, status, detail, icon: Icon }) => {
          const copy = STATUS_COPY[status];
          const isApproved = status === "verified";
          const isPending = status === "pending";
          const StatusIcon = isApproved ? CheckCircle2 : isPending ? Clock3 : status === "rejected" ? XCircle : Icon;
          return (
            <div key={label} className="flex items-start gap-3 rounded-lg border bg-white px-3 py-2.5">
              <StatusIcon className={`mt-0.5 h-4 w-4 flex-shrink-0 ${isApproved ? "text-emerald-600" : isPending ? "text-amber-600" : status === "rejected" ? "text-red-600" : "text-gray-400"}`} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium text-neutral">{label}</span>
                  <Badge variant="outline" className={`text-[10px] ${isApproved ? "border-emerald-200 text-emerald-700" : isPending ? "border-amber-200 text-amber-700" : status === "rejected" ? "border-red-200 text-red-700" : "text-gray-500"}`}>
                    {copy.label}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">{detail || copy.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}