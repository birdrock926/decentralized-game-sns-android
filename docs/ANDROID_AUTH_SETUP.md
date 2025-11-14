# Android版での認証セットアップガイド

## アーキテクチャ概要

```
[Android App (Capacitor)]
  ↓ HTTPS (CapacitorHttp)
[自宅サーバー (Next.js with API routes)]
  ↓ Cloudflare Tunnel
[インターネット]
  ↓
[Cloudflare CDN]
  ↓
[Android App]
```

## 前提条件

✅ 自宅サーバーにNext.jsをデプロイ（`npm run build:api`）
✅ Cloudflare Tunnelでドメインを公開（例: `https://api.yourdomain.com`）
✅ PostgreSQLデータベースが稼働中

## セットアップ手順

### 1. 環境変数の設定

#### Android版（`.env.local`）
```env
# 自宅サーバーのURL（Cloudflare Tunnel経由）
NEXT_PUBLIC_API_URL=https://api.yourdomain.com

# NextAuth設定
NEXTAUTH_URL=https://api.yourdomain.com
NEXTAUTH_SECRET=your-secret-key-here

# OAuth設定（Google / Twitter）
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

#### 自宅サーバー（`.env`）
```env
# データベース
DATABASE_URL=postgresql://user:password@localhost:5432/gamestats_db

# NextAuth
NEXTAUTH_URL=https://api.yourdomain.com
NEXTAUTH_SECRET=your-secret-key-here

# OAuth設定
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# CORS設定
ALLOWED_ORIGINS=capacitor://localhost,ionic://localhost,https://yourdomain.com
```

### 2. OAuth設定（Google）

1. [Google Cloud Console](https://console.cloud.google.com/) にアクセス
2. 「認証情報」→「OAuth 2.0 クライアント ID」を作成
3. **リダイレクトURI**に以下を追加：
   ```
   https://api.yourdomain.com/api/auth/callback/google
   ```
4. クライアントIDとシークレットを`.env`に設定

### 3. 認証フロー

#### ログインフロー
```typescript
// Android版でGoogleログインボタンをクリック
1. InAppBrowserでhttps://api.yourdomain.com/api/auth/signin/googleにアクセス
2. Googleの認証画面が表示される
3. ユーザーが認証を完了
4. NextAuthがセッションCookieを発行
5. CapacitorHttpが自動的にCookieを保存
6. 以降のAPIリクエストにCookieが自動的に含まれる
```

#### API呼び出し
```typescript
import apiClient from '@/lib/api-client';

// 自動的にセッションCookieが含まれる
const response = await apiClient.get('/api/posts');
```

### 4. Capacitorの設定

#### `capacitor.config.ts`
```typescript
import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.gamestats.app',
  appName: 'GameStats',
  webDir: 'out',
  server: {
    // androidScheme: 'https' を使用する場合
    androidScheme: 'https',
    hostname: 'localhost',

    // iOSでもHTTPSを使用
    iosScheme: 'https',
  },
  plugins: {
    CapacitorHttp: {
      enabled: true,
    },
  },
};

export default config;
```

### 5. next-authの設定確認

#### `app/api/auth/[...nextauth]/route.ts`
```typescript
export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  cookies: {
    sessionToken: {
      name: 'next-auth.session-token',
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: true, // HTTPS必須
      },
    },
  },
  // CORS設定
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
  },
};
```

### 6. CORS設定

#### `middleware.ts`
```typescript
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const origin = request.headers.get('origin');
  const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || [];

  // Capacitorからのリクエストを許可
  if (origin && (
    allowedOrigins.includes(origin) ||
    origin === 'capacitor://localhost' ||
    origin === 'ionic://localhost'
  )) {
    const response = NextResponse.next();
    response.headers.set('Access-Control-Allow-Origin', origin);
    response.headers.set('Access-Control-Allow-Credentials', 'true');
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    return response;
  }

  return NextResponse.next();
}
```

## テスト手順

### 1. 自宅サーバーでAPIをデプロイ
```bash
# APIビルド
npm run build:api

# 起動
npm start
```

### 2. Cloudflare Tunnelで公開
```bash
cloudflared tunnel --url http://localhost:3000
```

### 3. Android版をビルド
```bash
# 環境変数を設定
export NEXT_PUBLIC_API_URL=https://api.yourdomain.com

# ビルド
npm run build:native
npx cap sync

# Android Studioで実行
npx cap open android
```

### 4. 動作確認
1. アプリを起動
2. ログインボタンをタップ
3. Googleで認証
4. ホーム画面に戻る
5. 投稿を作成してみる
6. いいねを押してみる

## トラブルシューティング

### 認証が失敗する
- `NEXT_PUBLIC_API_URL`が正しく設定されているか確認
- Cloudflare Tunnelが動作しているか確認
- GoogleのOAuthリダイレクトURIが正しいか確認

### Cookieが保存されない
- `androidScheme: 'https'`が設定されているか確認
- `secure: true`が設定されているか確認（HTTPS必須）

### CORSエラー
- `ALLOWED_ORIGINS`に`capacitor://localhost`が含まれているか確認
- `middleware.ts`でCORS設定が有効か確認

## 参考資料

- [Capacitor HTTP Documentation](https://capacitorjs.com/docs/apis/http)
- [NextAuth.js Documentation](https://next-auth.js.org/)
- [Cloudflare Tunnel Documentation](https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/)
