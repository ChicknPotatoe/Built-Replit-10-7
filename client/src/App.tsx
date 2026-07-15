import { Switch, Route, Redirect, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SitePasswordGuard } from "@/components/site-password-guard";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import Builders from "@/pages/builders";
import BuilderProfile from "@/pages/builder-profile";
import OrderTracking from "@/pages/order-tracking";
import Checkout from "@/pages/checkout";
import BuilderDashboard from "@/pages/builder-dashboard";
import BuilderPoints from "@/pages/builder-points";
import BuilderEquity from "@/pages/builder-equity";
import CreateOrder from "@/pages/create-order";
import PortfolioManagement from "@/pages/portfolio-management";
import PaymentMilestones from "@/pages/payment-milestones";
import BuilderSignup from "@/pages/builder-signup";
import AdminLogin from "@/pages/admin-login";
import AdminDashboard from "@/pages/admin-dashboard";
import AdminPoints from "@/pages/admin-points";
import AdminBuilders from "@/pages/admin-builders";
import Orders from "@/pages/orders";
import Profile from "@/pages/profile";
import Settings from "@/pages/settings";
import BrowseFurniture from "@/pages/browse-furniture";
import MarketplaceBrowse from "@/pages/marketplace-browse";
import MarketplaceList from "@/pages/marketplace-list";
import CreateMarketplaceListing from "@/pages/create-marketplace-listing";
import MarketplaceListItem from "@/pages/marketplace-list-item";
import ClaimBuilderProfile from "@/pages/claim-builder-profile";
import ClaimPending from "@/pages/claim-pending";
import AuthPage from "@/pages/auth";
import ProjectPlannerMockup from "@/pages/project-planner-mockup";
import SupplierDashboard from "@/pages/supplier-dashboard";
import AISearchPage from "@/pages/ai-search";
import BuilderBusinessTools from "@/pages/builder-business-tools";
import BuilderProfitability from "@/pages/builder-profitability";
import DesignPlans from "@/pages/design-plans";
import ProjectEstimator from "@/pages/project-estimator";
import BuilderMakerspaces from "@/pages/builder-makerspaces";
import EnhancedCommunication from "@/pages/enhanced-communication";
import RegressionTesting from "@/pages/admin/regression-testing";
import CanYouBuildThis from "@/pages/can-you-build-this";
import BrowseBuilt from "@/pages/browse-built";
import Explore from "@/pages/explore";
import BuilderPastWork from "@/pages/builder-past-work";
import About from "@/pages/about";
import BuilderFeed from "@/pages/builder-feed";
import AdminInstagramQueue from "@/pages/admin-instagram-queue";

import { PWAInstaller } from "./components/mobile/pwa-installer";
import { MobileNavigation } from "./components/mobile/mobile-navigation";
import { useEffect } from "react";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {/* Landing page */}
      <Route path="/" component={Landing} />
      <Route path="/dashboard" component={Home} />

      {/* Canonical browse route — old aliases redirect */}
      <Route path="/browse" component={BrowseFurniture} />
      <Route path="/browse-furniture">
        {() => <Redirect to="/browse" />}
      </Route>

      {/* Explore (builders + marketplace tab switcher) */}
      <Route path="/explore" component={Explore} />
      {/* Builders direct access still works */}
      <Route path="/builders" component={Builders} />

      {/* Builder tool routes BEFORE the :id wildcard */}
      <Route path="/builder/business-tools" component={BuilderBusinessTools} />
      <Route path="/builder/profitability" component={BuilderProfitability} />
      <Route path="/builder/makerspaces" component={BuilderMakerspaces} />
      <Route path="/builder/past-work" component={BuilderPastWork} />
      <Route path="/builder/:id" component={BuilderProfile} />

      {/* Orders */}
      <Route path="/create-order" component={CreateOrder} />
      <Route path="/orders" component={Orders} />
      <Route path="/orders/:id" component={OrderTracking} />
      <Route path="/orders/:id/payments" component={PaymentMilestones} />

      {/* Portfolio & Profile */}
      <Route path="/portfolio" component={PortfolioManagement} />
      <Route path="/profile" component={Profile} />
      <Route path="/settings" component={Settings} />
      <Route path="/checkout" component={Checkout} />

      {/* Builder flows */}
      <Route path="/builder-dashboard" component={BuilderDashboard} />
      <Route path="/builder-points" component={BuilderPoints} />
      <Route path="/builder-equity" component={BuilderEquity} />
      <Route path="/become-builder" component={BuilderSignup} />

      {/* Supplier */}
      <Route path="/supplier" component={SupplierDashboard} />

      {/* Claim builder */}
      <Route path="/claim-builder" component={ClaimBuilderProfile} />
      <Route path="/claim-pending" component={ClaimPending} />

      {/* Browse Built — consolidated builders + already built */}
      <Route path="/browse-built" component={BrowseBuilt} />

      {/* Marketplace */}
      <Route path="/marketplace/browse" component={() => <MarketplaceBrowse />} />
      <Route path="/marketplace/list" component={MarketplaceList} />
      <Route path="/marketplace/create" component={CreateMarketplaceListing} />
      <Route path="/marketplace/list-item" component={MarketplaceListItem} />

      {/* Tools & features */}
      <Route path="/project-planner-mockup" component={ProjectPlannerMockup} />
      <Route path="/ai-search" component={AISearchPage} />
      <Route path="/design-plans" component={DesignPlans} />
      <Route path="/project-estimator" component={ProjectEstimator} />
      <Route path="/enhanced-communication" component={EnhancedCommunication} />
      <Route path="/can-you-build-this" component={CanYouBuildThis} />
      <Route path="/about" component={About} />
      <Route path="/builder-feed" component={BuilderFeed} />

      {/* Auth — single canonical /auth; all legacy paths redirect */}
      <Route path="/auth" component={AuthPage} />
      <Route path="/login">
        {() => <Redirect to="/auth" />}
      </Route>
      <Route path="/test-login">
        {() => <Redirect to="/auth" />}
      </Route>
      <Route path="/auth-setup">
        {() => <Redirect to="/auth" />}
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function AdminRouter() {
  return (
    <TooltipProvider>
      <Toaster />
      <Switch>
        <Route path="/admin/login" component={AdminLogin} />
        <Route path="/admin" component={AdminDashboard} />
        <Route path="/admin/dashboard">{() => <Redirect to="/admin" />}</Route>
        <Route path="/admin/points" component={AdminPoints} />
        <Route path="/admin/builders" component={AdminBuilders} />
        <Route path="/admin/regression-testing" component={RegressionTesting} />
        <Route path="/admin/instagram-queue" component={AdminInstagramQueue} />
      </Switch>
    </TooltipProvider>
  );
}

function App() {
  const [location] = useLocation();

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then((registration) => {
          console.log('SW registered: ', registration);
        })
        .catch((registrationError) => {
          console.log('SW registration failed: ', registrationError);
        });
    }
  }, []);

  // Admin routes bypass the site password gate entirely
  if (location.startsWith('/admin')) {
    return (
      <QueryClientProvider client={queryClient}>
        <AdminRouter />
      </QueryClientProvider>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <SitePasswordGuard>
        <TooltipProvider>
          <Toaster />
          <div className="relative">
            <Router />
            <MobileNavigation />
            <PWAInstaller />
          </div>
        </TooltipProvider>
      </SitePasswordGuard>
    </QueryClientProvider>
  );
}

export default App;
