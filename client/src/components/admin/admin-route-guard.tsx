import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { Loader2 } from "lucide-react";

interface AdminRouteGuardProps {
  children: React.ReactNode;
  requireSuperAdmin?: boolean;
}

export function AdminRouteGuard({ children, requireSuperAdmin = false }: AdminRouteGuardProps) {
  const { admin, isLoading, isFetching, isAuthenticated, isSuperAdmin } = useAdminAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    // Don't redirect while a fetch is still in progress — avoids race condition after login
    if (!isLoading && !isFetching && !isAuthenticated) {
      setLocation("/admin/login");
      return;
    }

    if (!isLoading && isAuthenticated && requireSuperAdmin && !isSuperAdmin) {
      // Redirect to main admin dashboard if not super admin
      setLocation("/admin");
      return;
    }
  }, [isLoading, isFetching, isAuthenticated, isSuperAdmin, requireSuperAdmin, setLocation]);

  if (isLoading || isFetching) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Verifying admin access...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-muted-foreground">Redirecting to admin login...</p>
        </div>
      </div>
    );
  }

  if (requireSuperAdmin && !isSuperAdmin) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
          <p className="text-muted-foreground">Super admin privileges required.</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}