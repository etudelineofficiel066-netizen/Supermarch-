import { Request, Response, NextFunction } from "express";

interface RateLimitOptions {
  windowMs: number; // Time window in milliseconds
  maxRequests: number; // Maximum number of requests per window
  message?: string;
  skipSuccessfulRequests?: boolean;
}

interface RequestData {
  count: number;
  resetTime: number;
}

// In-memory store for rate limiting (in production, use Redis)
const store = new Map<string, RequestData>();

export function rateLimit(options: RateLimitOptions) {
  const {
    windowMs,
    maxRequests,
    message = "Too many requests, please try again later.",
    skipSuccessfulRequests = false
  } = options;

  return (req: Request, res: Response, next: NextFunction) => {
    const key = `${req.ip}-${req.path}`;
    const now = Date.now();
    
    // Clean up expired entries
    store.forEach((data, k) => {
      if (now > data.resetTime) {
        store.delete(k);
      }
    });

    let requestData = store.get(key);
    
    if (!requestData || now > requestData.resetTime) {
      requestData = {
        count: 0,
        resetTime: now + windowMs
      };
      store.set(key, requestData);
    }

    requestData.count++;

    if (requestData.count > maxRequests) {
      return res.status(429).json({
        message,
        retryAfter: Math.ceil((requestData.resetTime - now) / 1000)
      });
    }

    // Set rate limit headers
    res.set({
      'X-RateLimit-Limit': maxRequests.toString(),
      'X-RateLimit-Remaining': (maxRequests - requestData.count).toString(),
      'X-RateLimit-Reset': new Date(requestData.resetTime).toISOString()
    });

    // Conditionally increment counter only on error responses
    if (skipSuccessfulRequests) {
      const originalSend = res.send;
      res.send = function(this: Response, body: any) {
        if (res.statusCode >= 400) {
          // Error response, count is already incremented
        } else {
          // Success response, decrement counter
          if (requestData) {
            requestData.count = Math.max(0, requestData.count - 1);
          }
        }
        return originalSend.call(this, body);
      };
    }

    next();
  };
}

// Predefined rate limiters for common use cases
export const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 5, // 5 login attempts per 15 minutes
  message: "Trop de tentatives de connexion. Réessayez dans 15 minutes.",
  skipSuccessfulRequests: true
});

export const apiRateLimit = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  maxRequests: 100, // 100 requests per minute
  message: "Trop de requêtes API. Réessayez dans une minute."
});

export const strictRateLimit = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  maxRequests: 10, // 10 requests per minute
  message: "Limite de requêtes atteinte. Veuillez patienter."
});