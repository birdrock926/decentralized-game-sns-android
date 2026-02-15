import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest } from '@/lib/auth-bearer';

export const dynamic = 'force-dynamic';

/**
 * Get current user information
 *
 * Supports both cookie-based sessions (web) and Bearer token (native apps).
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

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
