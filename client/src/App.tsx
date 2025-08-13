import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SitePasswordGuard } from "@/components/site-password-guard";
import { Auth0Provider } from "@auth0/auth0-react";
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
import TestLogin from "@/pages/test-login";
import AuthSetup from "@/pages/auth-setup";
import Auth0BrandingGuide from "@/pages/auth0-branding-guide";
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
import CustomAuthPage from "@/pages/auth-page";
import ProjectPlannerMockup from "@/pages/project-planner-mockup";
import SupplierDashboard from "@/pages/supplier-dashboard";
import AISearchPage from "@/pages/ai-search";
import AdminConsoleSimple from "@/pages/admin-console-simple";
import AdminAnalytics from "@/pages/admin-analytics";
import BuilderBusinessTools from "@/pages/builder-business-tools";
import BuilderProfitability from "@/pages/builder-profitability";
import DesignPlans from "@/pages/design-plans";
import ProjectEstimator from "@/pages/project-estimator";
import BuilderMakerspaces from "@/pages/builder-makerspaces";
import EnhancedCommunication from "@/pages/enhanced-communication";
import RegressionTesting from "@/pages/admin/regression-testing";
import CanYouBuildThis from "@/pages/can-you-build-this";
import SocialDemo from "@/pages/social-demo";

import { PWAInstaller } from "./components/mobile/pwa-installer";
import { MobileNavigation } from "./components/mobile/mobile-navigation";
import { useEffect } from "react";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {/* Landing page is always the home page for everyone */}
      <Route path="/" component={Landing} />
      <Route path="/dashboard" component={Home} />
      <Route path="/builders" component={Builders} />
      <Route path="/builder/:id" component={BuilderProfile} />
      <Route path="/create-order" component={CreateOrder} />
      <Route path="/orders" component={Orders} />
      <Route path="/orders/:id" component={OrderTracking} />
      <Route path="/orders/:id/payments" component={PaymentMilestones} />
      <Route path="/portfolio" component={PortfolioManagement} />
      <Route path="/checkout" component={Checkout} />
      <Route path="/builder-dashboard" component={BuilderDashboard} />
      <Route path="/builder-points" component={BuilderPoints} />
      <Route path="/builder-equity" component={BuilderEquity} />
      <Route path="/become-builder" component={BuilderSignup} />
      <Route path="/supplier" component={SupplierDashboard} />
      <Route path="/claim-builder" component={ClaimBuilderProfile} />
      <Route path="/claim-pending" component={ClaimPending} />
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/dashboard" component={AdminDashboard} />
      <Route path="/admin/points" component={AdminPoints} />
      <Route path="/admin/builders" component={AdminBuilders} />
      <Route path="/admin/regression-testing" component={RegressionTesting} />
      <Route path="/profile" component={Profile} />
      <Route path="/settings" component={Settings} />
      <Route path="/browse-furniture" component={BrowseFurniture} />
      <Route path="/marketplace/browse" component={() => <MarketplaceBrowse />} />
      <Route path="/marketplace/list" component={MarketplaceList} />
      <Route path="/marketplace/create" component={CreateMarketplaceListing} />
      <Route path="/marketplace/list-item" component={MarketplaceListItem} />
      <Route path="/project-planner-mockup" component={ProjectPlannerMockup} />
      <Route path="/ai-search" component={AISearchPage} />
      {/* Admin routes temporarily disabled for security */}
      {/* <Route path="/admin-console" component={AdminConsoleSimple} /> */}
      {/* <Route path="/admin/analytics" component={AdminAnalytics} /> */}
      <Route path="/builder/business-tools" component={BuilderBusinessTools} />
      <Route path="/builder/profitability" component={BuilderProfitability} />
      <Route path="/design-plans" component={DesignPlans} />
      <Route path="/project-estimator" component={ProjectEstimator} />
      <Route path="/builder/makerspaces" component={BuilderMakerspaces} />
      <Route path="/enhanced-communication" component={EnhancedCommunication} />
      <Route path="/can-you-build-this" component={CanYouBuildThis} />
      <Route path="/social-demo" component={SocialDemo} />

      <Route path="/auth" component={AuthPage} />
      <Route path="/api/callback" component={AuthPage} />
      <Route path="/login" component={CustomAuthPage} />
      <Route path="/test-login" component={TestLogin} />
      <Route path="/auth-setup" component={AuthSetup} />
      <Route path="/auth0-branding" component={Auth0BrandingGuide} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  // Register service worker for PWA functionality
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

  return (
    <QueryClientProvider client={queryClient}>
      <SitePasswordGuard>
        <Auth0Provider
          domain={import.meta.env.VITE_AUTH0_DOMAIN || "dev-cdknzeauqpacczls.us.auth0.com"}
          clientId={import.meta.env.VITE_AUTH0_CLIENT_ID || "O4HOZcUm8GzQoc2qMIEKsSIG3LDn1Eq5"}
          authorizationParams={{
            redirect_uri: window.location.origin + "/api/callback"
          }}
        >
          <TooltipProvider>
            <Toaster />
            <div className="relative">
              <Router />
              
              {/* Mobile navigation */}
              <MobileNavigation />
              
              {/* PWA installer prompt */}
              <PWAInstaller />
            </div>
          </TooltipProvider>
        </Auth0Provider>
      </SitePasswordGuard>
    </QueryClientProvider>
  );
}

export default App;
