import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // API routeの場合のみCORS設定を適用
  if (request.nextUrl.pathname.startsWith('/api/')) {
    // Preflight request (OPTIONS)の処理
    if (request.method === 'OPTIONS') {
      const origin = getAllowedOrigin(request);
      return new NextResponse(null, {
        status: 200,
        headers: {
          'Access-Control-Allow-Origin': origin,
          'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
          'Access-Control-Allow-Credentials': 'true',
          'Access-Control-Max-Age': '86400',
          // Vary to ensure caches differentiate by Origin
          Vary: 'Origin',
        },
      });
    }

    // 通常のリクエストにCORSヘッダーを追加
    const response = NextResponse.next();

    const origin = getAllowedOrigin(request);
    response.headers.set('Access-Control-Allow-Origin', origin);
    response.headers.set(
      'Access-Control-Allow-Methods',
      'GET, POST, PUT, PATCH, DELETE, OPTIONS'
    );
    response.headers.set(
      'Access-Control-Allow-Headers',
      'Content-Type, Authorization, X-Requested-With'
    );
    response.headers.set('Access-Control-Allow-Credentials', 'true');
    // Vary to ensure caches differentiate by Origin
    response.headers.set('Vary', 'Origin');

    return response;
  }

  return NextResponse.next();
}

function getAllowedOrigin(request: NextRequest): string {
  const origin = request.headers.get('origin');

  // 許可するオリジンのリスト
  const allowedOrigins = [
    process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    'http://localhost:3000',
    'http://localhost:19006', // Expo dev server
    'http://localhost:8081',  // React Native Metro
    'capacitor://localhost',  // Capacitor iOS
    'ionic://localhost',      // Ionic
    'http://localhost',       // Capacitor Android
  ];

  // 環境変数から追加のオリジンを取得
  const additionalOrigins = process.env.ALLOWED_ORIGINS?.split(',') || [];
  allowedOrigins.push(...additionalOrigins);

  // リクエストのオリジンが許可リストに含まれているかチェック
  if (origin && allowedOrigins.includes(origin)) {
    return origin;
  }

  // デフォルトは環境変数または localhost:3000
  return process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
}

export const config = {
  matcher: '/api/:path*',
};
