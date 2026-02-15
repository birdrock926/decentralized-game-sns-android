/** @type {import('next').NextConfig} */

// ビルドターゲット判定
// - 'static-web': Web用静的エクスポート（Cloudflare Pages用）
// - 'static-native': Native用静的エクスポート（Android/iOS APK用）
// - 'api': APIサーバー用（自宅サーバー用）
const buildTarget = process.env.NEXT_PUBLIC_BUILD_TARGET || 'api';
const isStaticWeb = buildTarget === 'static-web';
const isStaticNative = buildTarget === 'static-native';
const isStatic = isStaticWeb || isStaticNative;

const nextConfig = {
  // 静的エクスポートモード
  ...(isStatic && {
    output: 'export',
    distDir: isStaticWeb ? 'out-web' : 'out-native',
    trailingSlash: true,
  }),

  images: {
    // 静的エクスポート時は画像最適化を無効化
    ...(isStatic && { unoptimized: true }),
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.cloudflare.steamstatic.com',
      },
      {
        protocol: 'https',
        hostname: 'steamcdn-a.akamaihd.net',
      },
      {
        protocol: 'https',
        hostname: 'shared.akamai.steamstatic.com',
      },
      {
        protocol: 'https',
        hostname: 'cdn.akamai.steamstatic.com',
      },
      {
        protocol: 'https',
        hostname: 'img.itch.zone',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
      {
        protocol: 'https',
        hostname: 'pbs.twimg.com',
      },
    ],
  },
  experimental: {
    serverActions: {
      allowedOrigins: ['localhost:3001'],
    },
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self' capacitor://localhost https://localhost",
              "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://accounts.google.com capacitor://localhost https://localhost",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: https: blob: capacitor://localhost",
              "font-src 'self' data:",
              "connect-src 'self' https://api.steampowered.com https://store.steampowered.com https://itch.io https://*.workers.dev https://accounts.google.com capacitor://localhost https://localhost",
              "frame-src 'self' https://accounts.google.com https://docs.google.com",
              "media-src 'self' https:",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self'",
              "frame-ancestors 'self'",
            ].join('; '),
          },
        ],
      },
    ];
  },
}

module.exports = nextConfig
