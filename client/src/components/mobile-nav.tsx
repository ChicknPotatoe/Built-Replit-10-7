import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Menu, X, Home, Search, Hammer, ShoppingCart, User, Settings, LogOut } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export function MobileNav() {
  const [isOpen, setIsOpen] = useState(false);
  const [location] = useLocation();
  const { user, isAuthenticated } = useAuth();

  const isActive = (path: string) => location === path;

  const navItems = [
    { href: "/", label: "Home", icon: Home },
    { href: "/marketplace/browse", label: "Browse Already Built", icon: ShoppingCart },
    { href: "/browse-furniture", label: "Get It Built", icon: Search },
    { href: "/builders", label: "Browse Builders", icon: Hammer },
  ];

  const userItems = isAuthenticated ? [
    { href: "/profile", label: "Profile", icon: User },
    { href: "/orders", label: "My Orders", icon: ShoppingCart },
    { href: "/settings", label: "Settings", icon: Settings },
  ] : [];

  const builderItems = isAuthenticated && user?.userType === 'builder' ? [
    { href: "/builder-dashboard", label: "Builder Dashboard", icon: Hammer },
    { href: "/portfolio", label: "Portfolio", icon: Search },
  ] : [];

  const handleLinkClick = () => {
    setIsOpen(false);
  };

  return (
    <div className="md:hidden">
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="text-neutral hover:text-primary"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        
        <SheetContent side="right" className="w-80 bg-white">
          <SheetHeader className="pb-6">
            <SheetTitle className="font-display text-2xl text-neutral text-left">
              Built <span className="font-script italic text-primary">in by for</span>
            </SheetTitle>
          </SheetHeader>
          
          <div className="space-y-6">
            {/* Main Navigation */}
            <div className="space-y-1">
              <h3 className="font-body font-medium text-neutral-light text-sm uppercase tracking-wide mb-3">
                Navigation
              </h3>
              {navItems.map((item) => {
                const IconComponent = item.icon;
                return (
                  <Link key={item.href} href={item.href}>
                    <Button
                      variant="ghost"
                      className={`w-full justify-start h-12 font-body ${
                        isActive(item.href)
                          ? 'bg-primary/10 text-primary border-r-2 border-primary'
                          : 'text-neutral hover:bg-gray-50'
                      }`}
                      onClick={handleLinkClick}
                    >
                      <IconComponent className="h-5 w-5 mr-3" />
                      {item.label}
                    </Button>
                  </Link>
                );
              })}
            </div>

            {/* User Actions */}
            {isAuthenticated && (
              <div className="space-y-1">
                <h3 className="font-body font-medium text-neutral-light text-sm uppercase tracking-wide mb-3">
                  Account
                </h3>
                {userItems.map((item) => {
                  const IconComponent = item.icon;
                  return (
                    <Link key={item.href} href={item.href}>
                      <Button
                        variant="ghost"
                        className={`w-full justify-start h-12 font-body ${
                          isActive(item.href)
                            ? 'bg-primary/10 text-primary border-r-2 border-primary'
                            : 'text-neutral hover:bg-gray-50'
                        }`}
                        onClick={handleLinkClick}
                      >
                        <IconComponent className="h-5 w-5 mr-3" />
                        {item.label}
                      </Button>
                    </Link>
                  );
                })}
              </div>
            )}

            {/* Builder Actions */}
            {builderItems.length > 0 && (
              <div className="space-y-1">
                <h3 className="font-body font-medium text-neutral-light text-sm uppercase tracking-wide mb-3">
                  Builder Tools
                </h3>
                {builderItems.map((item) => {
                  const IconComponent = item.icon;
                  return (
                    <Link key={item.href} href={item.href}>
                      <Button
                        variant="ghost"
                        className={`w-full justify-start h-12 font-body ${
                          isActive(item.href)
                            ? 'bg-primary/10 text-primary border-r-2 border-primary'
                            : 'text-neutral hover:bg-gray-50'
                        }`}
                        onClick={handleLinkClick}
                      >
                        <IconComponent className="h-5 w-5 mr-3" />
                        {item.label}
                      </Button>
                    </Link>
                  );
                })}
              </div>
            )}

            {/* Authentication */}
            <div className="pt-6 border-t border-gray-200">
              {isAuthenticated ? (
                <div className="space-y-3">
                  <div className="px-3 py-2 bg-gray-50 rounded-lg">
                    <p className="font-body font-medium text-neutral text-sm">
                      {user?.firstName || user?.email}
                    </p>
                    <p className="font-body text-neutral-light text-xs">
                      {user?.userType === 'builder' ? 'Builder Account' : 'Customer Account'}
                    </p>
                  </div>
                  
                  <Button
                    onClick={() => {
                      window.location.href = "/api/logout";
                      handleLinkClick();
                    }}
                    variant="outline"
                    className="w-full border-red-200 text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Sign Out
                  </Button>
                </div>
              ) : (
                <Link href="/login">
                  <Button
                    className="w-full bg-primary hover:bg-primary-dark text-white"
                    onClick={handleLinkClick}
                  >
                    Sign In
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}