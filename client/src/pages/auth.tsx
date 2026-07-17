import { useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export default function AuthPage() {
  const { isAuthenticated, isLoading } = useAuth();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard");
    }
  }, [isAuthenticated, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-stone-50 to-stone-100">
        <Card className="w-full max-w-md">
          <CardContent className="flex items-center justify-center p-8">
            <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
            <span className="ml-2 text-stone-600">Loading...</span>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-stone-50 to-stone-100">
        <Card className="w-full max-w-md">
          <CardContent className="flex items-center justify-center p-8">
            <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
            <span className="ml-2 text-stone-600">Completing sign-in...</span>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 to-stone-100">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center min-h-[80vh]">
          <div className="flex flex-col justify-center">
            <Card className="w-full max-w-md mx-auto shadow-xl border-stone-200">
              <CardHeader className="text-center pb-6">
                <div className="mb-4">
                  <h1 className="text-3xl font-bold text-stone-800" style={{ fontFamily: 'Playfair Display' }}>
                    Built <em className="text-teal-600" style={{ fontFamily: 'Dancing Script' }}>in by for</em>
                  </h1>
                </div>
                <CardTitle className="text-2xl text-stone-800">Welcome</CardTitle>
                <CardDescription className="text-stone-600 text-base">
                  Sign in to connect with skilled furniture builders and discover unique pieces
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                <a href="/become-builder" className="block w-full">
                  <Button
                    variant="outline"
                    className="w-full bg-white hover:bg-stone-50 text-stone-800 border-stone-300 py-6 text-lg font-medium rounded-lg transition-all duration-200"
                  >
                    Become A Builder
                  </Button>
                </a>

                <Button
                  onClick={() => window.location.href = '/api/login'}
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white py-6 text-lg font-medium rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl"
                >
                  Sign In / Sign Up
                </Button>

                <div className="text-center">
                  <p className="text-sm text-stone-500">
                    Secure authentication powered by Auth0
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex flex-col justify-center space-y-8">
            <div>
              <h2 className="text-4xl font-bold text-stone-800 mb-6" style={{ fontFamily: 'Playfair Display' }}>
                Discover Exceptional Furniture
              </h2>
              <p className="text-xl text-stone-600 mb-8 leading-relaxed">
                Connect with skilled craftspeople who create beautiful, custom furniture pieces.
                From concept to completion, find the perfect builder for your vision.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
