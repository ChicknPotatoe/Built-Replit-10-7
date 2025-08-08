import { Request, Response, NextFunction } from 'express';
import { AuditService } from '../services/audit-service';

interface PerformanceRequest extends Request {
  startTime?: number;
  performanceMetadata?: {
    userId?: number;
    endpoint: string;
    method: string;
  };
}

// Performance monitoring middleware
export function performanceMonitoring(
  req: PerformanceRequest,
  res: Response,
  next: NextFunction
) {
  req.startTime = Date.now();
  req.performanceMetadata = {
    endpoint: req.path,
    method: req.method,
    userId: (req as any).user?.id,
  };

  // Override res.end to capture response time
  const originalEnd = res.end.bind(res);
  let hasEnded = false;
  res.end = function(chunk?: any, encoding?: any, cb?: any): Response {
    if (hasEnded) {
      return originalEnd(chunk, encoding, cb);
    }
    hasEnded = true;

    if (req.startTime && req.performanceMetadata) {
      const responseTime = Date.now() - req.startTime;
      
      // Log performance metric (async, don't wait)
      AuditService.logPerformanceMetric({
        endpoint: req.performanceMetadata.endpoint,
        method: req.performanceMetadata.method,
        responseTime,
        statusCode: res.statusCode,
        userId: req.performanceMetadata.userId,
        userAgent: req.headers['user-agent'],
        ipAddress: req.ip || req.connection.remoteAddress,
      }).catch(err => {
        console.error('Failed to log performance metric:', err);
      });

      // Log slow requests
      if (responseTime > 2000) { // 2 seconds
        console.warn(`Slow request: ${req.method} ${req.path} took ${responseTime}ms`);
      }
    }

    // Call original end method
    return originalEnd(chunk, encoding, cb);
  };

  // Add performance headers before response is sent
  const originalSend = res.send.bind(res);
  res.send = function(data?: any): Response {
    if (!hasEnded && req.startTime && req.performanceMetadata) {
      const responseTime = Date.now() - req.startTime;
      try {
        res.set('X-Response-Time', `${responseTime}ms`);
      } catch (error) {
        // Headers already sent, ignore
      }
    }
    return originalSend(data);
  };

  next();
}

// Rate limiting middleware
export function rateLimiting(maxRequests: number, windowMs: number) {
  const requests = new Map<string, { count: number; resetTime: number }>();

  return (req: Request, res: Response, next: NextFunction) => {
    const key = req.ip || req.connection.remoteAddress || 'unknown';
    const now = Date.now();
    const windowStart = now - windowMs;

    // Clean up old entries
    Array.from(requests.entries()).forEach(([ip, data]) => {
      if (data.resetTime <= now) {
        requests.delete(ip);
      }
    });

    // Get or create request data for this IP
    let requestData = requests.get(key);
    if (!requestData || requestData.resetTime <= now) {
      requestData = { count: 0, resetTime: now + windowMs };
      requests.set(key, requestData);
    }

    // Check if limit exceeded
    if (requestData.count >= maxRequests) {
      // Log potential abuse
      AuditService.trackSuspiciousActivity(
        (req as any).user?.id || null,
        'rate_limit_exceeded',
        `Rate limit exceeded: ${requestData.count} requests in window`,
        key,
        { endpoint: req.path, method: req.method }
      ).catch(err => console.error('Failed to log suspicious activity:', err));

      return res.status(429).json({
        error: 'Too many requests',
        resetTime: new Date(requestData.resetTime).toISOString(),
      });
    }

    // Increment counter
    requestData.count++;

    // Add rate limit headers
    res.set({
      'X-RateLimit-Limit': maxRequests.toString(),
      'X-RateLimit-Remaining': (maxRequests - requestData.count).toString(),
      'X-RateLimit-Reset': new Date(requestData.resetTime).toISOString(),
    });

    next();
  };
}

