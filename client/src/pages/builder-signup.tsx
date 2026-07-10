import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Header } from "@/components/header";
import {
  CheckCircle,
  Users,
  DollarSign,
  Clock,
  Star,
  ArrowRight,
  Search,
  Shield,
  Camera,
  ShoppingBag,
} from "lucide-react";
import { Link } from "wouter";

type BuilderPath = "share" | "orders" | null;

export default function BuilderSignup() {
  const [selectedPath, setSelectedPath] = useState<BuilderPath>(null);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-display text-neutral mb-4">
            Join Our Network of Builders
          </h1>
          <p className="text-xl text-neutral-light max-w-2xl mx-auto leading-relaxed">
            What would you like to do on the platform?
          </p>
        </div>

        {/* Intent fork — pick your path first */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          <button
            onClick={() => setSelectedPath("share")}
            className={`text-left rounded-2xl border-2 p-8 transition-all focus:outline-none ${
              selectedPath === "share"
                ? "border-primary bg-primary/5 shadow-md"
                : "border-gray-200 hover:border-primary/40 hover:shadow-sm"
            }`}
          >
            <div className="bg-amber-100 rounded-full p-4 w-14 h-14 mb-5">
              <Camera className="h-6 w-6 text-amber-700" />
            </div>
            <h3 className="text-xl font-display text-neutral mb-2">
              I just want to share my work
            </h3>
            <p className="text-neutral-light text-sm leading-relaxed mb-4">
              Post photos of pieces you've built, build an audience, and let
              buyers find you — no business setup or Tax ID required.
            </p>
            <ul className="space-y-2 text-sm text-neutral-light">
              {[
                "Live profile in under 60 seconds",
                "No account, password, or tax info needed to start",
                "Upgrade to take orders anytime",
              ].map((t) => (
                <li key={t} className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  {t}
                </li>
              ))}
            </ul>
            {selectedPath === "share" && (
              <div className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
                Selected <CheckCircle className="h-4 w-4" />
              </div>
            )}
          </button>

          <button
            onClick={() => setSelectedPath("orders")}
            className={`text-left rounded-2xl border-2 p-8 transition-all focus:outline-none ${
              selectedPath === "orders"
                ? "border-primary bg-primary/5 shadow-md"
                : "border-gray-200 hover:border-primary/40 hover:shadow-sm"
            }`}
          >
            <div className="bg-blue-100 rounded-full p-4 w-14 h-14 mb-5">
              <ShoppingBag className="h-6 w-6 text-blue-700" />
            </div>
            <h3 className="text-xl font-display text-neutral mb-2">
              I want to take orders &amp; get paid
            </h3>
            <p className="text-neutral-light text-sm leading-relaxed mb-4">
              Quote custom builds, accept orders, get paid through the platform,
              and build a verified business reputation.
            </p>
            <ul className="space-y-2 text-sm text-neutral-light">
              {[
                "Set your own rates and availability",
                "Milestone-based secure payments",
                "Access analytics, points &amp; equity tools",
              ].map((t) => (
                <li key={t} className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span dangerouslySetInnerHTML={{ __html: t }} />
                </li>
              ))}
            </ul>
            {selectedPath === "orders" && (
              <div className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
                Selected <CheckCircle className="h-4 w-4" />
              </div>
            )}
          </button>
        </div>

        {/* Action section — changes based on selected path */}
        {selectedPath === "share" && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-8 mb-10">
            <h2 className="text-2xl font-display text-neutral mb-2">
              Get your profile live in 60 seconds
            </h2>
            <p className="text-neutral-light mb-6">
              No password, business details, or tax info needed. Just a photo of
              your work and your first name.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Link href="/claim-builder">
                <Button className="w-full" size="lg">
                  <Search className="h-4 w-4 mr-2" />
                  I'm already listed — claim my profile
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
              <Link href="/portfolio">
                <Button variant="outline" className="w-full" size="lg">
                  <Camera className="h-4 w-4 mr-2" />
                  Create a new sharing profile
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
            </div>
            <p className="text-xs text-neutral-light mt-4">
              You can add ordering capability later — no commitment needed now.
            </p>
          </div>
        )}

        {selectedPath === "orders" && (
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-8 mb-10">
            <h2 className="text-2xl font-display text-neutral mb-2">
              Set up your builder business
            </h2>
            <p className="text-neutral-light mb-6">
              We'll verify your identity and business to protect both you and
              your customers. Tax ID is only requested when your first payment
              is released.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Link href="/claim-builder">
                <Button className="w-full" size="lg">
                  <Search className="h-4 w-4 mr-2" />
                  I'm already listed — claim my profile
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
              <Button variant="outline" className="w-full" size="lg" disabled>
                <Shield className="h-4 w-4 mr-2" />
                Apply as new builder
                <span className="ml-2 text-xs bg-gray-200 text-gray-600 px-1.5 py-0.5 rounded">
                  Coming soon
                </span>
              </Button>
            </div>
          </div>
        )}

        {!selectedPath && (
          <div className="text-center text-neutral-light mb-10">
            <p className="text-sm">Choose a path above to see your options.</p>
          </div>
        )}

        {/* Benefits strip */}
        <div className="bg-slate-50 rounded-2xl p-8">
          <h2 className="text-2xl font-display text-neutral text-center mb-8">
            Why Join Built In By For?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              {
                icon: <DollarSign className="h-6 w-6 text-green-600" />,
                bg: "bg-green-100",
                title: "Increase Revenue",
                desc: "Access to customers actively seeking custom furniture",
              },
              {
                icon: <Users className="h-6 w-6 text-blue-600" />,
                bg: "bg-blue-100",
                title: "Quality Customers",
                desc: "Pre-qualified buyers with real furniture needs and budgets",
              },
              {
                icon: <Star className="h-6 w-6 text-purple-600" />,
                bg: "bg-purple-100",
                title: "Build Reputation",
                desc: "Showcase your work and build trust through verified reviews",
              },
              {
                icon: <Clock className="h-6 w-6 text-orange-600" />,
                bg: "bg-orange-100",
                title: "Save Time",
                desc: "Streamlined communication and project management tools",
              },
            ].map((b) => (
              <div key={b.title} className="text-center">
                <div
                  className={`${b.bg} rounded-full p-3 w-12 h-12 mx-auto mb-4 flex items-center justify-center`}
                >
                  {b.icon}
                </div>
                <h4 className="font-display text-neutral mb-2">{b.title}</h4>
                <p className="text-sm text-neutral-light">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
