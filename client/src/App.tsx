import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import Builders from "@/pages/builders";
import BuilderProfile from "@/pages/builder-profile";
import OrderTracking from "@/pages/order-tracking";
import Checkout from "@/pages/checkout";
import BuilderDashboard from "@/pages/builder-dashboard";
import CreateOrder from "@/pages/create-order";
import PortfolioManagement from "@/pages/portfolio-management";
import PaymentMilestones from "@/pages/payment-milestones";
import BuilderSignup from "@/pages/builder-signup";
import TestLogin from "@/pages/test-login";
import AdminDashboard from "@/pages/admin-dashboard";
import Orders from "@/pages/orders";
import Profile from "@/pages/profile";
import Settings from "@/pages/settings";
import BrowseFurniture from "@/pages/browse-furniture";
import MarketplaceBrowse from "@/pages/marketplace-browse";
import MarketplaceList from "@/pages/marketplace-list";
import ClaimBuilderProfile from "@/pages/claim-builder-profile";
import ClaimPending from "@/pages/claim-pending";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <>
          <Route path="/" component={Landing} />
          <Route path="/become-builder" component={BuilderSignup} />
          <Route path="/claim-builder" component={ClaimBuilderProfile} />
          <Route path="/claim-pending" component={ClaimPending} />
          <Route path="/test-login" component={TestLogin} />
        </>
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/builders" component={Builders} />
          <Route path="/builder/:id" component={BuilderProfile} />
          <Route path="/create-order" component={CreateOrder} />
          <Route path="/orders" component={Orders} />
          <Route path="/orders/:id" component={OrderTracking} />
          <Route path="/orders/:id/payments" component={PaymentMilestones} />
          <Route path="/portfolio" component={PortfolioManagement} />
          <Route path="/checkout" component={Checkout} />
          <Route path="/builder-dashboard" component={BuilderDashboard} />
          <Route path="/become-builder" component={BuilderSignup} />
          <Route path="/claim-builder" component={ClaimBuilderProfile} />
          <Route path="/claim-pending" component={ClaimPending} />
          <Route path="/admin" component={AdminDashboard} />
          <Route path="/profile" component={Profile} />
          <Route path="/settings" component={Settings} />
          <Route path="/browse-furniture" component={BrowseFurniture} />
          <Route path="/marketplace/browse" component={MarketplaceBrowse} />
          <Route path="/marketplace/list" component={MarketplaceList} />
        </>
      )}
      {/* Allow marketplace browsing for non-authenticated users */}
      <Route path="/marketplace/browse" component={MarketplaceBrowse} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
