import { Express, type ErrorRequestHandler } from "express";
import { auth } from "express-openid-connect";
import { storage } from "./storage";

function safeReturnPath(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/") ||
    value.startsWith("//") || /[\\\r\n]/.test(value)) return "/dashboard";
  return value;
}

async function findAuth0User(identity: { sub: string; email?: string; email_verified?: boolean }) {
  const bySubject = await storage.getUserByAuth0Id(identity.sub);
  if (bySubject) return bySubject;
  // Legacy accounts can retain their existing IDs and order foreign keys.
  // Never link by an unverified email supplied by an identity provider.
  return identity.email && identity.email_verified === true
    ? storage.getUserByEmail(identity.email)
    : undefined;
}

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

  // Use the complete tenant domain, preserving regional segments such as .us.
  // Do not reconstruct an Auth0 hostname from a bare subdomain.
  const issuerBaseURL = process.env.AUTH0_DOMAIN || process.env.AUTH0_ISSUER_BASE_URL!;
  const formattedIssuerURL = issuerBaseURL.startsWith('http') 
    ? issuerBaseURL 
    : `https://${issuerBaseURL}`;

  const baseURL = getBaseURL();
  console.log(`[auth0] Using baseURL: ${baseURL}`);

  const config = {
    authRequired: false,
    auth0Logout: true,
    // Session signing and Auth0 application credentials are separate concerns.
    secret: process.env.SESSION_SECRET || process.env.AUTH0_SECRET!,
    // Preserve the legacy key until the dedicated client secret is configured.
    clientSecret: process.env.AUTH0_CLIENT_SECRET || process.env.AUTH0_SECRET!,
    baseURL,
    clientID: process.env.AUTH0_CLIENT_ID!,
    issuerBaseURL: formattedIssuerURL,
    legacySameSiteCookie: true,
    authorizationParams: {
      response_type: "code",
      response_mode: "query",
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

  const callbackErrorHandler: ErrorRequestHandler = (err, req, res, next) => {
    if (req.path !== "/api/callback") return next(err);
    // Never print token sets, provider responses, or credentials.
    const message = typeof err?.message === "string" ? err.message : "";
    const category = err?.message === "id_token not present in TokenSet"
      ? "missing_id_token"
      : err?.error === "invalid_client" || /^invalid_client\b/.test(message) ? "invalid_client"
      : err?.error === "invalid_grant" || /^invalid_grant\b/.test(message) ? "invalid_grant"
      : /checks\.state argument is missing/.test(message) ? "missing_transaction_cookie"
      : /^state mismatch\b/.test(message) ? "state_mismatch"
      : /code_verifier/.test(message) ? "pkce_validation_failed"
      : /^invalid authorization code\b/i.test(message) ? "invalid_grant"
      : "callback_validation_failed";
    console.error(`[auth0] Callback failed (${category}); authentication was not completed.`);
    const returnTo = safeReturnPath(req.cookies?.built_login_return_to);
    res.clearCookie("built_login_return_to", { path: "/" });
    res.redirect(`/auth?error=sign_in_failed&returnTo=${encodeURIComponent(returnTo)}`);
  };
  app.use(callbackErrorHandler);

  app.get('/api/auth/user', async (req: any, res) => {
    try {
      if (!req.oidc.isAuthenticated()) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const auth0User = req.oidc.user;
      
      let user = await findAuth0User(auth0User);
      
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
      } else {
        user = await storage.updateUser(user.id, {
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
    const returnTo = safeReturnPath(req.query.returnTo);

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

    res.cookie("built_login_return_to", returnTo, {
      httpOnly: true,
      secure: canonicalOrigin.startsWith("https:"),
      sameSite: "lax",
      maxAge: 10 * 60 * 1000,
      path: "/",
    });
    res.oidc.login({
      returnTo,
      authorizationParams: { response_type: "code", response_mode: "query", scope: "openid profile email" },
    });
  });
}

export async function isAuthenticated(req: any, res: any, next: any) {
  if (!req.oidc.isAuthenticated()) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const auth0User = req.oidc.user;
    const user = await findAuth0User(auth0User);
    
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
