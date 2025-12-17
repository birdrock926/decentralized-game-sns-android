import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * Mobile app OAuth callback handler
 *
 * This endpoint handles OAuth redirects for mobile apps (React Native, Capacitor)
 * It redirects to the app's custom URL scheme with the session token
 *
 * Usage:
 * 1. Mobile app opens WebView with: /api/auth/signin?callbackUrl=myapp://auth/callback
 * 2. After successful OAuth, NextAuth redirects here with session
 * 3. This endpoint extracts session and redirects to: myapp://auth/callback?token=xxx
 * 4. Mobile app catches the redirect and stores the token
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const callbackUrl = searchParams.get('callbackUrl');
  const error = searchParams.get('error');

  // Validate callback URL - must be a custom scheme (not http/https)
  if (!callbackUrl) {
    return NextResponse.json(
      { error: 'Missing callbackUrl parameter' },
      { status: 400 }
    );
  }

  // Check if it's a mobile app scheme
  const isMobileScheme = /^(myapp|gamestats|exp|capacitor|ionic):\/\//.test(callbackUrl);

  if (!isMobileScheme) {
    return NextResponse.json(
      { error: 'Invalid callback URL. Must use a mobile app scheme.' },
      { status: 400 }
    );
  }

  try {
    const redirectUrl = new URL(callbackUrl);

    // If there was an error during OAuth
    if (error) {
      redirectUrl.searchParams.set('error', error);
      return NextResponse.redirect(redirectUrl.toString());
    }

    // Get session token from cookies
    // Note: With JWT strategy, the token is in the session cookie
    const sessionToken = request.cookies.get('next-auth.session-token')?.value ||
                        request.cookies.get('__Secure-next-auth.session-token')?.value;

    if (sessionToken) {
      // Pass the session token to the mobile app
      redirectUrl.searchParams.set('token', sessionToken);
    } else {
      redirectUrl.searchParams.set('error', 'no_session');
    }

    // Redirect to mobile app
    return NextResponse.redirect(redirectUrl.toString());
  } catch (err) {
    console.error('Mobile callback error:', err);
    return NextResponse.json(
      { error: 'Invalid callback URL format' },
      { status: 400 }
    );
  }
}
