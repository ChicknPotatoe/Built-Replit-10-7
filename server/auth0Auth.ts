import { Express } from "express";
import { auth, requiresAuth } from "express-openid-connect";
import { storage } from "./storage";

function getBaseURL(): string {
  // In the Replit development workflow, use the preview host so the
  // transaction cookie and callback remain on the same origin. Deployed
  // environments use the configured public Auth0 URL below.
  if (process.env.NODE_ENV !== "production" && process.env.REPLIT_DOMAINS) {
    const domain = process.env.REPLIT_DOMAINS.split(',')[0].trim();
    return `https://${domain}`;
  }

  const configuredBaseURL = process.env.AUTH0_BASE_URL?.trim();
  if (configuredBaseURL) {
    try {
      const configuredURL = new URL(configuredBaseURL);
      const isLocalHost = ["localhost", "127.0.0.1", "::1"].includes(
        configuredURL.hostname
      );
      if (!isLocalHost) {
        return configuredURL.toString().replace(/\/+$/, "");
      }
    } catch {
      // Fall through to the Replit domain when the optional URL is invalid.
    }
  }

  if (process.env.REPLIT_DOMAINS) {
    const domain = process.env.REPLIT_DOMAINS.split(',')[0].trim();
    return `https://${domain}`;
  }
  return process.env.AUTH0_BASE_URL || 'http://localhost:5000';
}

export function setupAuth0Auth(app: Express) {
  app.set("trust proxy", 1);

  const issuerBaseURL = process.env.AUTH0_ISSUER_BASE_URL!;
  const formattedIssuerURL = issuerBaseURL.startsWith('http') 
    ? issuerBaseURL 
    : `https://${issuerBaseURL}`;

  const baseURL = getBaseURL();
  console.log(`[auth0] Using baseURL: ${baseURL}`);

  const config = {
    authRequired: false,
    auth0Logout: true,
    secret: process.env.AUTH0_SECRET!,
    clientSecret: process.env.AUTH0_SECRET!,
    baseURL,
    clientID: process.env.AUTH0_CLIENT_ID!,
    issuerBaseURL: formattedIssuerURL,
    legacySameSiteCookie: true,
    authorizationParams: {
      response_type: "code",
      scope: "openid profile email",
    },
    routes: {
      // The custom route below preserves a requested return path.
      login: false as const,
      callback: '/api/callback',
      logout: '/api/logout'
    }
  };

  app.use(auth(config));

  app.get('/api/auth/user', async (req: any, res) => {
    try {
      if (!req.oidc.isAuthenticated()) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const auth0User = req.oidc.user;
      
      let user = await storage.getUserByEmail(auth0User.email);
      
      if (!user) {
        user = await storage.createUser({
          email: auth0User.email,
          firstName: auth0User.given_name || null,
          lastName: auth0User.family_name || null,
          profileImageUrl: auth0User.picture || null,
          auth0Id: auth0User.sub,
          userType: 'buyer',
          stripeCustomerId: null,
          stripeSubscriptionId: null,
        });
      } else if (!user.auth0Id) {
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

  app.get('/api/login', (req, res) => {
    const requestedReturnTo = typeof req.query.returnTo === "string"
      ? req.query.returnTo
      : "/dashboard";
    const returnTo = requestedReturnTo.startsWith("/") &&
      !requestedReturnTo.startsWith("//")
      ? requestedReturnTo
      : "/dashboard";

    // Auth0's transaction cookie must be created on the same host that
    // receives the callback. This matters when a preview/custom domain
    // forwards into a deployment with a different canonical base URL.
    const canonicalOrigin = new URL(baseURL).origin;
    const requestOrigin = `${req.protocol}://${req.get("host")}`;
    if (requestOrigin !== canonicalOrigin) {
      return res.redirect(
        `${baseURL}/api/login?returnTo=${encodeURIComponent(returnTo)}`
      );
    }

    res.oidc.login({ returnTo });
  });
}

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
    
    req.user = user;
    req.userId = user.id;
    next();
  } catch (error) {
    console.error("Authentication error:", error);
    res.status(500).json({ message: "Authentication error" });
  }
}
