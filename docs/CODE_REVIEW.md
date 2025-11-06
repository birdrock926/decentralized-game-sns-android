# コードレビュー - GameStats Social App

## 📅 レビュー日
2025-11-06

## ✅ 実装済み機能

### 1. プレミアムユーザー機能
- ✅ データベーススキーマ拡張完了（User, PremiumSubscription, Wishlist, Article）
- ✅ セッション統合完了（isPremium, reviewColor, hideAds）
- ✅ プレミアム設定ページ（色選択、広告非表示トグル）
- ✅ レビュー優先表示機能（priorityBoost: +10）
- ✅ ウィッシュリスト機能（価格追跡、変動表示）
- ✅ カスタムレビューカラー表示（投稿カードに4pxボーダー）

### 2. 記事システム
- ✅ 記事CRUD API（/api/articles, /api/articles/[slug]）
- ✅ 画像アップロード（自動リサイズ、サムネイル生成）
- ✅ 記事作成UI（/articles/new）
- ✅ 記事一覧・詳細ページ
- ✅ タグ機能、SEO設定
- ✅ 広告挿入位置制御（adPositions）

### 3. Steamレビュー表示
- ✅ Steam Web API統合（個別レビュー取得）
- ✅ タブ切り替えUI（コミュニティ投稿 ⇄ Steamストアレビュー）
- ✅ 自動切り替え（投稿がない場合）
- ✅ ポジティブ/ネガティブ分類表示

## 🔍 コードレビュー結果

### 🟢 良好な実装

1. **型安全性**
   - TypeScript型定義が適切（next-auth拡張、API型定義）
   - Zodバリデーション使用（API入力検証）

2. **セキュリティ**
   - NextAuth.jsによる認証実装
   - CSRF保護（NextAuth標準機能）
   - 入力検証（Zod schema）
   - XSS対策（React自動エスケープ）
   - ロールベースアクセス制御（ADMIN, EDITOR, USER）

3. **パフォーマンス**
   - React Query使用（キャッシング、最適化）
   - Next.js Image最適化
   - Sharp使用（画像処理）
   - 適切なインデックス設定（Prisma schema）

4. **コード品質**
   - コンポーネント分離良好
   - 再利用可能なUI コンポーネント
   - 適切なエラーハンドリング

### 🟡 改善推奨事項

#### 1. セキュリティ強化

**課題**: 画像アップロードの制限
```typescript
// app/api/upload/image/route.ts
// 現状: ファイルサイズのみチェック
if (file.size > 5 * 1024 * 1024) {
  return NextResponse.json({ error: 'File too large' }, { status: 400 });
}

// 推奨: MIMEタイプとファイル拡張子の厳密なチェック
const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const allowedExts = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];

if (!allowedTypes.includes(file.type)) {
  return NextResponse.json({ error: 'Invalid file type' }, { status: 400 });
}

const ext = path.extname(file.name).toLowerCase();
if (!allowedExts.includes(ext)) {
  return NextResponse.json({ error: 'Invalid file extension' }, { status: 400 });
}

// Magic number検証も推奨
```

**課題**: レート制限なし
```typescript
// 推奨: API レート制限の実装
// 例: upstash/ratelimit, express-rate-limit など
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, '10 s'),
});

export async function POST(request: NextRequest) {
  const ip = request.ip ?? '127.0.0.1';
  const { success } = await ratelimit.limit(ip);

  if (!success) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }
  // ... 処理続行
}
```

**課題**: SQL Injection対策
```typescript
// 現状: Prisma使用で基本的に安全
// ただし、生SQLを使う場合は注意
// 推奨: 生SQLは避ける。必要な場合はパラメータバインディング使用
await prisma.$queryRaw`SELECT * FROM User WHERE id = ${userId}`; // 安全
```

#### 2. パフォーマンス最適化

