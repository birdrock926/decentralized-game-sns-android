import crypto from 'crypto';
import { prisma } from '@/lib/prisma';

export const MOBILE_ACCESS_TOKEN_TTL_MS = 15 * 60 * 1000; // 15 minutes
export const MOBILE_REFRESH_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
export const MOBILE_EXCHANGE_CODE_TTL_MS = 5 * 60 * 1000; // 5 minutes
export const MOBILE_STATE_TTL_MS = 10 * 60 * 1000; // 10 minutes

export const MobileProviders = ['google', 'discord', 'line', 'steam'] as const;
export type MobileProvider = (typeof MobileProviders)[number];

export interface MobileSessionUser {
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

interface MobileAccessTokenPayload {
  sub: string;
  iat: number;
  exp: number;
  typ: 'mobile';
}

export function isAllowedMobileRedirect(url: string): boolean {
  return url === 'gamestats://auth/callback';
}

export function generateState(): string {
  return crypto.randomBytes(16).toString('base64url');
}

export function generateCodeVerifier(): string {
  return crypto.randomBytes(32).toString('base64url');
}

export function generateCodeChallenge(verifier: string): string {
  return crypto.createHash('sha256').update(verifier).digest('base64url');
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function base64UrlEncodeJson(value: object): string {
  return Buffer.from(JSON.stringify(value)).toString('base64url');
}

function base64UrlDecodeJson<T = any>(value: string): T | null {
  try {
    return JSON.parse(Buffer.from(value, 'base64url').toString('utf8')) as T;
  } catch {
    return null;
  }
}

function getMobileJwtSecret(): string {
  const secret = process.env.MOBILE_JWT_SECRET;
  if (!secret) {
    throw new Error('MOBILE_JWT_SECRET is not configured');
  }
  return secret;
}

export function signMobileAccessToken(userId: string): string {
  const header = { alg: 'HS256', typ: 'JWT' };
  const now = Math.floor(Date.now() / 1000);
  const payload: MobileAccessTokenPayload = {
    sub: userId,
    iat: now,
    exp: now + Math.floor(MOBILE_ACCESS_TOKEN_TTL_MS / 1000),
    typ: 'mobile',
  };

  const encodedHeader = base64UrlEncodeJson(header);
  const encodedPayload = base64UrlEncodeJson(payload);
  const signingInput = `${encodedHeader}.${encodedPayload}`;
  const signature = crypto
    .createHmac('sha256', getMobileJwtSecret())
    .update(signingInput)
    .digest('base64url');

  return `${signingInput}.${signature}`;
}

export function verifyMobileAccessToken(token: string): MobileAccessTokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [encodedHeader, encodedPayload, signature] = parts;
  const header = base64UrlDecodeJson<{ alg?: string; typ?: string }>(encodedHeader);
  if (!header || header.alg !== 'HS256') return null;

  const signingInput = `${encodedHeader}.${encodedPayload}`;
  const expectedSignature = crypto
    .createHmac('sha256', getMobileJwtSecret())
    .update(signingInput)
    .digest('base64url');

  const signatureBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expectedSignature);
  if (signatureBuffer.length !== expectedBuffer.length) return null;
  if (!crypto.timingSafeEqual(signatureBuffer, expectedBuffer)) return null;

  const payload = base64UrlDecodeJson<MobileAccessTokenPayload>(encodedPayload);
  if (!payload || payload.typ !== 'mobile' || !payload.sub) return null;

  const now = Math.floor(Date.now() / 1000);
  if (typeof payload.exp === 'number' && payload.exp < now) return null;

  return payload;
}

export async function getUserFromMobileAccessToken(
  token: string
): Promise<MobileSessionUser | null> {
  let payload: MobileAccessTokenPayload | null = null;
  try {
    payload = verifyMobileAccessToken(token);
  } catch (err) {
    console.error('[mobile-auth] Failed to verify access token:', err);
    return null;
  }

  if (!payload?.sub) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: {
      id: true,
      email: true,
      name: true,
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

  if (!user || user.isBanned) return null;

  return {
    id: user.id,
    email: user.email || '',
    name: user.name || '',
    image: user.image || '',
    role: user.role,
    isBanned: user.isBanned,
    isPremium: user.isPremium,
    premiumUntil: user.premiumUntil,
    reviewColor: user.reviewColor,
    hideAds: user.hideAds,
    steamProfileUrl: user.steamProfileUrl,
    showSteamProfile: user.showSteamProfile ?? undefined,
  };
}

export async function issueMobileTokens(userId: string) {
  const accessToken = signMobileAccessToken(userId);
  const refreshToken = crypto.randomBytes(32).toString('base64url');
  const tokenHash = hashToken(refreshToken);
  const expiresAt = new Date(Date.now() + MOBILE_REFRESH_TOKEN_TTL_MS);

  await prisma.mobileRefreshToken.create({
    data: {
      tokenHash,
      userId,
      expiresAt,
    },
  });

  return { accessToken, refreshToken };
}

export async function rotateMobileRefreshToken(refreshToken: string) {
  const tokenHash = hashToken(refreshToken);
  const now = new Date();

  return prisma.$transaction(async (tx) => {
    const existing = await tx.mobileRefreshToken.findFirst({
      where: {
        tokenHash,
        revokedAt: null,
        expiresAt: { gt: now },
      },
    });

    if (!existing) return null;

    await tx.mobileRefreshToken.update({
      where: { id: existing.id },
      data: { revokedAt: now },
    });

    const newRefreshToken = crypto.randomBytes(32).toString('base64url');
    const newHash = hashToken(newRefreshToken);
    const newExpiresAt = new Date(Date.now() + MOBILE_REFRESH_TOKEN_TTL_MS);

    await tx.mobileRefreshToken.create({
      data: {
        tokenHash: newHash,
        userId: existing.userId,
        expiresAt: newExpiresAt,
        rotatedFromId: existing.id,
      },
    });

    const accessToken = signMobileAccessToken(existing.userId);

    return { accessToken, refreshToken: newRefreshToken, userId: existing.userId };
  });
}

export async function revokeMobileRefreshToken(refreshToken: string) {
  const tokenHash = hashToken(refreshToken);
  const now = new Date();

  const existing = await prisma.mobileRefreshToken.findFirst({
    where: {
      tokenHash,
      revokedAt: null,
    },
  });

  if (!existing) return false;

  await prisma.mobileRefreshToken.update({
    where: { id: existing.id },
    data: { revokedAt: now },
  });

  return true;
}
