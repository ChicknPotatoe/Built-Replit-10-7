import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { FurnitureExplorer } from "@/components/furniture-explorer";

export default function BrowseFurniture() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to browse furniture and save your preferences.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-display text-neutral mb-2">Browse Built Furniture</h1>
              <p className="text-xl text-neutral-light">Discover and like pieces to build your style profile</p>
            </div>
            <div className="flex items-center space-x-4">
              <a href="/" className="text-neutral hover:text-primary transition-colors">
                ← Back to Home
              </a>
              <a href="/api/logout" className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors">
                Sign Out
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Furniture Explorer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <FurnitureExplorer />
      </div>
    </div>
  );
}