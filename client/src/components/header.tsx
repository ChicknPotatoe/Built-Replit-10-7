import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/useAuth";
import { Hammer, Search, User, Settings, LogOut, Bell, Menu } from "lucide-react";
import { Link } from "wouter";

export function Header() {
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/">
            <a className="flex items-center cursor-pointer">
              <Hammer className="h-8 w-8 text-wood mr-3" />
              <div className="flex items-center space-x-1">
                <span className="text-xl font-display text-neutral">Built</span>
                <span className="text-lg font-cursive text-primary ml-1">in by for</span>
              </div>
            </a>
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
            <Link href="/become-builder">
              <span className="text-neutral-light hover:text-neutral transition-colors cursor-pointer">Become a Builder</span>
            </Link>
            <Link href="/supplier">
              <span className="text-neutral-light hover:text-neutral transition-colors cursor-pointer">Supplier</span>
            </Link>
            <Link href="/dashboard">
              <span className="text-neutral-light hover:text-neutral transition-colors cursor-pointer">Dashboard</span>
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
                    <AvatarImage src={user?.profileImageUrl || undefined} alt={user?.firstName || ""} />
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
                <DropdownMenuItem>
                  <Link href="/profile">
                    <div className="flex items-center w-full">
                      <User className="mr-2 h-4 w-4" />
                      <span>Profile</span>
                    </div>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Link href="/settings">
                    <div className="flex items-center w-full">
                      <Settings className="mr-2 h-4 w-4" />
                      <span>Settings</span>
                    </div>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 py-4">
            <nav className="flex flex-col space-y-2">
              <Link href="/builders">
                <span className="block px-3 py-2 text-neutral-light hover:text-neutral transition-colors cursor-pointer">Find Builders</span>
              </Link>
              <Link href="/create-order">
                <span className="block px-3 py-2 text-neutral-light hover:text-neutral transition-colors cursor-pointer">Create Order</span>
              </Link>
              <Link href="/orders">
                <span className="block px-3 py-2 text-neutral-light hover:text-neutral transition-colors cursor-pointer">My Orders</span>
              </Link>
              <Link href="/become-builder">
                <span className="block px-3 py-2 text-neutral-light hover:text-neutral transition-colors cursor-pointer">Become a Builder</span>
              </Link>
              <Link href="/supplier">
                <span className="block px-3 py-2 text-neutral-light hover:text-neutral transition-colors cursor-pointer">Supplier</span>
              </Link>
              <Link href="/dashboard">
                <span className="block px-3 py-2 text-neutral-light hover:text-neutral transition-colors cursor-pointer">Dashboard</span>
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
