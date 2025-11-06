# モバイルアプリ化 互換性レポート

## 📅 評価日
2025-11-06

## ⚠️ 重大な問題（必須対応）

### 🔴 1. 認証方式の問題

**現状**:
```typescript
// lib/auth.ts
session: {
  strategy: "database",  // ❌ データベースセッション戦略
}
```

**問題点**:
- データベースセッションはCookieベースの認証を前提
- モバイルアプリはCookieを適切に扱えない（特にReact Native）
- クロスドメインでのセッション維持が困難

**影響**:
- モバイルアプリからのログインが機能しない
- API呼び出し時の認証が失敗する

**解決策**:

#### Option 1: JWT戦略への変更（推奨）
```typescript
// lib/auth.ts
export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    GoogleProvider({ /* ... */ }),
    TwitterProvider({ /* ... */ }),
  ],
  session: {
    strategy: "jwt",  // ✅ JWT戦略に変更
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  jwt: {
    secret: process.env.NEXTAUTH_SECRET,
    maxAge: 30 * 24 * 60 * 60,
  },
  callbacks: {
    async jwt({ token, user, account }) {
      if (user) {
        // ユーザー情報をJWTに含める
        const dbUser = await prisma.user.findUnique({
          where: { id: user.id },
          select: {
            id: true,
            role: true,
            isPremium: true,
            premiumUntil: true,
            reviewColor: true,
            hideAds: true,
            isBanned: true,
          },
        });

        if (dbUser) {
          token.id = dbUser.id;
          token.role = dbUser.role;
          token.isPremium = dbUser.isPremium;
          token.premiumUntil = dbUser.premiumUntil;
          token.reviewColor = dbUser.reviewColor;
          token.hideAds = dbUser.hideAds;
          token.isBanned = dbUser.isBanned;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.user.isPremium = token.isPremium as boolean;
        session.user.premiumUntil = token.premiumUntil as Date | null;
        session.user.reviewColor = token.reviewColor as string | null;
        session.user.hideAds = token.hideAds as boolean;
        session.user.isBanned = token.isBanned as boolean;
      }
      return session;
    },
  },
};
```

#### Option 2: カスタムトークン認証API（完全なコントロール）
```typescript
// app/api/auth/token/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { sign } from 'jsonwebtoken';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  const { provider, code } = await request.json();

  // OAuth codeを検証してユーザー情報取得
  const user = await validateOAuthCode(provider, code);

  // カスタムトークン生成
  const token = sign(
    {
      userId: user.id,
      email: user.email,
      role: user.role,
      isPremium: user.isPremium,
    },
    process.env.JWT_SECRET!,
    { expiresIn: '30d' }
  );

  return NextResponse.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      isPremium: user.isPremium,
    },
  });
}

// app/api/auth/me/route.ts
import { verify } from 'jsonwebtoken';

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('authorization');

  if (!authHeader?.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const token = authHeader.substring(7);

  try {
    const decoded = verify(token, process.env.JWT_SECRET!) as any;

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
    });

    return NextResponse.json(user);
  } catch (error) {
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
  }
}
```

