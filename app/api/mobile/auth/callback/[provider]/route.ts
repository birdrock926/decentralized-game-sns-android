import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  MobileProviders,
  MOBILE_EXCHANGE_CODE_TTL_MS,
  hashToken,
  isAllowedMobileRedirect,
} from '@/lib/mobile-auth';
import { checkRateLimit, getIdentifier, RateLimitPresets } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

interface OAuthTokenResponse {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
  token_type?: string;
  scope?: string;
  id_token?: string;
}

interface ProviderIdentity {
  providerAccountId: string;
  email?: string | null;
  name?: string | null;
  image?: string | null;
  steamProfileUrl?: string | null;
  discordUsername?: string | null;
  lineDisplayName?: string | null;
}

async function exchangeOAuthCode(
  provider: string,
  code: string,
  codeVerifier: string | null,
  redirectUri: string
): Promise<OAuthTokenResponse> {
  let tokenUrl = '';
  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    redirect_uri: redirectUri,
  });

  if (provider === 'google') {
    tokenUrl = 'https://oauth2.googleapis.com/token';
    body.set('client_id', process.env.GOOGLE_CLIENT_ID || '');
    body.set('client_secret', process.env.GOOGLE_CLIENT_SECRET || '');
  } else if (provider === 'discord') {
    tokenUrl = 'https://discord.com/api/oauth2/token';
    body.set('client_id', process.env.DISCORD_CLIENT_ID || '');
    body.set('client_secret', process.env.DISCORD_CLIENT_SECRET || '');
  } else if (provider === 'line') {
    tokenUrl = 'https://api.line.me/oauth2/v2.1/token';
    body.set('client_id', process.env.LINE_CLIENT_ID || '');
    body.set('client_secret', process.env.LINE_CLIENT_SECRET || '');
  }

  if (codeVerifier) {
    body.set('code_verifier', codeVerifier);
  }

  const response = await fetch(tokenUrl, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Token exchange failed: ${text}`);
  }

  return response.json();
}

async function fetchGoogleIdentity(accessToken: string): Promise<ProviderIdentity> {
  const response = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
    headers: { authorization: `Bearer ${accessToken}` },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch Google userinfo');
  }

  const data = await response.json();
  return {
    providerAccountId: data.sub,
    email: data.email,
    name: data.name,
    image: data.picture,
  };
}

async function fetchDiscordIdentity(accessToken: string): Promise<ProviderIdentity> {
  const response = await fetch('https://discord.com/api/users/@me', {
    headers: { authorization: `Bearer ${accessToken}` },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch Discord user');
  }

  const data = await response.json();
  const avatarUrl = data.avatar
    ? `https://cdn.discordapp.com/avatars/${data.id}/${data.avatar}.png`
    : null;

  return {
    providerAccountId: data.id,
    email: data.email,
    name: data.global_name || data.username,
    image: avatarUrl,
    discordUsername: data.global_name || data.username || null,
  };
}

async function fetchLineIdentity(
  accessToken: string,
  idToken: string | undefined,
  clientId: string,
  expectedNonce: string | null
): Promise<ProviderIdentity> {
  if (idToken) {
    const verifyBody = new URLSearchParams({
      id_token: idToken,
      client_id: clientId,
    });

    const verifyResponse = await fetch('https://api.line.me/oauth2/v2.1/verify', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: verifyBody.toString(),
    });

    if (verifyResponse.ok) {
      const verified = await verifyResponse.json();
      if (expectedNonce && verified.nonce && verified.nonce !== expectedNonce) {
        throw new Error('LINE nonce mismatch');
      }

      return {
        providerAccountId: verified.sub,
        email: verified.email,
        name: verified.name,
        image: verified.picture,
        lineDisplayName: verified.name || null,
      };
    }
  }

  const profileResponse = await fetch('https://api.line.me/v2/profile', {
    headers: { authorization: `Bearer ${accessToken}` },
  });

  if (!profileResponse.ok) {
    throw new Error('Failed to fetch LINE profile');
  }

  const profile = await profileResponse.json();
  return {
    providerAccountId: profile.userId,
    name: profile.displayName,
    image: profile.pictureUrl,
    lineDisplayName: profile.displayName || null,
  };
}

