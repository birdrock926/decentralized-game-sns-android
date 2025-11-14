/** @type {import('next').NextConfig} */
// Cloudflare Pages / Android用の静的エクスポート設定
const nextConfig = {
  output: 'export',
  distDir: 'out',
  images: {
    unoptimized: true, // 静的エクスポート時は画像最適化を無効化
  },
  // トレイリングスラッシュを追加（Cloudflare Pagesで推奨）
  trailingSlash: true,
}

module.exports = nextConfig
