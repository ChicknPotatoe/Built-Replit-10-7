import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LayoutGrid, MapPin, Rss, ShoppingBag } from "lucide-react";
import { useWebSocket } from "@/lib/websocket";
import { useAuth } from "@/hooks/useAuth";
import { usePWAStatus } from "./pwa-installer";

interface MobileNavigationProps {
  className?: string;
}

export function MobileNavigation({ className }: MobileNavigationProps) {
  const [location] = useLocation();
  const { user } = useAuth();
  const { notifications } = useWebSocket();
  const { isPWA } = usePWAStatus();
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

  const navItems = [
    {
      path: "/browse-built",
      icon: LayoutGrid,
      label: "Catalog",
    },
    {
      path: "/builders",
      icon: MapPin,
      label: "Map",
    },
    {
      path: "/",
      icon: Rss,
      label: "Live Feed",
      exact: true,
    },
    {
      path: "/orders",
      icon: ShoppingBag,
      label: "Orders",
      badge: notifications.length > 0 ? notifications.length : undefined,
    },
  ];

  const isActive = (path: string, exact?: boolean) => {
    if (exact) return location === path;
    if (path === "/browse-built") return location.startsWith("/browse-built");
    if (path === "/builders") return location.startsWith("/builder");
    if (path === "/orders") return location.startsWith("/orders");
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
          <div className="flex items-center justify-around px-2 py-2">
            {navItems.map((item, index) => {
              const Icon = item.icon;
              const active = isActive(item.path, item.exact);

              return (
                <Link
                  key={index}
                  href={item.path}
                  className={`relative flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all duration-200 min-w-[58px] ${
                    active
                      ? 'bg-primary/10 text-primary'
                      : 'text-gray-500 hover:bg-gray-50'
                  }`}
                  data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <div className="relative">
                    <Icon className="h-5 w-5" />
                    {item.badge && (
                      <Badge
                        variant="destructive"
                        className="absolute -top-2 -right-2 h-4 w-4 flex items-center justify-center text-xs p-0"
                      >
                        {item.badge > 99 ? '99+' : item.badge}
                      </Badge>
                    )}
                  </div>
                  <span className="text-[10px] font-medium">{item.label}</span>
                  {active && (
                    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-primary rounded-full" />
                  )}
                </Link>
              );
            })}
          </div>
        </Card>
      </div>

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