async function verifySteamOpenId(request: NextRequest, state: string): Promise<ProviderIdentity> {
  const params = request.nextUrl.searchParams;
  const returnTo = params.get('openid.return_to');

  if (!returnTo) {
    throw new Error('Missing Steam return_to');
  }

  const returnUrl = new URL(returnTo);
  if (returnUrl.origin !== request.nextUrl.origin) {
    throw new Error('Invalid Steam return_to');
  }

  if (returnUrl.searchParams.get('state') !== state) {
    throw new Error('Steam state mismatch');
  }

  const claimedId = params.get('openid.claimed_id') || params.get('openid.identity');
  if (!claimedId) {
    throw new Error('Missing Steam claimed_id');
  }

  const match = claimedId.match(/https?:\/\/steamcommunity\.com\/openid\/id\/(\d+)/);
  if (!match) {
    throw new Error('Invalid Steam claimed_id');
  }

  const verificationParams = new URLSearchParams();
  // Avoid iterating URLSearchParamsIterator to keep TS target compatibility
  params.forEach((value, key) => {
    if (key.startsWith('openid.')) {
      verificationParams.set(key, value);
    }
  });
  verificationParams.set('openid.mode', 'check_authentication');

  const verifyResponse = await fetch('https://steamcommunity.com/openid/login', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: verificationParams.toString(),
  });

  const verifyText = await verifyResponse.text();
  if (!verifyText.includes('is_valid:true')) {
    throw new Error('Steam OpenID verification failed');
  }

  const steamId = match[1];
  let profileName: string | null = null;
  let profileImage: string | null = null;
  let profileUrl: string | null = null;

  const steamKey = process.env.STEAM_SECRET;
  if (steamKey) {
    const summaryUrl = `https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/?key=${steamKey}&steamids=${steamId}`;
    const summaryResponse = await fetch(summaryUrl);
    if (summaryResponse.ok) {
      const summary = await summaryResponse.json();
      const player = summary?.response?.players?.[0];
      if (player) {
        profileName = player.personaname || null;
        profileImage = player.avatarfull || null;
        profileUrl = player.profileurl || null;
      }
    }
  }

  return {
    providerAccountId: steamId,
    name: profileName,
    image: profileImage,
    steamProfileUrl: profileUrl,
  };
}

async function upsertUserAndAccount(
  provider: string,
  identity: ProviderIdentity,
  tokens: OAuthTokenResponse
) {
  const existingAccount = await prisma.account.findUnique({
    where: {
      provider_providerAccountId: {
        provider,
        providerAccountId: identity.providerAccountId,
      },
    },
    include: { user: true },
  });

  let user = existingAccount?.user || null;

  if (!user && identity.email) {
    user = await prisma.user.findUnique({ where: { email: identity.email } });
  }

  if (!user) {
    user = await prisma.user.create({
      data: {
        email: identity.email || null,
        name: identity.name || null,
        image: identity.image || null,
      },
    });
  }

  const updateData: Record<string, any> = {};

  if (!user.name && identity.name) updateData.name = identity.name;
  if (!user.image && identity.image) updateData.image = identity.image;
  if (!user.email && identity.email) updateData.email = identity.email;

  if (provider === 'discord') {
    updateData.discordId = identity.providerAccountId;
    if (identity.discordUsername) {
      updateData.discordUsername = identity.discordUsername;
    }
  }

  if (provider === 'line') {
    updateData.lineId = identity.providerAccountId;
    if (identity.lineDisplayName) {
      updateData.lineDisplayName = identity.lineDisplayName;
    }
  }

  if (provider === 'steam') {
    updateData.steamId = identity.providerAccountId;
    if (identity.steamProfileUrl) {
      updateData.steamProfileUrl = identity.steamProfileUrl;
    }
  }

  if (Object.keys(updateData).length > 0) {
    user = await prisma.user.update({
      where: { id: user.id },
      data: updateData,
    });
  }

  const accountType = provider === 'steam' ? 'openid' : 'oauth';

  await prisma.account.upsert({
    where: {
      provider_providerAccountId: {
        provider,
        providerAccountId: identity.providerAccountId,
      },
    },
    update: {
      userId: user.id,
      access_token: tokens.access_token || null,
      refresh_token: tokens.refresh_token || null,
      expires_at: tokens.expires_in
        ? Math.floor(Date.now() / 1000) + tokens.expires_in
        : null,
      token_type: tokens.token_type || null,
      scope: tokens.scope || null,
      id_token: tokens.id_token || null,
    },
    create: {
      userId: user.id,
      type: accountType,
      provider,
      providerAccountId: identity.providerAccountId,
      access_token: tokens.access_token || null,
      refresh_token: tokens.refresh_token || null,
      expires_at: tokens.expires_in
        ? Math.floor(Date.now() / 1000) + tokens.expires_in
        : null,
      token_type: tokens.token_type || null,
      scope: tokens.scope || null,
      id_token: tokens.id_token || null,
    },
  });

  return user;
}