**課題**: N+1クエリの可能性
```typescript
// app/api/posts/route.ts
// 現状: include使用で問題なし
// ただし、関連データが増えた場合はselect使用を推奨

// 推奨:
const posts = await prisma.post.findMany({
  where,
  select: {
    id: true,
    title: true,
    content: true,
    user: {
      select: {
        id: true,
        name: true,
        image: true,
        isPremium: true,
        reviewColor: true,
      },
    },
    // 必要なフィールドのみ選択
  },
});
```

**課題**: 画像配信最適化
```typescript
// 現状: /public/uploads/articles/ 使用
// 推奨: CDN経由で配信
// - Cloudflare Images
// - Vercel Image Optimization
// - OCI Object Storage + CDN

// next.config.js
module.exports = {
  images: {
    domains: ['your-cdn-domain.com'],
    formats: ['image/avif', 'image/webp'],
  },
};
```

**課題**: データベース接続プール
```typescript
// lib/prisma.ts
// 現状: グローバルインスタンス使用（良好）
// 推奨: 接続数制限の明示的設定

// prisma/schema.prisma
datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
  // PostgreSQL使用時
  // relationMode = "prisma"
  // connection_limit = 10
}
```

#### 3. エラーハンドリング

**課題**: Steam API エラー処理
```typescript
// lib/steam-client.ts
// 現状: try-catch + null返却
// 推奨: エラー詳細のログ記録

static async getReviews(appId: string): Promise<SteamReview[]> {
  try {
    const response = await axios.get(url);
    return response.data.reviews || [];
  } catch (error) {
    // 推奨: 詳細なエラーログ
    console.error('Steam API Error:', {
      appId,
      error: error.message,
      response: error.response?.data,
      status: error.response?.status,
    });

    // エラー監視サービスに送信（Sentry等）
    // captureException(error);

    return [];
  }
}
```

**課題**: グローバルエラーバウンダリ
```typescript
// app/error.tsx の追加推奨
'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div>
      <h2>エラーが発生しました</h2>
      <button onClick={() => reset()}>再試行</button>
    </div>
  );
}
```

#### 4. データベース設計

**課題**: premiumUntilの有効期限チェック
```typescript
// 推奨: Cron jobで有効期限チェック
// lib/cron/check-premium-expiry.ts
export async function checkPremiumExpiry() {
  const expiredUsers = await prisma.user.findMany({
    where: {
      isPremium: true,
      premiumUntil: {
        lt: new Date(),
      },
    },
  });

  for (const user of expiredUsers) {
    await prisma.user.update({
      where: { id: user.id },
      data: {
        isPremium: false,
        premiumUntil: null,
      },
    });
  }
}

// app/api/cron/check-premium/route.ts
export async function GET(request: NextRequest) {
  // Vercel Cronで保護
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response('Unauthorized', { status: 401 });
  }

  await checkPremiumExpiry();
  return Response.json({ success: true });
}
```

**課題**: インデックス最適化
```prisma
// prisma/schema.prisma
model Post {
  // 推奨: 複合インデックス追加
  @@index([priorityBoost, createdAt])
  @@index([gameId, platform])
  @@index([userId, createdAt])
}

model Article {
  @@index([isPublished, publishedAt])
  @@index([authorId, createdAt])
}

model Wishlist {
  @@index([userId, createdAt])
}
```

#### 5. フロントエンド最適化

**課題**: 大量のデータレンダリング
```typescript
// components/posts/PostsList.tsx
// 推奨: 仮想スクロール実装
import { useVirtualizer } from '@tanstack/react-virtual';

export default function PostsList({ posts }: { posts: Post[] }) {
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: posts.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 300,
  });

  return (
    <div ref={parentRef}>
      <div style={{ height: `${virtualizer.getTotalSize()}px` }}>
        {virtualizer.getVirtualItems().map((virtualItem) => (
          <div key={virtualItem.key}>
            <PostCard post={posts[virtualItem.index]} />
          </div>
        ))}
      </div>
    </div>
  );
}
```

