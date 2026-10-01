import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { FurnitureExplorer } from "@/components/furniture-explorer";

export default function BrowseFurniture() {
  const { toast } = useToast();
  const { isAuthenticated } = useAuth();

  // Handle URL parameters for context from landing page
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const method = urlParams.get('method');
    const zipCode = urlParams.get('zipCode');
    
    if (method === 'browse' && zipCode) {
      toast({
        title: "Welcome to Browse & Like",
        description: `Continuing from your ${zipCode} area search. Like pieces that match your style!`,
      });
    }
  }, [toast]);

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-display text-neutral mb-2">Browse & Like Furniture</h1>
              <p className="text-xl text-neutral-light">Continuing from landing page - discover pieces to build your style profile</p>
            </div>
            <div className="flex items-center space-x-4">
              <a href="/" className="text-neutral hover:text-primary transition-colors">
                ← Back to Home
              </a>
              {isAuthenticated && (
                <a href="/api/logout" className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors">
                  Sign Out
                </a>
              )}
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