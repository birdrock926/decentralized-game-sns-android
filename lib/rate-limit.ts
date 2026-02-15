/**
 * Simple in-memory rate limiter
 *
 * For production, consider using:
 * - @upstash/ratelimit with Redis
 * - express-rate-limit
 * - rate-limiter-flexible
 */

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

const store: RateLimitStore = {};

export interface RateLimitConfig {
  windowMs: number; // Time window in milliseconds
  maxRequests: number; // Max requests per window
}

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
}

/**
 * Check rate limit for a given identifier
 */
export function checkRateLimit(
  identifier: string,
  config: RateLimitConfig
): RateLimitResult {
  const now = Date.now();
  const entry = store[identifier];

  // Clean up expired entries periodically
  cleanupExpiredEntries(now);

  // First request or expired window
  if (!entry || entry.resetTime < now) {
    store[identifier] = {
      count: 1,
      resetTime: now + config.windowMs,
    };

    return {
      success: true,
      limit: config.maxRequests,
      remaining: config.maxRequests - 1,
      reset: now + config.windowMs,
    };
  }

  // Within window
  if (entry.count < config.maxRequests) {
    entry.count++;

    return {
      success: true,
      limit: config.maxRequests,
      remaining: config.maxRequests - entry.count,
      reset: entry.resetTime,
    };
  }

  // Rate limit exceeded
  return {
    success: false,
    limit: config.maxRequests,
    remaining: 0,
    reset: entry.resetTime,
  };
}

/**
 * Clean up expired entries to prevent memory leak
 */
function cleanupExpiredEntries(now: number) {
  // Run cleanup with 1% probability to avoid performance impact
  if (Math.random() > 0.01) return;

  const keys = Object.keys(store);
  for (const key of keys) {
    if (store[key].resetTime < now) {
      delete store[key];
    }
  }
}

/**
 * Get identifier from request (IP address)
 */
export function getIdentifier(request: Request): string {
  // Try to get real IP from headers
  const headers = request.headers;
  const forwarded = headers.get('x-forwarded-for');
  const realIp = headers.get('x-real-ip');
  const cfConnectingIp = headers.get('cf-connecting-ip'); // Cloudflare

  if (cfConnectingIp) return cfConnectingIp;
  if (forwarded) return forwarded.split(',')[0].trim();
  if (realIp) return realIp;

  // Fallback (not reliable in production)
  return 'unknown';
}

/**
 * Preset rate limit configurations
 */
export const RateLimitPresets = {
  // Strict: 10 requests per minute
  strict: {
    windowMs: 60 * 1000,
    maxRequests: 10,
  },

  // Default: 30 requests per minute
  default: {
    windowMs: 60 * 1000,
    maxRequests: 30,
  },

  // Relaxed: 100 requests per minute
  relaxed: {
    windowMs: 60 * 1000,
    maxRequests: 100,
  },

  // Auth: 5 login attempts per 15 minutes
  auth: {
    windowMs: 15 * 60 * 1000,
    maxRequests: 5,
  },

  // Upload: 5 uploads per hour
  upload: {
    windowMs: 60 * 60 * 1000,
    maxRequests: 5,
  },

  // Write: 50 posts per hour (increased for better UX)
  write: {
    windowMs: 60 * 60 * 1000,
    maxRequests: 50,
  },

  // Report: 10 reports per hour (abuse prevention)
  report: {
    windowMs: 60 * 60 * 1000,
    maxRequests: 10,
  },
};
