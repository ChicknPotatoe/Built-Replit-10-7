import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/useAuth";
import { User, Settings, LogOut, Bell, Menu } from "lucide-react";
import { Link } from "wouter";

export function BuyerHeader() {
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo - Clickable to go home */}
          <Link href="/">
            <div className="flex items-center cursor-pointer">
              <div className="flex items-center space-x-1">
                <span className="text-xl font-display text-neutral">Built</span>
                <span className="text-lg font-cursive text-primary ml-1">in by for</span>
              </div>
            </div>
          </Link>
          
          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link href="/builders">
              <span className="text-neutral-light hover:text-neutral transition-colors cursor-pointer">Find Builders</span>
            </Link>
            <Link href="/create-order">
              <span className="text-neutral-light hover:text-neutral transition-colors cursor-pointer">Create Order</span>
            </Link>
            <Link href="/orders">
              <span className="text-neutral-light hover:text-neutral transition-colors cursor-pointer">My Orders</span>
            </Link>
            <Link href="/marketplace/list">
              <span className="text-neutral-light hover:text-neutral transition-colors cursor-pointer">List for Sale</span>
            </Link>
            <Link href="/marketplace/browse">
              <span className="text-neutral-light hover:text-neutral transition-colors cursor-pointer">Browse Marketplace</span>
            </Link>
          </nav>
          
          {/* Right Side */}
          <div className="flex items-center space-x-4">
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
                <div className="flex items-center justify-start gap-2 p-2">
                  <div className="flex flex-col space-y-1 leading-none">
                    <p className="font-medium">{user?.firstName} {user?.lastName}</p>
                    <p className="w-[200px] truncate text-sm text-muted-foreground">
                      {user?.email}
                    </p>
                  </div>
                </div>
                <DropdownMenuSeparator />
                <Link href="/profile">
                  <DropdownMenuItem>
                    <User className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </DropdownMenuItem>
                </Link>
                <Link href="/settings">
                  <DropdownMenuItem>
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Settings</span>
                  </DropdownMenuItem>
                </Link>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                <Menu className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 bg-white">
            <nav className="px-2 pt-2 pb-3 space-y-1">
              <Link href="/builders">
                <span className="block px-3 py-2 text-base font-medium text-neutral-light hover:text-neutral hover:bg-gray-50 rounded-md cursor-pointer">
                  Find Builders
                </span>
              </Link>
              <Link href="/create-order">
                <span className="block px-3 py-2 text-base font-medium text-neutral-light hover:text-neutral hover:bg-gray-50 rounded-md cursor-pointer">
                  Create Order
                </span>
              </Link>
              <Link href="/orders">
                <span className="block px-3 py-2 text-base font-medium text-neutral-light hover:text-neutral hover:bg-gray-50 rounded-md cursor-pointer">
                  My Orders
                </span>
              </Link>
              <Link href="/marketplace/list">
                <span className="block px-3 py-2 text-base font-medium text-neutral-light hover:text-neutral hover:bg-gray-50 rounded-md cursor-pointer">
                  List for Sale
                </span>
              </Link>
              <Link href="/marketplace/browse">
                <span className="block px-3 py-2 text-base font-medium text-neutral-light hover:text-neutral hover:bg-gray-50 rounded-md cursor-pointer">
                  Browse Marketplace
                </span>
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}