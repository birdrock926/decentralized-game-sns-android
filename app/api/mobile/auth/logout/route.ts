import { NextRequest, NextResponse } from 'next/server';
import { revokeMobileRefreshToken } from '@/lib/mobile-auth';
import { checkRateLimit, getIdentifier, RateLimitPresets } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const rateLimit = checkRateLimit(
    `${getIdentifier(request)}:mobile-auth-logout`,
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

  await revokeMobileRefreshToken(payload.refreshToken);

  return NextResponse.json({ success: true });
}