export async function GET(
  request: NextRequest,
  { params }: { params: { provider: string } }
) {
  const rateLimit = checkRateLimit(
    `${getIdentifier(request)}:mobile-auth-callback`,
    RateLimitPresets.auth
  );
  if (!rateLimit.success) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  const provider = params.provider;
  if (!MobileProviders.includes(provider as any)) {
    return NextResponse.json({ error: 'Invalid provider' }, { status: 400 });
  }

  const state = request.nextUrl.searchParams.get('state');
  if (!state) {
    return NextResponse.json({ error: 'Missing state' }, { status: 400 });
  }

  const authState = await prisma.mobileAuthState.findUnique({ where: { state } });
  if (!authState || authState.provider !== provider) {
    return NextResponse.json({ error: 'Invalid state' }, { status: 400 });
  }

  if (authState.expiresAt.getTime() < Date.now()) {
    await prisma.mobileAuthState.delete({ where: { id: authState.id } });
    return NextResponse.json({ error: 'State expired' }, { status: 400 });
  }

  if (!isAllowedMobileRedirect(authState.redirectUri)) {
    return NextResponse.json({ error: 'Invalid redirect' }, { status: 400 });
  }

  const callbackUrl = new URL(`/api/mobile/auth/callback/${provider}`, request.nextUrl.origin);

  try {
    let identity: ProviderIdentity;
    let tokenResponse: OAuthTokenResponse = {};

    if (provider === 'steam') {
      identity = await verifySteamOpenId(request, state);
    } else {
      const code = request.nextUrl.searchParams.get('code');
      if (!code) {
        return NextResponse.json({ error: 'Missing code' }, { status: 400 });
      }

      tokenResponse = await exchangeOAuthCode(
        provider,
        code,
        authState.codeVerifier,
        callbackUrl.toString()
      );

      if (!tokenResponse.access_token) {
        throw new Error('Missing access token');
      }

      if (provider === 'google') {
        identity = await fetchGoogleIdentity(tokenResponse.access_token);
      } else if (provider === 'discord') {
        identity = await fetchDiscordIdentity(tokenResponse.access_token);
      } else {
        identity = await fetchLineIdentity(
          tokenResponse.access_token,
          tokenResponse.id_token,
          process.env.LINE_CLIENT_ID || '',
          authState.nonce
        );
      }
    }

    const user = await upsertUserAndAccount(provider, identity, tokenResponse);

    if (user.isBanned) {
      const redirectUrl = new URL(authState.redirectUri);
      redirectUrl.searchParams.set('error', 'banned');
      return NextResponse.redirect(redirectUrl.toString());
    }

    const exchangeCode = generateExchangeCode();
    const codeHash = hashToken(exchangeCode);

    await prisma.$transaction(async (tx) => {
      await tx.mobileAuthExchangeCode.create({
        data: {
          codeHash,
          userId: user.id,
          redirectUri: authState.redirectUri,
          expiresAt: new Date(Date.now() + MOBILE_EXCHANGE_CODE_TTL_MS),
        },
      });

      await tx.mobileAuthState.delete({ where: { id: authState.id } });
    });

    const redirectUrl = new URL(authState.redirectUri);
    redirectUrl.searchParams.set('code', exchangeCode);
    return NextResponse.redirect(redirectUrl.toString());
  } catch (error) {
    console.error('Mobile auth callback error:', error);
    if (isAllowedMobileRedirect(authState.redirectUri)) {
      const redirectUrl = new URL(authState.redirectUri);
      redirectUrl.searchParams.set('error', 'auth_failed');
      return NextResponse.redirect(redirectUrl.toString());
    }
    return NextResponse.json({ error: 'Authentication failed' }, { status: 400 });
  }
}

function generateExchangeCode(): string {
  return crypto.randomBytes(32).toString('base64url');
}
