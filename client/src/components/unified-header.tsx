import { useState } from "react";  
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/useAuth";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { User, Settings, LogOut, Bell, Menu, ChevronDown, ChevronRight, Hammer } from "lucide-react";
import { MobileNav } from "./mobile-nav";
import { Link } from "wouter";
import { BrandLogo } from "./brand-logo";

export function UnifiedHeader() {
  const { user, isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [builderToolsOpen, setBuilderToolsOpen] = useState(false);
  const queryClient = useQueryClient();
  const { data: notifications = [] } = useQuery<any[]>({
    queryKey: ["/api/buyer-notifications"],
    enabled: isAuthenticated,
    refetchInterval: 30000,
  });
  const unreadCount = notifications.filter((notification: any) => !notification.isRead).length;
  const markAllRead = useMutation({
    mutationFn: () => apiRequest("POST", "/api/buyer-notifications/read-all", {}),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/buyer-notifications"] }),
  });

  const handleLogin = () => {
    window.location.href = "/auth";
  };

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo - Always clickable to home */}
          <Link href="/">
            <div className="flex-shrink-0 cursor-pointer">
              <BrandLogo size="md" />
            </div>
          </Link>
          
          {/* Navigation - consistent for all users */}
          <nav className="hidden md:flex space-x-8">
            <Link href="/about">
              <span className="text-neutral-light hover:text-neutral transition-colors cursor-pointer font-medium">About</span>
            </Link>
            <Link href="/browse">
              <span className="text-neutral-light hover:text-neutral transition-colors cursor-pointer font-medium">Get It Built</span>
            </Link>
            <Link href="/browse-built">
              <span className="text-neutral-light hover:text-neutral transition-colors cursor-pointer font-medium">Browse Built Things</span>
            </Link>
            <Link href="/builders">
              <span className="text-neutral-light hover:text-neutral transition-colors cursor-pointer font-medium">Browse Builders</span>
            </Link>
            <Link href="/faqs">
              <span className="text-neutral-light hover:text-neutral transition-colors cursor-pointer font-medium">FAQ</span>
            </Link>

            {user?.userType === "builder" && (
              <>
                <Link href="/builder/business-tools">
                  <span className="text-neutral-light hover:text-neutral transition-colors cursor-pointer font-medium">Business Tools</span>
                </Link>
                <Link href="/builder/profitability">
                  <span className="text-neutral-light hover:text-neutral transition-colors cursor-pointer font-medium">Profitability</span>
                </Link>
                <Link href="/design-plans">
                  <span className="text-neutral-light hover:text-neutral transition-colors cursor-pointer font-medium">Design Plans</span>
                </Link>
                <Link href="/project-estimator">
                  <span className="text-neutral-light hover:text-neutral transition-colors cursor-pointer font-medium">Project Estimator</span>
                </Link>
                <Link href="/builder/makerspaces">
                  <span className="text-neutral-light hover:text-neutral transition-colors cursor-pointer font-medium">Makerspaces</span>
                </Link>
              </>
            )}
            <Link href="/become-builder">
              <span className="flex items-center gap-1.5 border border-primary text-primary bg-white hover:bg-primary/5 transition-colors cursor-pointer font-medium text-sm px-3 py-1.5 rounded-lg">
                <Hammer className="h-3.5 w-3.5" />
                Become a Builder
              </span>
            </Link>
            {!isAuthenticated && (
              <span 
                onClick={handleLogin} 
                className="text-neutral-light hover:text-neutral transition-colors cursor-pointer font-medium"
              >
                Log In
              </span>
            )}
          </nav>
          
          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[400px]">
                <div className="flex flex-col h-full">
                  {/* Logo in mobile menu */}
                  <div className="flex justify-center py-6 border-b">
                    <Link href="/" onClick={() => setMobileMenuOpen(false)}>
                      <BrandLogo size="lg" />
                    </Link>
                  </div>

                  {/* Navigation Links */}
                  <nav className="flex flex-col space-y-1 py-6">
                    <Link href="/about" onClick={() => setMobileMenuOpen(false)}>
                      <span className="text-lg text-neutral-light hover:text-neutral transition-colors cursor-pointer font-medium block py-2">About</span>
                    </Link>
                    <Link href="/browse" onClick={() => setMobileMenuOpen(false)}>
                      <span className="text-lg text-neutral-light hover:text-neutral transition-colors cursor-pointer font-medium block py-2">Get It Built</span>
                    </Link>
                    <Link href="/browse-built" onClick={() => setMobileMenuOpen(false)}>
                      <span className="text-lg text-neutral-light hover:text-neutral transition-colors cursor-pointer font-medium block py-2">Browse Built Things</span>
                    </Link>
                    <Link href="/builders" onClick={() => setMobileMenuOpen(false)}>
                      <span className="text-lg text-neutral-light hover:text-neutral transition-colors cursor-pointer font-medium block py-2">Browse Builders</span>
                    </Link>
                    <Link href="/faqs" onClick={() => setMobileMenuOpen(false)}>
                      <span className="text-lg text-neutral-light hover:text-neutral transition-colors cursor-pointer font-medium block py-2">FAQ</span>
                    </Link>

                    {user?.userType !== "builder" && (
                      <Link href="/become-builder" onClick={() => setMobileMenuOpen(false)}>
                        <span className="text-lg text-primary hover:text-primary/80 transition-colors cursor-pointer font-medium flex items-center gap-2 py-2">
                          <Hammer className="h-4 w-4" />
                          Become a Builder
                        </span>
                      </Link>
                    )}

                    {/* Builder Tools - collapsible accordion */}
                    {user?.userType === "builder" && (
                      <div className="mt-2">
                        <button
                          onClick={() => setBuilderToolsOpen(!builderToolsOpen)}
                          className="flex items-center justify-between w-full text-lg text-neutral-light hover:text-neutral transition-colors font-medium py-2"
                        >
                          <span className="flex items-center gap-2">
                            <Hammer className="h-4 w-4" />
                            Builder Tools
                          </span>
                          {builderToolsOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                        </button>
                        {builderToolsOpen && (
                          <div className="pl-6 flex flex-col space-y-1 border-l-2 border-primary/20 ml-2">
                            <Link href="/builder-dashboard" onClick={() => setMobileMenuOpen(false)}>
                              <span className="text-base text-neutral-light hover:text-neutral transition-colors cursor-pointer block py-1.5">Dashboard</span>
                            </Link>
                            <Link href="/builder/business-tools" onClick={() => setMobileMenuOpen(false)}>
                              <span className="text-base text-neutral-light hover:text-neutral transition-colors cursor-pointer block py-1.5">Business Tools</span>
                            </Link>
                            <Link href="/builder/profitability" onClick={() => setMobileMenuOpen(false)}>
                              <span className="text-base text-neutral-light hover:text-neutral transition-colors cursor-pointer block py-1.5">Profitability</span>
                            </Link>
                            <Link href="/design-plans" onClick={() => setMobileMenuOpen(false)}>
                              <span className="text-base text-neutral-light hover:text-neutral transition-colors cursor-pointer block py-1.5">Design Plans</span>
                            </Link>
                            <Link href="/project-estimator" onClick={() => setMobileMenuOpen(false)}>
                              <span className="text-base text-neutral-light hover:text-neutral transition-colors cursor-pointer block py-1.5">Project Estimator</span>
                            </Link>
                            <Link href="/builder/makerspaces" onClick={() => setMobileMenuOpen(false)}>
                              <span className="text-base text-neutral-light hover:text-neutral transition-colors cursor-pointer block py-1.5">Makerspaces</span>
                            </Link>
                          </div>
                        )}
                      </div>
                    )}
                  </nav>

                  {/* Auth Section */}
                  <div className="mt-auto border-t pt-6 space-y-3">
                    <Link href="/become-builder" onClick={() => setMobileMenuOpen(false)}>
                      <Button variant="outline" className="w-full border-primary text-primary bg-white hover:bg-primary/5 py-3 text-lg font-medium">
                        Become a Builder
                      </Button>
                    </Link>
                    {!isAuthenticated ? (
                      <Button onClick={() => { handleLogin(); setMobileMenuOpen(false); }} className="w-full bg-primary hover:bg-primary/90 text-white py-3 text-lg font-medium">
                        Log In
                      </Button>
                    ) : (
                      <div className="space-y-4">
                        {/* User Profile */}
                        <div className="flex items-center space-x-3 p-3 rounded-lg bg-gray-50">
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={user?.profileImageUrl || undefined} alt={user?.firstName || ""} />
                            <AvatarFallback>
                              {user?.firstName?.[0]}{user?.lastName?.[0]}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{user?.firstName} {user?.lastName}</p>
                            <p className="text-sm text-gray-500">{user?.email}</p>
                          </div>
                        </div>
                        
                        {/* Menu Items */}
                        <div className="space-y-1">
                          <Link href="/profile" onClick={() => setMobileMenuOpen(false)}>
                            <Button variant="ghost" className="w-full justify-start text-left">
                              <User className="mr-2 h-4 w-4" />
                              Profile
                            </Button>
                          </Link>
                          <Link href="/orders" onClick={() => setMobileMenuOpen(false)}>
                            <Button variant="ghost" className="w-full justify-start text-left">
                              <Bell className="mr-2 h-4 w-4" />
                              My Orders
                            </Button>
                          </Link>
                          <Link href="/settings" onClick={() => setMobileMenuOpen(false)}>
                            <Button variant="ghost" className="w-full justify-start text-left">
                              <Settings className="mr-2 h-4 w-4" />
                              Settings
                            </Button>
                          </Link>
                        </div>
                        
                        {/* Logout */}
                        <Button 
                          onClick={() => { handleLogout(); setMobileMenuOpen(false); }} 
                          variant="outline" 
                          className="w-full justify-start text-left border-red-200 text-red-600 hover:bg-red-50"
                        >
                          <LogOut className="mr-2 h-4 w-4" />
                          Log Out
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>

          {/* Desktop Right Side - authenticated user menu */}
          {isAuthenticated && (
            <div className="hidden md:flex items-center space-x-4">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="relative" aria-label="Notifications">
                    <Bell className="h-4 w-4" />
                    {unreadCount > 0 && (
                      <span className="absolute -right-1 -top-1 min-w-4 h-4 rounded-full bg-primary px-1 text-[10px] leading-4 text-white">
                        {unreadCount > 9 ? "9+" : unreadCount}
                      </span>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-80">
                  <div className="flex items-center justify-between px-2 py-1.5">
                    <p className="text-sm font-medium">Notifications</p>
                    {unreadCount > 0 && (
                      <button onClick={() => markAllRead.mutate()} className="text-xs text-primary hover:underline">
                        Mark all read
                      </button>
                    )}
                  </div>
                  <DropdownMenuSeparator />
                  {notifications.length === 0 ? (
                    <p className="px-2 py-4 text-sm text-muted-foreground">You’re all caught up.</p>
                  ) : notifications.slice(0, 6).map((notification: any) => (
                    <DropdownMenuItem key={notification.id} className="block whitespace-normal py-2">
                      <p className={`text-sm ${notification.isRead ? "font-normal" : "font-semibold"}`}>{notification.title}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{notification.message}</p>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* User Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user?.profileImageUrl || undefined} alt={user?.firstName || ""} />
                      <AvatarFallback>
                        {user?.firstName?.[0]}{user?.lastName?.[0]}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <div className="flex flex-col space-y-1 p-2">
                    <p className="text-sm font-medium leading-none">{user?.firstName} {user?.lastName}</p>
                    <p className="text-xs leading-none text-muted-foreground">{user?.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <User className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Settings</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
                </DropdownMenu>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
