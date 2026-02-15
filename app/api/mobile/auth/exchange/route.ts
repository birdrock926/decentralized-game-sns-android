import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashToken, issueMobileTokens } from '@/lib/mobile-auth';
import { checkRateLimit, getIdentifier, RateLimitPresets } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const rateLimit = checkRateLimit(
    `${getIdentifier(request)}:mobile-auth-exchange`,
    RateLimitPresets.auth
  );
  if (!rateLimit.success) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  let payload: { code?: string };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  if (!payload.code) {
    return NextResponse.json({ error: 'Missing code' }, { status: 400 });
  }

  const codeHash = hashToken(payload.code);
  const now = new Date();

  const exchange = await prisma.mobileAuthExchangeCode.findFirst({
    where: {
      codeHash,
      usedAt: null,
      expiresAt: { gt: now },
    },
  });

  if (!exchange) {
    return NextResponse.json({ error: 'Invalid code' }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: exchange.userId },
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

  const updated = await prisma.mobileAuthExchangeCode.updateMany({
    where: { id: exchange.id, usedAt: null },
    data: { usedAt: now },
  });
  if (updated.count === 0) {
    return NextResponse.json({ error: 'Invalid code' }, { status: 401 });
  }

  const { accessToken, refreshToken } = await issueMobileTokens(user.id);

  return NextResponse.json({
    accessToken,
    refreshToken,
    user,
  });
}