**モバイルアプリ側の実装**:
```typescript
// React Native
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

// トークン保存
await AsyncStorage.setItem('auth_token', token);

// API呼び出し時にトークン付与
axios.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

---

### 🔴 2. CORS設定の欠如

**現状**:
```typescript
// next.config.js
// CORS設定なし ❌
```

**問題点**:
- モバイルアプリからのAPI呼び出しがCORSエラーでブロックされる
- Preflight requestが失敗する

**解決策**:

#### middleware.ts の作成
```typescript
// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // API routeの場合のみCORS設定
  if (request.nextUrl.pathname.startsWith('/api/')) {
    const response = NextResponse.next();

    // 本番環境では特定のドメインのみ許可
    const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || [
      'http://localhost:3000',
      'capacitor://localhost',  // Capacitor
      'ionic://localhost',      // Ionic
      'http://localhost',       // React Native (Expo)
    ];

    const origin = request.headers.get('origin');

    if (origin && allowedOrigins.includes(origin)) {
      response.headers.set('Access-Control-Allow-Origin', origin);
    }

    response.headers.set(
      'Access-Control-Allow-Methods',
      'GET, POST, PUT, PATCH, DELETE, OPTIONS'
    );
    response.headers.set(
      'Access-Control-Allow-Headers',
      'Content-Type, Authorization, X-Requested-With'
    );
    response.headers.set('Access-Control-Allow-Credentials', 'true');
    response.headers.set('Access-Control-Max-Age', '86400');

    // Preflight request
    if (request.method === 'OPTIONS') {
      return new NextResponse(null, { status: 200, headers: response.headers });
    }

    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: '/api/:path*',
};
```

#### 環境変数設定
```bash
# .env
ALLOWED_ORIGINS=http://localhost:3000,https://yourdomain.com,capacitor://localhost
```

---

### 🔴 3. 画像パスの問題

**現状**:
```typescript
// lib/image-processing.ts
url: `/uploads/articles/${fileName}`,  // ❌ 相対パス
thumbnailUrl: `/uploads/articles/${thumbnailFileName}`,
```

**問題点**:
- モバイルアプリは相対パスを解決できない
- 画像が表示されない

**解決策**:

#### 完全なURLを返すように修正
```typescript
// lib/image-processing.ts
export async function processImage(
  buffer: Buffer,
  originalName: string,
  options: ImageProcessingOptions = {}
): Promise<ProcessedImage> {
  // ... 既存の処理 ...

  // 完全なURLを生成
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  return {
    fileName,
    url: `${baseUrl}/uploads/articles/${fileName}`,  // ✅ 完全なURL
    thumbnailUrl: `${baseUrl}/uploads/articles/${thumbnailFileName}`,  // ✅ 完全なURL
    mimeType,
    size: processedBuffer.length,
    width,
    height,
  };
}
```

#### 環境変数追加
```bash
# .env
NEXT_PUBLIC_APP_URL=https://yourdomain.com

# .env.local (開発環境)
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

#### すべてのAPI レスポンスで完全なURLを返す
```typescript
// app/api/posts/route.ts
export async function GET(request: NextRequest) {
  const posts = await prisma.post.findMany({ /* ... */ });

  // 完全なURLに変換
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || '';

  const postsWithFullUrls = posts.map((post) => ({
    ...post,
    gameImage: post.gameImage?.startsWith('http')
      ? post.gameImage
      : `${baseUrl}${post.gameImage}`,
    user: post.user
      ? {
          ...post.user,
          image: post.user.image?.startsWith('http')
            ? post.user.image
            : post.user.image
            ? `${baseUrl}${post.user.image}`
            : null,
        }
      : null,
  }));

  return NextResponse.json(postsWithFullUrls);
}
```

---

### 🔴 4. OAuth リダイレクトの問題

**現状**:
```typescript
// lib/auth.ts
GoogleProvider({
  clientId: process.env.GOOGLE_CLIENT_ID || "",
  clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
  // リダイレクトURIがWebベース ❌
}),
```

**問題点**:
- モバイルアプリはカスタムURLスキーマが必要
- `https://yourdomain.com/api/auth/callback/google` にリダイレクトできない

**解決策**:

#### モバイル用のOAuthフロー実装

##### React Native の場合:
```typescript
// React Native - lib/auth.tsx
import * as WebBrowser from 'expo-web-browser';
import { makeRedirectUri } from 'expo-auth-session';

WebBrowser.maybeCompleteAuthSession();

export async function loginWithGoogle() {
  // カスタムスキーマでのリダイレクトURI
  const redirectUri = makeRedirectUri({
    scheme: 'gamestats',
    path: 'auth/callback',
  });
  // gamestats://auth/callback

  // Webブラウザでログインページを開く
  const authUrl = `${API_BASE_URL}/api/auth/signin?callbackUrl=${encodeURIComponent(
    redirectUri
  )}`;

  const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUri);

  if (result.type === 'success') {
    // URLからトークンを抽出
    const url = new URL(result.url);
    const token = url.searchParams.get('token');

    if (token) {
      await AsyncStorage.setItem('auth_token', token);
      return token;
    }
  }

  throw new Error('Login failed');
}
```

