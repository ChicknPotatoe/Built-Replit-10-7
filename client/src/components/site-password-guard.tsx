import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Lock, Eye, EyeOff } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

const SITE_PASSWORD = "preview123"; // Simple password for preview access

export function SitePasswordGuard({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  // Check if password protection is enabled via feature flag
  const { data: featureFlags, isLoading: flagsLoading } = useQuery({
    queryKey: ['/api/feature-flags'],
    queryFn: async () => {
      try {
        const response = await fetch('/api/feature-flags');
        if (!response.ok) {
          throw new Error('Failed to fetch feature flags');
        }
        return response.json();
      } catch (error) {
        console.error('Error fetching feature flags:', error);
        return { flags: [] };
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (renamed from cacheTime in v5)
  });

  const passwordProtectionFlag = featureFlags?.flags?.find((flag: any) => flag.key === 'site_password_protection');
  const isPasswordProtectionEnabled = passwordProtectionFlag?.enabled !== false; // Default to enabled if not set

  useEffect(() => {
    // If password protection is disabled, automatically authenticate
    if (!isPasswordProtectionEnabled && !flagsLoading) {
      setIsAuthenticated(true);
      return;
    }

    // Check if user has already entered the correct password in this session
    const siteAuth = sessionStorage.getItem("siteAuthenticated");
    if (siteAuth === "true") {
      setIsAuthenticated(true);
    }
  }, [isPasswordProtectionEnabled, flagsLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === SITE_PASSWORD) {
      setIsAuthenticated(true);
      sessionStorage.setItem("siteAuthenticated", "true");
      setError("");
    } else {
      setError("Incorrect password. Please try again.");
      setPassword("");
    }
  };

  // Show loading while checking feature flags
  if (flagsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-stone-50 to-stone-100 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  // If password protection is disabled or user is authenticated, show children
  if (!isPasswordProtectionEnabled || isAuthenticated) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 to-stone-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-xl border-stone-200">
        <CardHeader className="text-center pb-6 space-y-4">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-4">
            <Lock className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="font-display text-3xl text-neutral">
            Built <span className="font-script italic text-primary">in by for</span>
          </CardTitle>
          <CardDescription className="font-body text-neutral-light text-base leading-relaxed">
            This site is currently password protected. Please enter the access code to continue.
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="font-body font-medium text-neutral text-sm">
                Access Code
              </label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter access code"
                  className="pr-10 h-12 font-body border-stone-300 focus:border-primary focus:ring-primary"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-neutral-light hover:text-neutral"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-700 font-body text-sm">{error}</p>
              </div>
            )}

            <Button
              type="submit"
              className="w-full h-12 bg-primary hover:bg-primary-dark text-white font-body font-medium text-base transition-all duration-200"
            >
              Access Site
            </Button>
          </form>

          <div className="mt-6 p-4 bg-stone-50 border border-stone-200 rounded-lg">
            <p className="font-body text-xs text-neutral-light text-center">
              This is a password-protected preview of the Built In By For furniture marketplace platform.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}