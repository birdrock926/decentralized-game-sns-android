import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export const dynamic = 'force-dynamic';

/**
 * Get current user information
 *
 * This endpoint allows mobile apps to retrieve user information using their session token
 *
 * Usage (Mobile App):
 * ```typescript
 * const response = await fetch('/api/auth/me', {
 *   headers: {
 *     'Cookie': `next-auth.session-token=${token}`
 *   }
 * });
 * const user = await response.json();
 * ```
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Return user information
    return NextResponse.json({
      user: {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        image: session.user.image,
        role: session.user.role,
        isPremium: session.user.isPremium,
        premiumUntil: session.user.premiumUntil,
        reviewColor: session.user.reviewColor,
        hideAds: session.user.hideAds,
        isBanned: session.user.isBanned,
        steamProfileUrl: session.user.steamProfileUrl,
        showSteamProfile: session.user.showSteamProfile,
      },
    });
  } catch (error) {
    console.error('Get user error:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve user information' },
      { status: 500 }
    );
  }
}
