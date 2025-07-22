import { useAuth0 } from "@auth0/auth0-react";
import { useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AuthPage() {
  const { 
    user, 
    isAuthenticated, 
    isLoading, 
    loginWithRedirect, 
    logout,
    error
  } = useAuth0();
  const [, navigate] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    if (isAuthenticated && user) {
      toast({
        title: "Welcome!",
        description: "Successfully signed in to Built In By For",
      });
      navigate("/");
    }
  }, [isAuthenticated, user, navigate, toast]);

  useEffect(() => {
    if (error) {
      toast({
        title: "Authentication Error",
        description: error.message,
        variant: "destructive",
      });
    }
  }, [error, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-stone-50 to-stone-100">
        <Card className="w-full max-w-md border-stone-200 shadow-lg">
          <CardContent className="flex items-center justify-center p-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-3 text-neutral font-body">Loading...</span>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-stone-50 to-stone-100">
        <Card className="w-full max-w-md border-stone-200 shadow-lg">
          <CardContent className="flex items-center justify-center p-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-3 text-neutral font-body">Completing sign-in...</span>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 via-stone-100 to-warm-gray-50">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center min-h-[80vh]">
          {/* Left Column - Authentication Form */}
          <div className="flex flex-col justify-center">
            <Card className="w-full max-w-md mx-auto shadow-xl border-stone-200 bg-white/80 backdrop-blur-sm">
              <CardHeader className="text-center pb-6 space-y-4">
                <div className="mx-auto w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-4">
                  <div className="w-8 h-8 bg-primary rounded-lg"></div>
                </div>
                <CardTitle className="font-display text-3xl text-neutral">
                  Welcome
                </CardTitle>
                <CardDescription className="font-body text-neutral-light text-base leading-relaxed">
                  Sign in to Built In By For to connect with local furniture craftspeople and discover beautiful custom pieces
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-6">
                <Button
                  onClick={() => window.location.href = "/api/login"}
                  className="w-full h-12 bg-primary hover:bg-primary-dark text-white font-body font-medium text-base transition-all duration-200 rounded-lg shadow-sm"
                >
                  Continue with Email
                </Button>
                
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-stone-200" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="bg-white px-4 text-stone-500 font-body">or</span>
                  </div>
                </div>

                <Button
                  onClick={() => window.location.href = "/api/login"}
                  variant="outline"
                  className="w-full h-12 border-stone-300 hover:border-stone-400 text-neutral font-body font-medium text-base transition-all duration-200 rounded-lg"
                >
                  <svg className="mr-3 h-5 w-5" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Continue with Google
                </Button>

                <Button
                  onClick={() => window.location.href = "/api/login"}
                  variant="outline"
                  className="w-full h-12 border-stone-300 hover:border-stone-400 text-neutral font-body font-medium text-base transition-all duration-200 rounded-lg"
                >
                  <svg className="mr-3 h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                  </svg>
                  Continue with Apple
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Hero Content */}
          <div className="flex flex-col justify-center space-y-8 lg:pl-12">
            <div className="space-y-6">
              <h1 className="font-display text-5xl lg:text-6xl font-light text-neutral leading-tight">
                Built <span className="font-script italic text-primary">in by for</span>
              </h1>
              <p className="font-body text-xl text-neutral-light leading-relaxed max-w-lg">
                Connect with skilled local craftspeople to create custom furniture pieces that reflect your unique style and vision.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 max-w-lg">
              <div className="flex items-start space-x-4">
                <div className="w-8 h-8 bg-sage/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                  <div className="w-3 h-3 bg-sage rounded-full"></div>
                </div>
                <div>
                  <h3 className="font-body font-semibold text-neutral mb-1">Local Craftspeople</h3>
                  <p className="font-body text-neutral-light text-sm">Find verified furniture makers in your area</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-8 h-8 bg-wood/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                  <div className="w-3 h-3 bg-wood rounded-full"></div>
                </div>
                <div>
                  <h3 className="font-body font-semibold text-neutral mb-1">Custom Design</h3>
                  <p className="font-body text-neutral-light text-sm">Collaborate on pieces tailored to your space</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                  <div className="w-3 h-3 bg-primary rounded-full"></div>
                </div>
                <div>
                  <h3 className="font-body font-semibold text-neutral mb-1">Marketplace</h3>
                  <p className="font-body text-neutral-light text-sm">Browse and purchase already-built pieces</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}