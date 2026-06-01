import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, getIdentifier, RateLimitConfig } from './rate-limit';

/**
 * Higher-order function to add rate limiting to API routes
 *
 * Usage:
 * ```typescript
 * export const POST = withRateLimit(
 *   async (request: NextRequest) => {
 *     // Your handler logic
 *     return NextResponse.json({ success: true });
 *   },
 *   { windowMs: 60000, maxRequests: 10 }
 * );
 * ```
 */
export function withRateLimit(
  handler: (request: NextRequest, context?: any) => Promise<NextResponse>,
  config: RateLimitConfig
) {
  return async (request: NextRequest, context?: any): Promise<NextResponse> => {
    // Get identifier (IP address)
    const identifier = getIdentifier(request);

    // Check rate limit
    const rateLimitResult = checkRateLimit(identifier, config);

    // Add rate limit headers
    const headers = new Headers();
    headers.set('X-RateLimit-Limit', rateLimitResult.limit.toString());
    headers.set('X-RateLimit-Remaining', rateLimitResult.remaining.toString());
    headers.set('X-RateLimit-Reset', new Date(rateLimitResult.reset).toISOString());

    // Rate limit exceeded
    if (!rateLimitResult.success) {
      const retryAfter = Math.ceil((rateLimitResult.reset - Date.now()) / 1000);
      headers.set('Retry-After', retryAfter.toString());

      return NextResponse.json(
        {
          error: 'Too many requests',
          message: `Rate limit exceeded. Try again in ${retryAfter} seconds.`,
          retryAfter,
        },
        {
          status: 429,
          headers,
        }
      );
    }

    // Execute handler
    const response = await handler(request, context);

    // Add rate limit headers to response
    Array.from(headers.entries()).forEach(([key, value]) => {
      response.headers.set(key, value);
    });

    return response;
  };
}
