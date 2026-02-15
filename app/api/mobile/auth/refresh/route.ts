import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { rotateMobileRefreshToken } from '@/lib/mobile-auth';
import { checkRateLimit, getIdentifier, RateLimitPresets } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const rateLimit = checkRateLimit(
    `${getIdentifier(request)}:mobile-auth-refresh`,
    RateLimitPresets.auth
  );
  if (!rateLimit.success) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  let payload: { refreshToken?: string };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  if (!payload.refreshToken) {
    return NextResponse.json({ error: 'Missing refreshToken' }, { status: 400 });
  }

  const rotated = await rotateMobileRefreshToken(payload.refreshToken);
  if (!rotated) {
    return NextResponse.json({ error: 'Invalid refresh token' }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: rotated.userId },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      role: true,
      isBanned: true,
      isPremium: true,
      premiumUntil: true,
      reviewColor: true,
      hideAds: true,
      steamProfileUrl: true,
      showSteamProfile: true,
    },
  });

  if (!user || user.isBanned) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  return NextResponse.json({
    accessToken: rotated.accessToken,
    refreshToken: rotated.refreshToken,
    user,
  });
}