**課題**: 画像遅延読み込み
```typescript
// 推奨: Next.js Image loading='lazy' 使用（デフォルト）
<Image
  src={post.gameImage}
  alt={post.gameName}
  fill
  className="object-cover"
  loading="lazy" // デフォルトで有効
  placeholder="blur" // ブラー効果追加推奨
  blurDataURL="data:image/..." // Base64エンコードされた小さい画像
/>
```

#### 6. テスト不足

**推奨**: テストの追加
```typescript
// tests/api/posts.test.ts
import { POST } from '@/app/api/posts/route';
import { getServerSession } from 'next-auth';

jest.mock('next-auth');

describe('POST /api/posts', () => {
  it('should create post for authenticated user', async () => {
    (getServerSession as jest.Mock).mockResolvedValue({
      user: { id: 'user-1', isPremium: true },
    });

    const request = new NextRequest('http://localhost:3000/api/posts', {
      method: 'POST',
      body: JSON.stringify({
        gameId: 'game-1',
        gameName: 'Test Game',
        platform: 'steam',
        title: 'Great game!',
        content: 'This is a great game.',
        rating: 5,
      }),
    });

    const response = await POST(request);
    expect(response.status).toBe(200);
  });
});
```

### 🔴 重大な問題（即座に対応推奨）

#### 1. 環境変数の保護
```bash
# .env.example を作成
# 実際の値は含めない
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="your-secret-here"
NEXTAUTH_URL="http://localhost:3000"
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
TWITTER_CLIENT_ID=""
TWITTER_CLIENT_SECRET=""
STEAM_API_KEY=""
```

#### 2. プロダクション用データベース
```prisma
// prisma/schema.prisma
// 現状: SQLite使用
// プロダクション推奨: PostgreSQL

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  relationMode = "prisma"
}

// マイグレーション手順:
// 1. PostgreSQLセットアップ
// 2. DATABASE_URL更新
// 3. npx prisma migrate deploy
```

#### 3. CSP（Content Security Policy）設定
```typescript
// next.config.js
const nextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-eval' 'unsafe-inline'",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: https:",
              "font-src 'self'",
              "connect-src 'self' https://api.steampowered.com",
            ].join('; '),
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
        ],
      },
    ];
  },
};
```

## 📊 パフォーマンス評価

### 現状の問題点
1. **画像最適化**: ローカルストレージ使用、CDN未使用
2. **データベース**: SQLite使用（同時アクセス制限あり）
3. **キャッシング**: 一部のみ実装（API レスポンス）
4. **監視**: エラー監視ツール未導入

### 推奨改善
1. **画像**: OCI Object Storage + CDN移行
2. **データベース**: PostgreSQL移行
3. **Redis**: セッション、キャッシュ、レート制限
4. **監視**: Sentry導入

## 🎯 次のステップ

### 優先度: 高
1. [ ] レート制限実装
2. [ ] CSP設定
3. [ ] プロダクションDB移行（PostgreSQL）
4. [ ] 環境変数保護（.env.example作成）
5. [ ] エラー監視ツール導入（Sentry等）

### 優先度: 中
1. [ ] プレミアム有効期限チェックCron
2. [ ] 画像CDN移行
3. [ ] テスト追加
4. [ ] Redis導入
5. [ ] インデックス最適化

### 優先度: 低
1. [ ] 仮想スクロール実装
2. [ ] Lighthouse監査
3. [ ] アクセシビリティ改善
4. [ ] i18n強化

## 📝 結論

全体的にコード品質は良好で、TypeScript、Next.js、Prismaのベストプラクティスに従っています。
セキュリティとパフォーマンスの基本は押さえられていますが、プロダクション展開前に上記の改善を実施することを強く推奨します。

特に以下は必須:
- レート制限
- CSP設定
- PostgreSQL移行
- エラー監視

---

**レビュアー**: Claude Code
**レビュー日**: 2025-11-06
**コミット**: 最新
