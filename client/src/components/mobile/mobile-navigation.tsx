import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Home, Compass, ShoppingBag, User, Plus } from "lucide-react";
import { useWebSocket } from "@/lib/websocket";
import { usePWAStatus } from "./pwa-installer";
import { useAuth } from "@/hooks/useAuth";

interface MobileNavigationProps {
  className?: string;
}

export function MobileNavigation({ className }: MobileNavigationProps) {
  const [location] = useLocation();
  const { notifications } = useWebSocket();
  const { isPWA } = usePWAStatus();
  const { isAuthenticated } = useAuth();
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY < lastScrollY || currentScrollY < 100) {
        setIsVisible(true);
      } else if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setIsVisible(false);
      }
      setLastScrollY(currentScrollY);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  if (!isMobile) return null;

  // Hide bottom nav on pages that have their own full-screen layouts
  const hideOn = ["/", "/auth", "/admin", "/admin/login"];
  if (hideOn.some(p => location === p)) return null;

  const isActive = (path: string) => {
    if (path === "/dashboard") return location === "/dashboard" || location === "/";
    if (path === "/explore") return location.startsWith("/explore") || location.startsWith("/builders") || location.startsWith("/browse");
    if (path === "/orders") return location.startsWith("/orders");
    if (path === "/profile") return location.startsWith("/profile") || location.startsWith("/settings");
    return location === path;
  };

  return (
    <>
      <div
        className={`fixed bottom-0 left-0 right-0 z-40 transition-transform duration-300 ${
          isVisible ? 'translate-y-0' : 'translate-y-full'
        } ${className}`}
      >
        <Card className="mx-2 mb-2 rounded-2xl shadow-lg bg-white/95 backdrop-blur-md border-gray-200">
          <div className="flex items-center justify-around px-1 py-2">
            {/* Home */}
            <Link
              href="/dashboard"
              className={`relative flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all duration-200 min-w-[52px] ${
                isActive("/dashboard")
                  ? 'bg-primary/10 text-primary'
                  : 'text-gray-500 hover:bg-gray-50'
              }`}
              data-testid="nav-home"
            >
              <Home className="h-5 w-5" />
              <span className="text-[10px] font-medium">Home</span>
              {isActive("/dashboard") && (
                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-primary rounded-full" />
              )}
            </Link>

            {/* Explore */}
            <Link
              href="/explore"
              className={`relative flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all duration-200 min-w-[52px] ${
                isActive("/explore")
                  ? 'bg-primary/10 text-primary'
                  : 'text-gray-500 hover:bg-gray-50'
              }`}
              data-testid="nav-explore"
            >
              <Compass className="h-5 w-5" />
              <span className="text-[10px] font-medium">Explore</span>
              {isActive("/explore") && (
                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-primary rounded-full" />
              )}
            </Link>

            {/* Central Order CTA */}
            <Link
              href="/create-order"
              className="flex flex-col items-center gap-1 px-2 py-1"
              data-testid="nav-create-order"
            >
              <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center shadow-lg active:scale-95 transition-transform">
                <Plus className="h-6 w-6 text-white" />
              </div>
              <span className="text-[10px] font-medium text-primary">Order</span>
            </Link>

            {/* Orders */}
            <Link
              href="/orders"
              className={`relative flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all duration-200 min-w-[52px] ${
                isActive("/orders")
                  ? 'bg-primary/10 text-primary'
                  : 'text-gray-500 hover:bg-gray-50'
              }`}
              data-testid="nav-orders"
            >
              <div className="relative">
                <ShoppingBag className="h-5 w-5" />
                {notifications.length > 0 && (
                  <Badge
                    variant="destructive"
                    className="absolute -top-2 -right-2 h-4 w-4 flex items-center justify-center text-xs p-0"
                  >
                    {notifications.length > 99 ? '99+' : notifications.length}
                  </Badge>
                )}
              </div>
              <span className="text-[10px] font-medium">Orders</span>
              {isActive("/orders") && (
                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-primary rounded-full" />
              )}
            </Link>

            {/* Profile */}
            <Link
              href={isAuthenticated ? "/profile" : "/auth"}
              className={`relative flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all duration-200 min-w-[52px] ${
                isActive("/profile")
                  ? 'bg-primary/10 text-primary'
                  : 'text-gray-500 hover:bg-gray-50'
              }`}
              data-testid="nav-profile"
            >
              <User className="h-5 w-5" />
              <span className="text-[10px] font-medium">Profile</span>
              {isActive("/profile") && (
                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-primary rounded-full" />
              )}
            </Link>
          </div>
        </Card>
      </div>

      {/* Spacer so page content isn't hidden behind the nav */}
      <div className="h-20" />

      {isPWA && (
        <div className="fixed top-2 right-2 z-30">
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300 text-xs">
            App Mode
          </Badge>
        </div>
      )}
    </>
  );
}

export function MobileHeader({
  title,
  showBack = true,
  actions,
  className,
}: {
  title: string;
  showBack?: boolean;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-200 ${className}`}>
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          {showBack && (
            <button
              onClick={() => window.history.back()}
              className="p-2 -ml-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors"
              data-testid="button-back"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          )}
          <h1 className="text-lg font-semibold text-gray-900 truncate">{title}</h1>
        </div>
        {actions && (
          <div className="flex items-center gap-2">{actions}</div>
        )}
      </div>
    </div>
  );
}

export function MobileFAB({
  onClick,
  icon: Icon,
  label,
  className,
}: {
  onClick: () => void;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`fixed bottom-24 right-4 z-30 bg-primary text-white p-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 active:scale-95 ${className}`}
      data-testid="fab-button"
    >
      <Icon className="h-6 w-6" />
      <span className="sr-only">{label}</span>
    </button>
  );
}
