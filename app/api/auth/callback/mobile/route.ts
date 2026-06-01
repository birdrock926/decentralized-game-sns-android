import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * Mobile app OAuth callback handler
 *
 * Flow:
 * 1. Native app opens system browser: /api/auth/signin/{provider}?callbackUrl=.../callback/mobile?callbackUrl=gamestats://auth/callback
 * 2. After OAuth, NextAuth redirects here with session cookie set
 * 3. This endpoint reads the session JWT from the cookie
 * 4. Redirects to gamestats://auth/callback?token=JWT
 * 5. Native app catches the deep link and stores the JWT
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const callbackUrl = searchParams.get('callbackUrl');
  const error = searchParams.get('error');

  if (!callbackUrl) {
    return NextResponse.json(
      { error: 'Missing callbackUrl parameter' },
      { status: 400 }
    );
  }

  // Security: only allow known mobile/native schemes
  const allowedSchemes = /^(gamestats|capacitor):\/\//;
  if (!allowedSchemes.test(callbackUrl)) {
    return NextResponse.json(
      { error: 'Invalid callback URL. Must use a mobile app scheme (gamestats:// or capacitor://).' },
      { status: 400 }
    );
  }

  try {
    const redirectUrl = new URL(callbackUrl);

    if (error) {
      redirectUrl.searchParams.set('error', error);
      return NextResponse.redirect(redirectUrl.toString());
    }

    // Get session token from cookies
    // With JWT strategy, the session token IS the JWT
    const sessionToken =
      request.cookies.get('next-auth.session-token')?.value ||
      request.cookies.get('__Secure-next-auth.session-token')?.value;

    if (sessionToken) {
      redirectUrl.searchParams.set('token', sessionToken);
    } else {
      redirectUrl.searchParams.set('error', 'no_session');
    }

    return NextResponse.redirect(redirectUrl.toString());
  } catch (err) {
    console.error('Mobile callback error:', err);
    return NextResponse.json(
      { error: 'Invalid callback URL format' },
      { status: 400 }
    );
  }
}
