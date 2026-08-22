import { Request, Response, NextFunction } from 'express';
import { AnalyticsService } from './analyticsService';

// Use a separate type rather than extending Request to avoid user property conflict
type AuthenticatedRequest = Omit<Request, 'user'> & {
  user?: {
    claims?: {
      sub?: string;
      email?: string;
    };
  };
};

// Middleware to track user activities
export const trackUserActivity = (eventType: string) => {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.claims?.sub;
      const metadata = {
        path: req.path,
        method: req.method,
        userAgent: req.headers['user-agent'],
        referer: req.headers.referer,
      };

      await AnalyticsService.logEventFromRequest(
        eventType,
        req as unknown as Request,
        {
          userId,
          metadata,
        }
      );
    } catch (error) {
      console.error('Error tracking user activity:', error);
      // Don't fail the request if tracking fails
    }
    
    next();
  };
};

// Track page views
export const trackPageView = trackUserActivity('page_view');

// Track user login
export const trackUserLogin = trackUserActivity('user_login');

// Track user registration  
export const trackUserRegistration = trackUserActivity('user_registered');

// Track builder registration
export const trackBuilderRegistration = trackUserActivity('builder_registered');

// Track order creation
export const trackOrderCreation = trackUserActivity('order_created');

// Track order completion
export const trackOrderCompletion = trackUserActivity('order_completed');

// Track marketplace listing creation
export const trackMarketplaceListingCreation = trackUserActivity('marketplace_listing_created');

// Track marketplace transaction
export const trackMarketplaceTransaction = trackUserActivity('marketplace_transaction');

// Track builder verification
export const trackBuilderVerification = trackUserActivity('builder_verified');

// Track builder application
export const trackBuilderApplication = trackUserActivity('builder_application');

// Generic activity tracker with custom metadata
export const trackActivity = (eventType: string, getMetadata?: (req: AuthenticatedRequest) => any) => {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.claims?.sub;
      const baseMetadata = {
        path: req.path,
        method: req.method,
        userAgent: req.headers['user-agent'],
        referer: req.headers.referer,
      };
      
      const customMetadata = getMetadata ? getMetadata(req) : {};
      const metadata = { ...baseMetadata, ...customMetadata };

      await AnalyticsService.logEventFromRequest(
        eventType,
        req as unknown as Request,
        {
          userId,
          metadata,
        }
      );
    } catch (error) {
      console.error(`Error tracking ${eventType}:`, error);
    }
    
    next();
  };
};