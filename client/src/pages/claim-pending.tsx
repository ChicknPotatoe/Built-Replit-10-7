import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Header } from "@/components/header";
import { 
  CheckCircle,
  Clock,
  Phone,
  Instagram,
  Mail,
  ArrowLeft
} from "lucide-react";
import { Link } from "wouter";

export default function ClaimPending() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="bg-green-100 rounded-full p-4">
              <CheckCircle className="h-12 w-12 text-green-600" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-neutral mb-2">
            Claim Submitted Successfully!
          </h1>
          <p className="text-lg text-neutral-light">
            We'll verify your profile and contact you soon
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              What Happens Next
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="bg-blue-100 rounded-full p-2 mt-1">
                  <Phone className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-medium text-neutral mb-1">
                    Verification Contact (Within 24 hours)
                  </h3>
                  <p className="text-sm text-neutral-light">
                    Our team will contact you via your preferred method to verify your identity 
                    and business ownership.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="bg-purple-100 rounded-full p-2 mt-1">
                  <Instagram className="h-4 w-4 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-medium text-neutral mb-1">
                    Business Authentication
                  </h3>
                  <p className="text-sm text-neutral-light">
                    We'll verify your business details, social media presence, and credentials 
                    to ensure profile accuracy.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="bg-green-100 rounded-full p-2 mt-1">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                </div>
                <div>
                  <h3 className="font-medium text-neutral mb-1">
                    Profile Activation
                  </h3>
                  <p className="text-sm text-neutral-light">
                    Once verified, your profile will be activated and you'll gain access to 
                    the builder dashboard to manage orders and customers.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="bg-orange-100 rounded-full p-2 mt-1">
                  <Mail className="h-4 w-4 text-orange-600" />
                </div>
                <div>
                  <h3 className="font-medium text-neutral mb-1">
                    Welcome & Setup
                  </h3>
                  <p className="text-sm text-neutral-light">
                    You'll receive login credentials and a welcome guide to help you 
                    get started with your first orders.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-medium text-blue-900 mb-2">
                Need Help or Have Questions?
              </h4>
              <p className="text-blue-800 text-sm mb-3">
                If you have any questions about the verification process or need assistance, 
                feel free to reach out to our support team.
              </p>
              <Button variant="outline" size="sm" className="text-blue-700 border-blue-300">
                Contact Support
              </Button>
            </div>

            <div className="flex justify-center">
              <Link href="/">
                <Button variant="outline" className="flex items-center gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  Return to Homepage
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}