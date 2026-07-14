import { Express } from "express";
import { auth, requiresAuth } from "express-openid-connect";
import { storage } from "./storage";

export function setupAuth0Auth(app: Express) {
  app.set("trust proxy", 1);

  // Ensure issuer URL has protocol
  const issuerBaseURL = process.env.AUTH0_ISSUER_BASE_URL!;
  const formattedIssuerURL = issuerBaseURL.startsWith('http') 
    ? issuerBaseURL 
    : `https://${issuerBaseURL}`;

  // Determine base URL — prefer REPLIT_DOMAINS (always current) over AUTH0_BASE_URL secret
  const replitDomain = process.env.REPLIT_DOMAINS || process.env.REPLIT_DEV_DOMAIN;
  const baseURL = replitDomain
    ? `https://${replitDomain.split(',')[0].trim()}`
    : (process.env.AUTH0_BASE_URL || 'http://localhost:5000');

  console.log(`[Auth0] Using baseURL: ${baseURL}`);

  // Auth0 configuration
  const config = {
    authRequired: false,
    auth0Logout: true,
    secret: process.env.AUTH0_SECRET!,
    baseURL,
    clientID: process.env.AUTH0_CLIENT_ID!,
    issuerBaseURL: formattedIssuerURL,
    routes: {
      login: '/api/login',
      callback: '/api/callback',
      logout: '/api/logout'
    }
  };

  // Apply Auth0 middleware
  app.use(auth(config));

  // Custom user endpoint that syncs with our database
  app.get('/api/auth/user', async (req: any, res) => {
    try {
      if (!req.oidc.isAuthenticated()) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const auth0User = req.oidc.user;
      
      // Check if user exists in our database
      let user = await storage.getUserByEmail(auth0User.email);
      
      if (!user) {
        // Create new user
        user = await storage.createUser({
          email: auth0User.email,
          firstName: auth0User.given_name || null,
          lastName: auth0User.family_name || null,
          profileImageUrl: auth0User.picture || null,
          auth0Id: auth0User.sub,
          userType: 'buyer', // default role
          stripeCustomerId: null,
          stripeSubscriptionId: null,
        });
      } else if (!user.auth0Id) {
        // Update existing user with Auth0 ID
        user = await storage.updateUser(user.id, {
          auth0Id: auth0User.sub,
          firstName: auth0User.given_name || user.firstName,
          lastName: auth0User.family_name || user.lastName,
          profileImageUrl: auth0User.picture || user.profileImageUrl,
        });
      }

      res.json(user);
    } catch (error) {
      console.error("Error fetching/creating user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Custom login route
  app.get('/api/login', (req, res) => {
    res.oidc.login({
      returnTo: req.query.returnTo as string || '/'
    });
  });
}

// Middleware to check if user is authenticated and get user data
export async function isAuthenticated(req: any, res: any, next: any) {
  if (!req.oidc.isAuthenticated()) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const auth0User = req.oidc.user;
    const user = await storage.getUserByEmail(auth0User.email);
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    // Attach user to request
    req.user = user;
    req.userId = user.id;
    next();
  } catch (error) {
    console.error("Authentication error:", error);
    res.status(500).json({ message: "Authentication error" });
  }
}