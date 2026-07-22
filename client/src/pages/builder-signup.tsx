import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UnifiedHeader } from "@/components/unified-header";
import { useToast } from "@/hooks/use-toast";
import {
  MapPin, Mail, Globe, Instagram, Building2,
  ArrowRight, CheckCircle, Loader2, AlertCircle,
  ExternalLink, ChevronRight,
} from "lucide-react";

interface BuilderMatch {
  id: number;
  business_name: string;
  location: string;
  nearest_city: string;
  zip_code: string;
  instagram_url: string | null;
  website_url: string | null;
  maturity: string;
  verified: boolean;
}

interface FormData {
  businessName: string;
  zipCode: string;
  email: string;
  instagramUrl: string;
  tiktokUrl: string;
  facebookUrl: string;
  pinterestUrl: string;
  websiteUrl: string;
  businessAddress: string;
}

type Step = "form" | "checking" | "duplicates" | "submitting" | "success";

export default function BuilderSignup() {
  const { toast } = useToast();
  const [step, setStep] = useState<Step>("form");
  const [form, setForm] = useState<FormData>({
    businessName: "",
    zipCode: "",
    email: "",
    instagramUrl: "",
    tiktokUrl: "",
    facebookUrl: "",
    pinterestUrl: "",
    websiteUrl: "",
    businessAddress: "",
  });
  const [matches, setMatches] = useState<BuilderMatch[]>([]);
  const [requestId, setRequestId] = useState<number | null>(null);
  const [showOptional, setShowOptional] = useState(false);

  function set(field: keyof FormData, value: string) {
    setForm(prev => ({ ...prev, [field]: value }));
  }

  const canSubmit = form.businessName.trim().length >= 2 && form.zipCode.length === 5;

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setStep("checking");

    try {
      const params = new URLSearchParams({ name: form.businessName, zip: form.zipCode });
      const res = await fetch(`/api/builders/fuzzy-search?${params}`);
      const data: BuilderMatch[] = await res.json();
      setMatches(data);

      if (data.length > 0) {
        setStep("duplicates");
      } else {
        await submitRequest(null, false);
      }
    } catch {
      toast({ title: "Something went wrong", description: "Please try again.", variant: "destructive" });
      setStep("form");
    }
  }

  async function submitRequest(duplicateId: number | null, isDuplicate: boolean) {
    setStep("submitting");
    try {
      const res = await fetch("/api/builders/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessName: form.businessName,
          zipCode: form.zipCode,
          email: form.email || undefined,
          instagramUrl: form.instagramUrl || undefined,
          tiktokUrl: form.tiktokUrl || undefined,
          facebookUrl: form.facebookUrl || undefined,
          pinterestUrl: form.pinterestUrl || undefined,
          websiteUrl: form.websiteUrl || undefined,
          businessAddress: form.businessAddress || undefined,
          potentialDuplicateId: duplicateId || undefined,
          isDuplicateClaim: isDuplicate,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setRequestId(data.requestId);
      setStep("success");
    } catch {
      toast({ title: "Submission failed", description: "Please try again.", variant: "destructive" });
      setStep(matches.length > 0 ? "duplicates" : "form");
    }
  }

  /* ── Checking spinner ── */
  if (step === "checking" || step === "submitting") {
    return (
      <div className="min-h-screen bg-[#fafaf9]">
        <UnifiedHeader />
        <div className="flex flex-col items-center justify-center py-32 gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
          <p className="text-sm text-gray-400">
            {step === "checking" ? "Searching for existing profiles…" : "Submitting your request…"}
          </p>
        </div>
      </div>
    );
  }

  /* ── Success ── */
  if (step === "success") {
    return (
      <div className="min-h-screen bg-[#fafaf9]">
        <UnifiedHeader />
        <div className="max-w-md mx-auto px-4 py-16 text-center">
          <div className="inline-flex items-center justify-center h-14 w-14 rounded-full bg-teal-50 border border-teal-100 mb-5">
            <CheckCircle className="h-7 w-7 text-teal-600" />
          </div>
          <h1 className="font-display text-2xl text-neutral mb-2">You're on the list</h1>
          <p className="text-sm text-gray-400 leading-relaxed mb-6">
            We received your request and our team will review it shortly.
            {form.email && " We'll reach out to " + form.email + " when your profile is ready."}
          </p>
          <div className="bg-white border border-gray-100 rounded-xl p-4 text-left mb-6">
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">What happens next</p>
            <div className="space-y-2.5">
              {[
                "Our team reviews your request (usually within 1–2 business days)",
                "We create or link your profile and notify you",
                "You get access to manage your listing and take orders",
              ].map((step, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  <span className="shrink-0 h-5 w-5 rounded-full bg-teal-50 text-teal-600 text-[10px] font-bold flex items-center justify-center mt-0.5">{i + 1}</span>
                  <p className="text-xs text-gray-500 leading-snug">{step}</p>
                </div>
              ))}
            </div>
          </div>
          <a href="/" className="inline-flex items-center gap-1.5 text-sm text-teal-600 hover:underline">
            Back to home <ArrowRight className="h-3.5 w-3.5" />
          </a>
          {requestId && <p className="text-[10px] text-gray-300 mt-4">Request #{requestId}</p>}
        </div>
      </div>
    );
  }

  /* ── Duplicate check ── */
  if (step === "duplicates") {
    return (
      <div className="min-h-screen bg-[#fafaf9]">
        <UnifiedHeader />
        <div className="max-w-md mx-auto px-4 py-10">
          <div className="flex items-center gap-2 mb-1">
            <AlertCircle className="h-4 w-4 text-amber-500" />
            <p className="text-[10px] font-bold uppercase tracking-widest text-amber-600">Possible match found</p>
          </div>
          <h1 className="font-display text-xl text-neutral mb-1 leading-tight">
            Is one of these your business?
          </h1>
          <p className="text-sm text-gray-400 mb-5 leading-relaxed">
            We found {matches.length === 1 ? "a profile" : "profiles"} that might already represent{" "}
            <strong className="text-gray-600">{form.businessName}</strong>. Tap if one is yours.
          </p>

          <div className="space-y-3 mb-5">
            {matches.map(m => (
              <button
                key={m.id}
                onClick={() => submitRequest(m.id, true)}
                className="w-full text-left bg-white border border-gray-100 hover:border-teal-300 hover:shadow-sm rounded-xl p-4 transition-all group"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="font-semibold text-sm text-neutral truncate">{m.business_name}</p>
                      {m.verified && (
                        <span className="shrink-0 text-[10px] bg-teal-50 text-teal-600 border border-teal-100 rounded-full px-1.5 py-0.5 font-medium">Verified</span>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {m.nearest_city || m.location} · {m.zip_code}
                    </p>
                    {(m.instagram_url || m.website_url) && (
                      <div className="flex items-center gap-3 mt-1.5">
                        {m.instagram_url && (
                          <span className="text-[11px] text-gray-400 flex items-center gap-1">
                            <Instagram className="h-3 w-3" /> Instagram
                          </span>
                        )}
                        {m.website_url && (
                          <span className="text-[11px] text-gray-400 flex items-center gap-1">
                            <Globe className="h-3 w-3" /> Website
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="shrink-0 flex items-center gap-1 text-teal-600 opacity-0 group-hover:opacity-100 transition-opacity text-xs font-medium">
                    This is me <ChevronRight className="h-3.5 w-3.5" />
                  </div>
                </div>
              </button>
            ))}
          </div>

          <div className="border-t border-gray-100 pt-4">
            <button
              onClick={() => submitRequest(null, false)}
              className="w-full flex items-center justify-center gap-2 py-3 text-sm text-gray-500 hover:text-neutral border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
            >
              None of these — I'm not listed yet <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ── Step 1: Form ── */
  return (
    <div className="min-h-screen bg-[#fafaf9]">
      <UnifiedHeader />

      <div className="max-w-md mx-auto px-4 py-10">
        <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1">Get listed</p>
        <h1 className="font-display text-2xl text-neutral mb-1 leading-tight">Add your business</h1>
        <p className="text-sm text-gray-400 mb-7 leading-relaxed">
          Tell us about your shop. Only your business name and ZIP are required.
        </p>

        <form onSubmit={handleFormSubmit} className="space-y-3">
          {/* Required: Business name */}
          <div className="relative">
            <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
            <Input
              placeholder="Business name *"
              value={form.businessName}
              onChange={e => set("businessName", e.target.value)}
              className="pl-9 h-11 text-sm rounded-xl border-gray-200 bg-white"
              required
              autoFocus
            />
          </div>

          {/* Required: ZIP */}
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
            <Input
              placeholder="ZIP code *"
              inputMode="numeric"
              value={form.zipCode}
              onChange={e => set("zipCode", e.target.value.replace(/\D/g, "").slice(0, 5))}
              className="pl-9 h-11 text-sm rounded-xl border-gray-200 bg-white"
              maxLength={5}
              required
            />
          </div>

          {/* Optional fields toggle */}
          <button
            type="button"
            onClick={() => setShowOptional(v => !v)}
            className="w-full text-left text-xs text-gray-400 hover:text-gray-600 transition-colors py-1 flex items-center gap-1.5"
          >
            <span className="flex-1 border-t border-dashed border-gray-200" />
            {showOptional ? "Hide" : "Add"} social media, website & address (optional)
            <span className="flex-1 border-t border-dashed border-gray-200" />
          </button>

          {showOptional && (
            <div className="space-y-3 pt-1">
              {/* Email */}
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                <Input
                  type="email"
                  placeholder="Email address"
                  value={form.email}
                  onChange={e => set("email", e.target.value)}
                  className="pl-9 h-11 text-sm rounded-xl border-gray-200 bg-white"
                />
              </div>

              {/* Website */}
              <div className="relative">
                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                <Input
                  placeholder="Website (https://…)"
                  value={form.websiteUrl}
                  onChange={e => set("websiteUrl", e.target.value)}
                  className="pl-9 h-11 text-sm rounded-xl border-gray-200 bg-white"
                />
              </div>

              {/* Instagram */}
              <div className="relative">
                <Instagram className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                <Input
                  placeholder="Instagram (https://instagram.com/…)"
                  value={form.instagramUrl}
                  onChange={e => set("instagramUrl", e.target.value)}
                  className="pl-9 h-11 text-sm rounded-xl border-gray-200 bg-white"
                />
              </div>

              {/* TikTok */}
              <div className="relative">
                <ExternalLink className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                <Input
                  placeholder="TikTok (https://tiktok.com/@…)"
                  value={form.tiktokUrl}
                  onChange={e => set("tiktokUrl", e.target.value)}
                  className="pl-9 h-11 text-sm rounded-xl border-gray-200 bg-white"
                />
              </div>

              {/* Facebook */}
              <div className="relative">
                <ExternalLink className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                <Input
                  placeholder="Facebook (https://facebook.com/…)"
                  value={form.facebookUrl}
                  onChange={e => set("facebookUrl", e.target.value)}
                  className="pl-9 h-11 text-sm rounded-xl border-gray-200 bg-white"
                />
              </div>

              {/* Pinterest */}
              <div className="relative">
                <ExternalLink className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                <Input
                  placeholder="Pinterest (https://pinterest.com/…)"
                  value={form.pinterestUrl}
                  onChange={e => set("pinterestUrl", e.target.value)}
                  className="pl-9 h-11 text-sm rounded-xl border-gray-200 bg-white"
                />
              </div>

              {/* Address */}
              <div className="relative">
                <MapPin className="absolute left-3 top-3.5 h-4 w-4 text-gray-400 pointer-events-none" />
                <Input
                  placeholder="Business address"
                  value={form.businessAddress}
                  onChange={e => set("businessAddress", e.target.value)}
                  className="pl-9 h-11 text-sm rounded-xl border-gray-200 bg-white"
                />
              </div>
            </div>
          )}

          <div className="pt-2">
            <Button
              type="submit"
              disabled={!canSubmit}
              className="w-full h-11 text-sm rounded-xl bg-primary hover:bg-primary/90 text-white disabled:opacity-40"
            >
              Continue <ArrowRight className="h-4 w-4 ml-1.5" />
            </Button>
          </div>
        </form>

        <p className="text-[11px] text-gray-400 text-center mt-4 leading-relaxed">
          No account needed. Our team will review and reach out within 1–2 business days.
        </p>
      </div>
    </div>
  );
}
