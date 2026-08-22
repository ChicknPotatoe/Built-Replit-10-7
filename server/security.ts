import rateLimit from "express-rate-limit";
import type { Request, Response } from "express";

const KNOWN_SCRAPER_UAS = [
  "python-requests",
  "scrapy",
  "libwww-perl",
  "mechanize",
  "jakarta commons",
  "go-http-client/1",
  "java/",
  "wget/",
  "httrack",
  "semrushbot",
  "ahrefsbot",
  "dotbot",
  "petalbot",
];

export function isSuspiciousAgent(ua: string | undefined): boolean {
  if (!ua) return false;
  const lower = ua.toLowerCase();
  return KNOWN_SCRAPER_UAS.some(s => lower.includes(s));
}

const rateLimitMessage = {
  error: "Too many requests — please slow down.",
  code: "RATE_LIMITED",
};

export const globalApiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitMessage,
});

export const publicReadLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitMessage,
});

export const searchLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitMessage,
});

export const botBlocker = (req: Request, res: Response, next: Function) => {
  if (isSuspiciousAgent(req.headers["user-agent"])) {
    return res.status(403).json({ error: "Automated access is not permitted." });
  }
  next();
};

const SENSITIVE_BUILDER_FIELDS = [
  "businessPhone",
  "businessAddress",
  "adminNotes",
  "disabledReason",
  "disabledAt",
  "disabledBy",
  "claimedBy",
  "userId",
  "verificationReviewedAt",
  "verificationReviewedBy",
];

export function scrubBuilderForPublic(builder: any): any {
  if (!builder) return builder;
  const scrubbed = { ...builder };
  for (const field of SENSITIVE_BUILDER_FIELDS) {
    delete scrubbed[field];
  }
  if (scrubbed.user) {
    scrubbed.user = {
      firstName: scrubbed.user.firstName,
      lastName: scrubbed.user.lastName
        ? scrubbed.user.lastName[0] + "."
        : undefined,
      profileImageUrl: scrubbed.user.profileImageUrl,
    };
  }
  return scrubbed;
}

export function scrubBuildersForPublic(builders: any[]): any[] {
  return builders.map(scrubBuilderForPublic);
}
