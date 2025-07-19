import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Header } from "@/components/header";
import { CheckCircle, Users, DollarSign, Clock, Star, ArrowRight, Search, Shield } from "lucide-react";
import { Link } from "wouter";

export default function BuilderSignup() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-display text-neutral mb-4">
            Join Our Network of Verified Builders
          </h1>
          <p className="text-xl text-neutral-light max-w-2xl mx-auto leading-relaxed">
            Connect with customers seeking custom furniture and grow your business 
            through our trusted platform
          </p>
        </div>

        {/* Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {/* Claim Existing Profile */}
          <Card className="border-2 border-primary hover:shadow-lg transition-shadow">
            <CardContent className="p-8 text-center">
              <div className="bg-primary/10 rounded-full p-4 w-16 h-16 mx-auto mb-6">
                <Search className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-2xl font-display text-neutral mb-4">
                Claim Your Profile
              </h3>
              <p className="text-neutral-light mb-6">
                Already listed in our directory? Search for your business and claim 
                your profile to start receiving orders.
              </p>
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-2 text-sm text-neutral-light">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  Fast verification process
                </div>
                <div className="flex items-center gap-2 text-sm text-neutral-light">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  Keep existing reviews and ratings
                </div>
                <div className="flex items-center gap-2 text-sm text-neutral-light">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  Immediate access to orders
                </div>
              </div>
              <Link href="/claim-builder">
                <Button className="w-full">
                  Search & Claim Profile
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Apply as New Builder */}
          <Card className="border-2 hover:shadow-lg transition-shadow">
            <CardContent className="p-8 text-center">
              <div className="bg-blue-100 rounded-full p-4 w-16 h-16 mx-auto mb-6">
                <Users className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-2xl font-display text-neutral mb-4">
                Apply as New Builder
              </h3>
              <p className="text-neutral-light mb-6">
                New to our platform? Submit an application to join our verified 
                network of furniture craftspeople.
              </p>
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-2 text-sm text-neutral-light">
                  <Shield className="h-4 w-4 text-blue-600" />
                  Comprehensive verification
                </div>
                <div className="flex items-center gap-2 text-sm text-neutral-light">
                  <Shield className="h-4 w-4 text-blue-600" />
                  Build your profile from scratch
                </div>
                <div className="flex items-center gap-2 text-sm text-neutral-light">
                  <Shield className="h-4 w-4 text-blue-600" />
                  Access to all platform features
                </div>
              </div>
              <Button variant="outline" className="w-full" disabled>
                Coming Soon
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Benefits Section */}
        <div className="bg-slate-50 rounded-2xl p-8 mb-12">
          <h2 className="text-3xl font-display text-neutral text-center mb-8">
            Why Join Built In By For?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="bg-green-100 rounded-full p-3 w-12 h-12 mx-auto mb-4">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
              <h4 className="font-display text-neutral mb-2">Increase Revenue</h4>
              <p className="text-sm text-neutral-light">
                Access to customers actively seeking custom furniture
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-blue-100 rounded-full p-3 w-12 h-12 mx-auto mb-4">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <h4 className="font-display text-neutral mb-2">Quality Customers</h4>
              <p className="text-sm text-neutral-light">
                Pre-qualified buyers with real furniture needs and budgets
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-purple-100 rounded-full p-3 w-12 h-12 mx-auto mb-4">
                <Star className="h-6 w-6 text-purple-600" />
              </div>
              <h4 className="font-display text-neutral mb-2">Build Reputation</h4>
              <p className="text-sm text-neutral-light">
                Showcase your work and build trust through verified reviews
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-orange-100 rounded-full p-3 w-12 h-12 mx-auto mb-4">
                <Clock className="h-6 w-6 text-orange-600" />
              </div>
              <h4 className="font-display text-neutral mb-2">Save Time</h4>
              <p className="text-sm text-neutral-light">
                Streamlined communication and project management tools
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <p className="text-neutral-light mb-4">
            Ready to grow your furniture business?
          </p>
          <Link href="/claim-builder">
            <Button size="lg" className="px-8">
              Get Started Today
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}