##### サーバー側の対応:
```typescript
// app/api/auth/callback/mobile/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get('token');
  const error = request.nextUrl.searchParams.get('error');
  const callbackUrl = request.nextUrl.searchParams.get('callbackUrl');

  // モバイルアプリにリダイレクト
  if (callbackUrl?.startsWith('gamestats://')) {
    const redirectUrl = new URL(callbackUrl);

    if (token) {
      redirectUrl.searchParams.set('token', token);
    }

    if (error) {
      redirectUrl.searchParams.set('error', error);
    }

    return NextResponse.redirect(redirectUrl.toString());
  }

  return NextResponse.json({ error: 'Invalid callback URL' }, { status: 400 });
}
```

##### app.json でカスタムスキーマ登録:
```json
{
  "expo": {
    "scheme": "gamestats",
    "ios": {
      "bundleIdentifier": "com.gamestats.app",
      "associatedDomains": ["applinks:yourdomain.com"]
    },
    "android": {
      "package": "com.gamestats.app",
      "intentFilters": [
        {
          "action": "VIEW",
          "data": [
            {
              "scheme": "gamestats"
            }
          ],
          "category": ["BROWSABLE", "DEFAULT"]
        }
      ]
    }
  }
}
```

---

## 🟡 中程度の問題（推奨対応）

### 🟡 5. ファイルアップロードの制限

**現状**:
```typescript
// app/api/upload/image/route.ts
// multipart/form-data をそのまま処理
```

**問題点**:
- モバイルアプリからのファイルアップロードは追加設定が必要
- Base64エンコードオプションがない

**解決策**:

#### Base64アップロード対応
```typescript
// app/api/upload/image/route.ts
export async function POST(request: NextRequest) {
  const contentType = request.headers.get('content-type');

  let fileBuffer: Buffer;
  let fileName: string;

  if (contentType?.includes('application/json')) {
    // ✅ JSON + Base64 対応（モバイルアプリ向け）
    const body = await request.json();
    const { base64, fileName: providedFileName } = body;

    if (!base64) {
      return NextResponse.json({ error: 'base64 is required' }, { status: 400 });
    }

    // Base64デコード
    fileBuffer = Buffer.from(base64, 'base64');
    fileName = providedFileName || `image-${Date.now()}.jpg`;
  } else {
    // 既存のmultipart/form-data処理
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    fileBuffer = Buffer.from(await file.arrayBuffer());
    fileName = file.name;
  }

  // 以下、既存の処理
  const processedImage = await processImage(fileBuffer, fileName);
  return NextResponse.json({ success: true, image: processedImage });
}
```

#### React Native 側の実装:
```typescript
// React Native
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';

async function uploadImage() {
  // 画像選択
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    quality: 0.8,
  });

  if (!result.canceled) {
    const imageUri = result.assets[0].uri;

    // Base64に変換
    const base64 = await FileSystem.readAsStringAsync(imageUri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    // アップロード
    const response = await axios.post('/api/upload/image', {
      base64,
      fileName: 'image.jpg',
    });

    return response.data.image.url;
  }
}
```

---

### 🟡 6. リアルタイム機能の欠如

**現状**:
- WebSocket未実装
- ポーリングのみ

**問題点**:
- 通知のリアルタイム更新ができない
- チャット機能などの実装が困難

**解決策**:

#### Server-Sent Events (SSE) または WebSocket実装
```typescript
// app/api/notifications/stream/route.ts
export async function GET(request: NextRequest) {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const session = await getServerSession(authOptions);

      if (!session?.user) {
        controller.close();
        return;
      }

      // 定期的に新しい通知をチェック
      const interval = setInterval(async () => {
        const notifications = await prisma.notification.findMany({
          where: {
            userId: session.user.id,
            isRead: false,
          },
          take: 10,
          orderBy: { createdAt: 'desc' },
        });

        const data = `data: ${JSON.stringify(notifications)}\n\n`;
        controller.enqueue(encoder.encode(data));
      }, 5000);

      // クリーンアップ
      request.signal.addEventListener('abort', () => {
        clearInterval(interval);
        controller.close();
      });
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  });
}
```

