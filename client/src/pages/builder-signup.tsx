import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UnifiedHeader } from "@/components/unified-header";
import {
  CheckCircle, Camera, ShoppingBag, Search, Shield, Trash2, ArrowRight, MapPin, Mail,
} from "lucide-react";

type GoalId = "share" | "orders" | "claim" | "remove";

interface Goal {
  id: GoalId;
  icon: React.ReactNode;
  label: string;
  sub: string;
  color: string;
  border: string;
  bg: string;
}

const GOALS: Goal[] = [
  {
    id: "share",
    icon: <Camera className="h-4 w-4" />,
    label: "Share my work",
    sub: "Post photos, build an audience — no business setup needed.",
    color: "text-amber-700",
    border: "border-amber-400",
    bg: "bg-amber-50",
  },
  {
    id: "orders",
    icon: <ShoppingBag className="h-4 w-4" />,
    label: "Take orders & get paid",
    sub: "Quote builds, accept orders, get paid through the platform.",
    color: "text-blue-700",
    border: "border-blue-400",
    bg: "bg-blue-50",
  },
  {
    id: "claim",
    icon: <Search className="h-4 w-4" />,
    label: "Claim a business profile",
    sub: "You're already listed — take ownership of your profile.",
    color: "text-teal-700",
    border: "border-teal-400",
    bg: "bg-teal-50",
  },
  {
    id: "remove",
    icon: <Trash2 className="h-4 w-4" />,
    label: "Remove a business listing",
    sub: "Request removal of a profile that shouldn't be here.",
    color: "text-red-600",
    border: "border-red-300",
    bg: "bg-red-50",
  },
];

function GoalCTA({ goals }: { goals: GoalId[] }) {
  if (goals.includes("remove")) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 leading-relaxed">
        <p className="font-semibold mb-1">Request listing removal</p>
        <p className="text-xs text-red-500 mb-3">
          Email us from the address associated with the business and we'll process your removal request within 2 business days.
        </p>
        <a href="mailto:listings@builtinbyfor.com?subject=Remove+my+listing"
          className="inline-flex items-center gap-1.5 bg-red-600 text-white text-xs font-semibold px-4 py-2 rounded-lg hover:bg-red-700 transition-colors">
          <Mail className="h-3.5 w-3.5" /> Email removal request
        </a>
      </div>
    );
  }
  if (goals.includes("claim")) {
    return (
      <a href="/claim-builder"
        className="flex items-center justify-center gap-2 w-full bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold py-3 rounded-xl transition-colors">
        <Search className="h-4 w-4" /> Find &amp; claim my profile <ArrowRight className="h-4 w-4" />
      </a>
    );
  }
  if (goals.includes("orders")) {
    return (
      <div className="space-y-2">
        <a href="/claim-builder"
          className="flex items-center justify-center gap-2 w-full bg-primary hover:bg-primary/90 text-white text-sm font-semibold py-3 rounded-xl transition-colors">
          <Search className="h-4 w-4" /> Claim existing profile <ArrowRight className="h-4 w-4" />
        </a>
        <button disabled
          className="flex items-center justify-center gap-2 w-full border border-gray-200 text-gray-400 text-sm font-medium py-3 rounded-xl cursor-not-allowed">
          <Shield className="h-4 w-4" /> Apply as new builder
          <span className="text-[10px] bg-gray-100 text-gray-400 px-1.5 py-0.5 rounded ml-1">Coming soon</span>
        </button>
      </div>
    );
  }
  // share only
  return (
    <div className="space-y-2">
      <a href="/claim-builder"
        className="flex items-center justify-center gap-2 w-full bg-primary hover:bg-primary/90 text-white text-sm font-semibold py-3 rounded-xl transition-colors">
        <Search className="h-4 w-4" /> I'm already listed — claim it <ArrowRight className="h-4 w-4" />
      </a>
      <a href="/portfolio"
        className="flex items-center justify-center gap-2 w-full border border-gray-200 text-gray-600 text-sm font-medium py-3 rounded-xl hover:bg-gray-50 transition-colors">
        <Camera className="h-4 w-4" /> Create a sharing profile
      </a>
    </div>
  );
}

export default function BuilderSignup() {
  const [zip, setZip] = useState("");
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [goals, setGoals] = useState<GoalId[]>([]);

  function toggleGoal(id: GoalId) {
    setGoals(prev =>
      prev.includes(id) ? prev.filter(g => g !== id) : [...prev, id]
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (zip.length === 5 && email.includes("@")) setSubmitted(true);
  }

  return (
    <div className="min-h-screen bg-[#fafaf9]">
      <UnifiedHeader />

      <div className="max-w-md mx-auto px-4 py-10">

        {!submitted ? (
          /* ── Step 1: ZIP + email ── */
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1">Get started</p>
            <h1 className="font-display text-2xl text-neutral mb-1 leading-tight">Join as a builder</h1>
            <p className="text-sm text-gray-400 mb-7">We'll show you who's near you and what's possible.</p>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                <Input
                  placeholder="Your ZIP code"
                  inputMode="numeric"
                  value={zip}
                  onChange={e => setZip(e.target.value.replace(/\D/g, "").slice(0, 5))}
                  className="pl-9 h-11 text-sm rounded-xl border-gray-200 bg-white"
                  maxLength={5}
                  required
                />
              </div>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                <Input
                  type="email"
                  placeholder="Your email address"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="pl-9 h-11 text-sm rounded-xl border-gray-200 bg-white"
                  required
                />
              </div>
              <Button
                type="submit"
                disabled={zip.length < 5 || !email.includes("@")}
                className="w-full h-11 text-sm rounded-xl bg-primary hover:bg-primary/90 text-white disabled:opacity-40"
              >
                Continue <ArrowRight className="h-4 w-4 ml-1.5" />
              </Button>
            </form>

            <p className="text-[11px] text-gray-400 text-center mt-4">
              No credit card. No commitment. Just a look at what's nearby.
            </p>
          </div>

        ) : (
          /* ── Step 2: Goal selection ── */
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1">What brings you here?</p>
            <h1 className="font-display text-xl text-neutral mb-1 leading-tight">What do you want to do?</h1>
            <p className="text-xs text-gray-400 mb-5">Pick everything that applies — you can do more than one.</p>

            {/* Compact multi-select chips */}
            <div className="space-y-2 mb-6">
              {GOALS.map(g => {
                const on = goals.includes(g.id);
                return (
                  <button key={g.id} onClick={() => toggleGoal(g.id)}
                    className={`w-full flex items-start gap-3 p-3 rounded-xl border-2 text-left transition-all ${
                      on ? `${g.border} ${g.bg}` : "border-gray-100 bg-white hover:border-gray-200"
                    }`}
                  >
                    <div className={`mt-0.5 shrink-0 p-1.5 rounded-lg ${on ? g.bg : "bg-gray-100"} ${on ? g.color : "text-gray-400"}`}>
                      {g.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className={`text-sm font-semibold leading-tight ${on ? g.color : "text-neutral"}`}>{g.label}</div>
                      <div className="text-xs text-gray-400 mt-0.5 leading-snug">{g.sub}</div>
                    </div>
                    {on && <CheckCircle className={`h-4 w-4 shrink-0 mt-1 ${g.color}`} />}
                  </button>
                );
              })}
            </div>

            {/* CTA — changes based on selection */}
            {goals.length > 0 ? (
              <GoalCTA goals={goals} />
            ) : (
              <p className="text-xs text-gray-400 text-center">Select at least one option above.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