// Security headers middleware
export function securityHeaders(req: Request, res: Response, next: NextFunction) {
  // Remove server information
  res.removeHeader('X-Powered-By');
  res.removeHeader('Server');

  // Set security headers
  res.set({
    // Prevent XSS attacks
    'X-XSS-Protection': '1; mode=block',
    
    // Prevent MIME sniffing
    'X-Content-Type-Options': 'nosniff',
    
    // Prevent clickjacking
    'X-Frame-Options': 'DENY',
    
    // Force HTTPS
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
    
    // Content Security Policy - temporarily disabled for debugging
    // 'Content-Security-Policy': [
    //   "default-src 'self'",
    //   "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://js.stripe.com https://maps.googleapis.com",
    //   "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    //   "font-src 'self' https://fonts.gstatic.com",
    //   "img-src 'self' data: https: blob:",
    //   "connect-src 'self' https://api.stripe.com https://maps.googleapis.com",
    //   "frame-src https://js.stripe.com",
    // ].join('; '),
    
    // Referrer Policy
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    
    // Permissions Policy
    'Permissions-Policy': [
      'camera=()',
      'microphone=()',
      'geolocation=(self)',
      'payment=(self)',
    ].join(', '),
  });

  next();
}

// Audit logging middleware for sensitive operations
export function auditLogging(action: string, resource: string) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const originalJson = res.json;
    const originalSend = res.send;
    let responseData: any = null;

    // Capture response data
    res.json = function(data: any) {
      responseData = data;
      return originalJson.call(this, data);
    };

    res.send = function(data: any) {
      responseData = data;
      return originalSend.call(this, data);
    };

    // Store original request data
    const requestData = {
      method: req.method,
      path: req.path,
      body: req.body,
      query: req.query,
      params: req.params,
    };

    // Continue with the request
    res.on('finish', async () => {
      try {
        const user = (req as any).user;
        const success = res.statusCode >= 200 && res.statusCode < 400;
        
        // Determine resource ID from params, body, or response
        let resourceId = req.params.id || req.body?.id || responseData?.id;
        
        await AuditService.logAuditEvent({
          userId: user?.id || null,
          userEmail: user?.email || null,
          action,
          resource,
          resourceId: resourceId?.toString(),
          oldValues: req.method === 'PUT' || req.method === 'PATCH' ? requestData.body : null,
          newValues: success ? responseData : null,
          metadata: {
            method: req.method,
            path: req.path,
            statusCode: res.statusCode,
            userAgent: req.headers['user-agent'],
          },
          severity: success ? 'info' : 'error',
          ipAddress: req.ip || req.connection.remoteAddress,
          sessionId: (req as any).sessionID,
          success,
          errorMessage: success ? null : responseData?.error || responseData?.message,
        });
      } catch (error) {
        console.error('Failed to log audit event:', error);
      }
    });

    next();
  };
}

// CORS middleware with security considerations
export function corsMiddleware(req: Request, res: Response, next: NextFunction) {
  const allowedOrigins = [
    'http://localhost:3000',
    'http://localhost:5000',
    process.env.FRONTEND_URL,
    process.env.PRODUCTION_URL,
  ].filter(Boolean);

  const origin = req.headers.origin;
  
  if (origin && allowedOrigins.includes(origin)) {
    res.set('Access-Control-Allow-Origin', origin);
  }

  res.set({
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS, PATCH',
    'Access-Control-Allow-Headers': [
      'Content-Type',
      'Authorization',
      'X-Requested-With',
      'X-CSRF-Token',
    ].join(', '),
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Max-Age': '86400', // 24 hours
  });

  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    return res.status(204).send();
  }

  next();
}

// Request sanitization middleware
export function sanitizeInput(req: Request, res: Response, next: NextFunction) {
  // Basic input sanitization
  const sanitizeObject = (obj: any): any => {
    if (typeof obj !== 'object' || obj === null) {
      return obj;
    }

    if (Array.isArray(obj)) {
      return obj.map(sanitizeObject);
    }

    const sanitized: any = {};
    for (const [key, value] of Object.entries(obj)) {
      // Remove potential script tags and dangerous characters
      if (typeof value === 'string') {
        sanitized[key] = value
          .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
          .replace(/javascript:/gi, '')
          .replace(/on\w+\s*=/gi, '');
      } else {
        sanitized[key] = sanitizeObject(value);
      }
    }
    return sanitized;
  };

  // Sanitize request body, query, and params
  if (req.body) {
    req.body = sanitizeObject(req.body);
  }
  if (req.query) {
    req.query = sanitizeObject(req.query);
  }
  if (req.params) {
    req.params = sanitizeObject(req.params);
  }

  next();
}