import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  MobileProviders,
  generateCodeChallenge,
  generateCodeVerifier,
  generateState,
  isAllowedMobileRedirect,
  MOBILE_STATE_TTL_MS,
} from '@/lib/mobile-auth';
import { checkRateLimit, getIdentifier, RateLimitPresets } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

function getProviderClientId(provider: string): string | null {
  if (provider === 'google') return process.env.GOOGLE_CLIENT_ID || null;
  if (provider === 'discord') return process.env.DISCORD_CLIENT_ID || null;
  if (provider === 'line') return process.env.LINE_CLIENT_ID || null;
  return null;
}

export async function GET(request: NextRequest) {
  const rateLimit = checkRateLimit(
    `${getIdentifier(request)}:mobile-auth-start`,
    RateLimitPresets.auth
  );
  if (!rateLimit.success) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  const provider = request.nextUrl.searchParams.get('provider');
  const redirect = request.nextUrl.searchParams.get('redirect');

  if (!provider || !MobileProviders.includes(provider as any)) {
    return NextResponse.json({ error: 'Invalid provider' }, { status: 400 });
  }

  if (!redirect || !isAllowedMobileRedirect(redirect)) {
    return NextResponse.json({ error: 'Invalid redirect' }, { status: 400 });
  }

  if (provider !== 'steam') {
    const clientId = getProviderClientId(provider);
    if (!clientId) {
      return NextResponse.json({ error: 'Provider not configured' }, { status: 500 });
    }
  }

  const state = generateState();
  const codeVerifier = provider === 'steam' ? null : generateCodeVerifier();
  const codeChallenge = codeVerifier ? generateCodeChallenge(codeVerifier) : null;
  const nonce = provider === 'line' ? generateState() : null;

  await prisma.mobileAuthState.create({
    data: {
      provider,
      state,
      codeVerifier,
      codeChallenge,
      codeChallengeMethod: codeChallenge ? 'S256' : null,
      nonce,
      redirectUri: redirect,
      expiresAt: new Date(Date.now() + MOBILE_STATE_TTL_MS),
    },
  });

  const callbackUrl = new URL(`/api/mobile/auth/callback/${provider}`, request.nextUrl.origin);

  let authorizeUrl: string;
  if (provider === 'google') {
    const params = new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID || '',
      redirect_uri: callbackUrl.toString(),
      response_type: 'code',
      scope: 'openid email profile',
      state,
      code_challenge: codeChallenge || '',
      code_challenge_method: 'S256',
    });
    authorizeUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  } else if (provider === 'discord') {
    const params = new URLSearchParams({
      client_id: process.env.DISCORD_CLIENT_ID || '',
      redirect_uri: callbackUrl.toString(),
      response_type: 'code',
      scope: 'identify email',
      state,
      code_challenge: codeChallenge || '',
      code_challenge_method: 'S256',
    });
    authorizeUrl = `https://discord.com/api/oauth2/authorize?${params.toString()}`;
  } else if (provider === 'line') {
    const params = new URLSearchParams({
      client_id: process.env.LINE_CLIENT_ID || '',
      redirect_uri: callbackUrl.toString(),
      response_type: 'code',
      scope: 'profile openid email',
      state,
      nonce: nonce || '',
      code_challenge: codeChallenge || '',
      code_challenge_method: 'S256',
    });
    authorizeUrl = `https://access.line.me/oauth2/v2.1/authorize?${params.toString()}`;
  } else {
    const returnTo = new URL(callbackUrl.toString());
    returnTo.searchParams.set('state', state);

    const params = new URLSearchParams({
      'openid.ns': 'http://specs.openid.net/auth/2.0',
      'openid.mode': 'checkid_setup',
      'openid.return_to': returnTo.toString(),
      'openid.realm': request.nextUrl.origin,
      'openid.identity': 'http://specs.openid.net/auth/2.0/identifier_select',
      'openid.claimed_id': 'http://specs.openid.net/auth/2.0/identifier_select',
    });

    authorizeUrl = `https://steamcommunity.com/openid/login?${params.toString()}`;
  }

  return NextResponse.redirect(authorizeUrl);
}
