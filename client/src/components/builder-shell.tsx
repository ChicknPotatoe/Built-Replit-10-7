import { Link, useLocation } from "wouter";
import { UnifiedHeader } from "./unified-header";
import {
  LayoutDashboard,
  FolderImage,
  Briefcase,
  Calculator,
  Building2,
  BookOpen,
  ClipboardList,
  Trophy,
  TrendingUp,
  ChevronRight,
} from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
}

const NAV: NavItem[] = [
  { href: "/builder-dashboard",       label: "Dashboard",          icon: LayoutDashboard },
  { href: "/portfolio",               label: "Portfolio",          icon: FolderImage },
  { href: "/builder/past-work",       label: "Import Past Work",   icon: BookOpen },
  { href: "/design-plans",            label: "Design Plans",       icon: ClipboardList },
  { href: "/project-estimator",       label: "Project Estimator",  icon: Calculator },
  { href: "/builder/business-tools",  label: "Business Tools",     icon: Briefcase },
  { href: "/builder/profitability",   label: "Profitability",      icon: TrendingUp },
  { href: "/builder/makerspaces",     label: "Makerspaces",        icon: Building2 },
  { href: "/builder-points",          label: "Points & Rewards",   icon: Trophy },
  { href: "/builder-equity",          label: "Equity",             icon: TrendingUp },
];

interface BuilderShellProps {
  children: React.ReactNode;
  title?: string;
}

export function BuilderShell({ children, title }: BuilderShellProps) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen bg-background">
      <UnifiedHeader />

      <div className="flex max-w-[1400px] mx-auto">
        {/* Left sidebar */}
        <aside className="hidden lg:flex flex-col w-56 flex-shrink-0 border-r border-gray-100 min-h-[calc(100vh-5rem)] pt-6 pb-8 px-3 sticky top-20 self-start">
          <p className="text-[10px] uppercase tracking-widest text-neutral-light font-semibold px-3 mb-3">
            Builder Tools
          </p>
          <nav className="flex flex-col gap-0.5">
            {NAV.map(item => {
              const active = location === item.href || location.startsWith(item.href + "/");
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href}>
                  <div
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
                      active
                        ? "bg-primary/10 text-primary font-medium"
                        : "text-neutral-light hover:text-neutral hover:bg-gray-50"
                    }`}
                  >
                    <Icon className="h-4 w-4 flex-shrink-0" />
                    <span>{item.label}</span>
                    {active && <ChevronRight className="h-3.5 w-3.5 ml-auto opacity-60" />}
                  </div>
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Main content */}
        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-8">
          {title && (
            <h1 className="text-2xl font-bold text-neutral mb-6 lg:hidden">{title}</h1>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
