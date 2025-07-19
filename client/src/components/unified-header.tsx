import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/useAuth";
import { User, Settings, LogOut, Bell, Menu } from "lucide-react";
import { Link } from "wouter";

export function UnifiedHeader() {
  const { user, isAuthenticated } = useAuth();

  const handleLogin = () => {
    window.location.href = "/api/login";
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
            <div className="flex-shrink-0 flex items-center cursor-pointer">
              <div className="flex items-center space-x-1">
                <span className="text-2xl font-display text-neutral">Built</span>
                <span className="text-xl font-cursive text-primary ml-1">in by for</span>
              </div>
            </div>
          </Link>
          
          {/* Navigation - changes based on auth status */}
          <nav className="hidden md:flex space-x-8">
            {!isAuthenticated ? (
              <>
                <a href="#how-it-works" className="text-neutral-light hover:text-neutral transition-colors font-medium">How It Works</a>
                <a href="#what-do-you-need" className="text-neutral-light hover:text-neutral transition-colors font-medium">Get Started</a>
                <a href="#builders" className="text-neutral-light hover:text-neutral transition-colors font-medium">Find Builders</a>
                <a href="/become-builder" className="text-neutral-light hover:text-neutral transition-colors font-medium">Become a Builder</a>
              </>
            ) : (
              <>
                <Link href="/dashboard">
                  <span className="text-neutral-light hover:text-neutral transition-colors cursor-pointer font-medium">Dashboard</span>
                </Link>
                <Link href="/marketplace/list">
                  <span className="text-neutral-light hover:text-neutral transition-colors cursor-pointer font-medium">List for Sale</span>
                </Link>
                <Link href="/marketplace/browse">
                  <span className="text-neutral-light hover:text-neutral transition-colors cursor-pointer font-medium">Browse Marketplace</span>
                </Link>
              </>
            )}
          </nav>
          
          {/* Right Side - changes based on auth status */}
          <div className="flex items-center space-x-4">
            {!isAuthenticated ? (
              <Button onClick={handleLogin} className="bg-primary hover:bg-primary/90 text-white px-6 py-2.5 rounded-lg font-medium">
                Sign In / Get Started
              </Button>
            ) : (
              <>
                {/* Notifications */}
                <Button variant="ghost" size="sm">
                  <Bell className="h-4 w-4" />
                </Button>

                {/* User Menu */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={user?.profileImageUrl} alt={user?.firstName || ""} />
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
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}