**React Native側**:
```typescript
import { useEffect, useState } from 'react';

export function useNotificationStream() {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const eventSource = new EventSource(`${API_URL}/api/notifications/stream`);

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setNotifications(data);
    };

    return () => eventSource.close();
  }, []);

  return notifications;
}
```

---

### 🟡 7. オフライン対応

**現状**:
- キャッシング最小限
- オフラインでは動作不可

**推奨**:
- React Query の永続化（AsyncStorage）
- 画像キャッシング（expo-image の自動キャッシング機能）
- オフライン検知とUIフィードバック

```typescript
// React Native
import NetInfo from '@react-native-community/netinfo';

export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsOnline(state.isConnected ?? false);
    });

    return () => unsubscribe();
  }, []);

  return isOnline;
}
```

---

## 🟢 軽微な問題（オプション）

### 🟢 8. API レート制限なし
- モバイルアプリからの大量リクエストを制限できない
- DoS攻撃に脆弱

### 🟢 9. プッシュ通知未実装
- Expo Push Notifications実装推奨

### 🟢 10. Deep Linking未設定
- アプリ内リンクが動作しない

---

## 📋 実装チェックリスト

### 必須（アプリが動作するために必要）
- [ ] JWT認証への変更（または カスタムトークン認証）
- [ ] CORS設定追加（middleware.ts）
- [ ] 画像パスを完全なURLに変更
- [ ] OAuth リダイレクトのモバイル対応

### 推奨（UX向上のため）
- [ ] Base64画像アップロード対応
- [ ] リアルタイム通知（SSE/WebSocket）
- [ ] オフライン対応（React Query persistence）
- [ ] エラーハンドリング統一

### オプション（機能拡張）
- [ ] レート制限実装
- [ ] プッシュ通知
- [ ] Deep Linking
- [ ] App Icon / Splash Screen

---

## 🎯 推奨実装順序

### Phase 1: 認証修正（必須）
1. JWT戦略に変更
2. モバイル用のトークン取得API作成
3. すべてのAPIエンドポイントをトークン認証対応

### Phase 2: CORS & URL修正（必須）
1. middleware.tsでCORS設定
2. 画像URLを完全パスに変更
3. すべてのAPIレスポンスで完全URL返却

### Phase 3: OAuth対応（必須）
1. カスタムスキーマ設定
2. モバイル用コールバックエンドポイント作成
3. Deep Link設定

### Phase 4: モバイル最適化（推奨）
1. Base64アップロード対応
2. オフライン対応
3. リアルタイム通知

---

## 📊 影響度評価

| 問題 | 影響度 | 緊急度 | 実装工数 |
|------|--------|--------|----------|
| JWT認証への変更 | 🔴 Critical | 🔴 High | 4-6h |
| CORS設定 | 🔴 Critical | 🔴 High | 1-2h |
| 画像URL修正 | 🔴 Critical | 🔴 High | 2-3h |
| OAuth対応 | 🔴 Critical | 🔴 High | 3-4h |
| Base64アップロード | 🟡 Medium | 🟡 Medium | 2h |
| リアルタイム通知 | 🟡 Medium | 🟢 Low | 4-6h |
| オフライン対応 | 🟡 Medium | 🟢 Low | 3-4h |
| レート制限 | 🟢 Low | 🟢 Low | 2-3h |

**合計実装工数（必須のみ）**: 約 10-15時間
**合計実装工数（推奨含む）**: 約 20-30時間

---

## ✅ 結論

現在のコードベースは **そのままではモバイルアプリ化できません**。

最低限以下の4つの修正が必須です：
1. ✅ JWT認証への変更
2. ✅ CORS設定追加
3. ✅ 画像URLの完全パス化
4. ✅ OAuth リダイレクトのモバイル対応

これらを修正すれば、React Native（Expo）またはCapacitorでのアプリ化が可能になります。

---

**評価者**: Claude Code
**評価日**: 2025-11-06
**対象バージョン**: 最新 (commit: 1375d41)
