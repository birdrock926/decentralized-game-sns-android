/**
 * Bearer token authentication helper for native mobile apps.
 *
 * Native apps can't use cookie-based sessions, so they send the NextAuth JWT
 * via the Authorization header.  This module decodes the token using NextAuth's
 * own `decode` and returns a session-compatible user object.
 */

import { getServerSession } from 'next-auth';
import { decode } from 'next-auth/jwt';
import { authOptions } from './auth';
import { getUserFromMobileAccessToken } from './mobile-auth';

interface SessionUser {
  id: string;
  email: string;
  name: string;
  image: string;
  role: string;
  isBanned: boolean;
  isPremium: boolean;
  premiumUntil: Date | null;
  reviewColor: string | null;
  hideAds: boolean;
  steamProfileUrl?: string | null;
  showSteamProfile?: boolean;
}

interface SessionCompat {
  user: SessionUser;
  expires: string;
}

/**
 * Get session from either cookies (standard NextAuth) or Authorization header
 * (Bearer token for native apps).  Falls back gracefully.
 */
export async function getSessionFromRequest(
  request: Request
): Promise<SessionCompat | null> {
  // 1. Try standard cookie-based session first
  const cookieSession = await getServerSession(authOptions);
  if (cookieSession?.user) {
    return cookieSession as SessionCompat;
  }

  // 2. Try Authorization: Bearer header
  const authHeader = request.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return null;
  }

  const rawToken = authHeader.slice(7);
  if (!rawToken) return null;

  let nextAuthError: unknown = null;
  const secret = process.env.NEXTAUTH_SECRET;
  if (secret) {
    try {
      const decoded = await decode({ token: rawToken, secret });
      if (decoded) {
        // Check expiry
        if (typeof decoded.exp === 'number' && decoded.exp * 1000 < Date.now()) {
          return null;
        }

        const user: SessionUser = {
          id: decoded.id as string,
          email: (decoded.email as string) || '',
          name: (decoded.name as string) || '',
          image: (decoded.picture as string) || '',
          role: (decoded.role as string) || 'USER',
          isBanned: (decoded.isBanned as boolean) || false,
          isPremium: (decoded.isPremium as boolean) || false,
          premiumUntil: decoded.premiumUntil ? new Date(decoded.premiumUntil as string) : null,
          reviewColor: (decoded.reviewColor as string) || null,
          hideAds: (decoded.hideAds as boolean) || false,
          steamProfileUrl: decoded.steamProfileUrl as string | null | undefined,
          showSteamProfile: decoded.showSteamProfile as boolean | undefined,
        };

        const expMs = typeof decoded.exp === 'number'
          ? decoded.exp * 1000
          : decoded.exp
            ? Number(decoded.exp) * 1000
            : Date.now();

        return {
          user,
          expires: new Date(expMs + 30 * 24 * 60 * 60 * 1000).toISOString(),
        };
      }
    } catch (err) {
      nextAuthError = err;
    }
  }

  const mobileUser = await getUserFromMobileAccessToken(rawToken);
  if (mobileUser) {
    return {
      user: mobileUser,
      expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    };
  }

  if (!secret) {
    console.error('[auth-bearer] NEXTAUTH_SECRET is not configured');
  } else if (nextAuthError) {
    console.error('[auth-bearer] Failed to decode JWT:', nextAuthError);
  }

  return null;
}
