# トラブルシューティングガイド

このドキュメントでは、よくある問題と解決方法を説明します。

## 目次

1. [認証エラー](#認証エラー)
2. [データベースエラー](#データベースエラー)
3. [ビルドエラー](#ビルドエラー)
4. [パフォーマンス問題](#パフォーマンス問題)
5. [画像アップロードエラー](#画像アップロードエラー)

---

## 認証エラー

### エラー: `Invalid Compact JWE` または `JWT_SESSION_ERROR`

**症状:**
```
[next-auth][error][JWT_SESSION_ERROR]
Invalid Compact JWE
```

**原因:**
- データベースセッション戦略からJWT戦略に変更した
- `NEXTAUTH_SECRET` が変更された
- 古いセッショントークンが残っている

**解決方法:**

#### 1. NEXTAUTH_SECRETの確認

`.env` ファイルを確認:

```bash
# .env
NEXTAUTH_SECRET="your-secret-key-here-change-in-production"
```

**新しいシークレットを生成:**

```bash
# Linux/Mac
openssl rand -base64 32

# Windows PowerShell
-join ((65..90) + (97..122) + (48..57) | Get-Random -Count 32 | % {[char]$_})
```

#### 2. セッションをクリア

```bash
# 簡単な方法
npm run clear-sessions

# または手動で
npx prisma studio
# Session テーブルの全レコードを削除
```

#### 3. ブラウザのクッキーをクリア

**Chrome/Edge:**
1. `F12` でデベロッパーツールを開く
2. `Application` タブ
3. `Cookies` → `http://localhost:3000`
4. すべてのクッキーを削除

**または:**
- シークレット/プライベートウィンドウで開き直す

#### 4. 開発サーバーを再起動

```bash
# Ctrl+C でサーバー停止
npm run dev
```

#### 5. 再度ログイン

ブラウザで `http://localhost:3000` にアクセスし、再度ログインしてください。

---

### エラー: `TWITTER_OAUTH_2_BETA`

**症状:**
```
[next-auth][warn][TWITTER_OAUTH_2_BETA]
```

**原因:**
Twitter OAuth 2.0 はまだベータ版です。

**解決方法:**

この警告は無視しても問題ありません。本番環境で問題が発生する場合は、Twitter OAuth 1.0a に戻すことを検討してください。

**Twitter OAuth 1.0a への変更（必要な場合）:**

`lib/auth.ts`:

```typescript
import TwitterProvider from 'next-auth/providers/twitter';

// OAuth 2.0 (現在)
TwitterProvider({
  clientId: process.env.TWITTER_CLIENT_ID!,
  clientSecret: process.env.TWITTER_CLIENT_SECRET!,
  version: '2.0',
})

// OAuth 1.0a に変更
TwitterProvider({
  clientId: process.env.TWITTER_API_KEY!,
  clientSecret: process.env.TWITTER_API_SECRET!,
})
```

環境変数も変更:

```bash
# .env
TWITTER_API_KEY="your-api-key"
TWITTER_API_SECRET="your-api-secret"
```

---

### エラー: ログイン後にリダイレクトされない

**原因:**
- `NEXTAUTH_URL` が正しく設定されていない
- コールバックURLが正しくない

**解決方法:**

`.env` を確認:

```bash
NEXTAUTH_URL="http://localhost:3000"
```

本番環境:

```bash
NEXTAUTH_URL="https://your-domain.com"
```

---

## データベースエラー

### エラー: `PrismaClientInitializationError`

**症状:**
```
Error: Can't reach database server at `localhost:5432`
```

**原因:**
データベース接続情報が間違っている

**解決方法:**

`.env` のDATABASE_URLを確認:

```bash
# SQLite (開発環境)
DATABASE_URL="file:./dev.db"

# PostgreSQL (本番環境)
DATABASE_URL="postgresql://user:password@localhost:5432/dbname"
```

---

### エラー: マイグレーションエラー

**症状:**
```
Error: P3005: The database schema is not in sync with the migration history
```

**解決方法:**

#### 開発環境:

```bash
# データベースをリセット（注意: 全データが削除されます）
npx prisma migrate reset

# または、新しいマイグレーションを作成
npx prisma migrate dev
```

#### 本番環境:

```bash
# マイグレーションのみを適用
npx prisma migrate deploy
```

---

### エラー: `Unique constraint failed`

**症状:**
```
Error: Unique constraint failed on the constraint: `User_email_key`
```

**原因:**
一意制約のあるフィールド（例: email）に重複した値を挿入しようとした

**解決方法:**

コードで重複チェックを追加:

```typescript
// 既存のユーザーをチェック
const existingUser = await prisma.user.findUnique({
  where: { email: 'user@example.com' }
});

if (existingUser) {
  // エラーハンドリング
  throw new Error('このメールアドレスは既に使用されています');
}

// 新規作成
await prisma.user.create({
  data: { email: 'user@example.com', name: 'User' }
});
```

---

## ビルドエラー

### エラー: `Invalid hook call` / `Cannot read properties of null (reading 'useContext')`

**症状:**
```
TypeError: Cannot read properties of undefined (reading 'call')
Warning: Invalid hook call. Hooks can only be called inside of the body of a function component.
TypeError: Cannot read properties of null (reading 'useContext')
```

**原因:**
- node_modulesが破損している
- Reactの複数のコピーが存在している
- ビルドキャッシュの問題
- 依存関係の不整合

**解決方法:**

#### Windows:

```bash
# クリーンインストールスクリプトを実行
scripts\clean-install.bat
```

または手動で:

```bash
# 1. node_modulesを削除
rmdir /s /q node_modules

# 2. .nextフォルダを削除
rmdir /s /q .next

# 3. package-lock.jsonを削除
del package-lock.json

# 4. npmキャッシュをクリア
npm cache clean --force

# 5. 依存関係を再インストール
npm install

# 6. Prisma Clientを再生成
npx prisma generate

# 7. 開発サーバーを起動
npm run dev
```

#### Linux/Mac:

```bash
# クリーンインストールスクリプトを実行
chmod +x scripts/clean-install.sh
./scripts/clean-install.sh
```

または手動で:

```bash
# 1. node_modulesを削除
rm -rf node_modules

# 2. .nextフォルダを削除
rm -rf .next

# 3. package-lock.jsonを削除
rm -f package-lock.json

# 4. npmキャッシュをクリア
npm cache clean --force

# 5. 依存関係を再インストール
npm install

# 6. Prisma Clientを再生成
npx prisma generate

# 7. 開発サーバーを起動
npm run dev
```

**追加の対処法（上記で解決しない場合）:**

1. **ブラウザのキャッシュもクリア:**
   - `Ctrl+Shift+Delete` でブラウザキャッシュを削除
   - または、シークレットモードで開き直す

2. **Node.jsのバージョンを確認:**
   ```bash
   node --version  # v18.0.0以上が必要
   ```

3. **グローバルキャッシュもクリア:**
   ```bash
   npm cache verify
   ```

---

### エラー: `Module not found`

**症状:**
```
Error: Cannot find module '@/lib/prisma'
```

**解決方法:**

```bash
# 依存関係を再インストール
rm -rf node_modules package-lock.json
npm install

# Prisma Clientを再生成
npx prisma generate

# ビルドを再試行
npm run build
```

---

### エラー: TypeScript型エラー

**症状:**
```
Type error: Property 'isPremium' does not exist on type 'User'
```

**解決方法:**

```bash
# Prisma Clientを再生成
npx prisma generate

# 型定義をチェック
npx tsc --noEmit
```

---

### エラー: `Image Optimization`

**症状:**
```
Error: Invalid src prop on `next/image`
```

**解決方法:**

`next.config.js` で画像ドメインを許可:

```javascript
module.exports = {
  images: {
    domains: [
      'localhost',
      'steamcdn-a.akamaihd.net',
      'cdn.akamai.steamstatic.com',
      'your-domain.com'
    ],
  },
}
```

---

## パフォーマンス問題

### 問題: ページの読み込みが遅い

**原因:**
- データベースクエリが最適化されていない
- インデックスが不足している

**解決方法:**

#### 1. インデックスを追加

`prisma/schema.prisma` で適切なインデックスを設定:

```prisma
model Post {
  // ...
  @@index([gameId, createdAt])
  @@index([userId])
}
```

マイグレーションを実行:

```bash
npx prisma migrate dev --name add_indexes
```

#### 2. クエリを最適化

```typescript
// ❌ 悪い例: N+1問題
const posts = await prisma.post.findMany();
for (const post of posts) {
  const user = await prisma.user.findUnique({
    where: { id: post.userId }
  });
}

// ✅ 良い例: includeを使用
const posts = await prisma.post.findMany({
  include: {
    user: true,
  }
});
```

#### 3. React Queryのキャッシュを活用

```typescript
const { data } = useQuery({
  queryKey: ['posts', gameId],
  queryFn: () => fetchPosts(gameId),
  staleTime: 5 * 60 * 1000, // 5分間キャッシュ
});
```

---

### 問題: メモリ使用量が多い

**原因:**
- 大量のデータを一度に読み込んでいる

**解決方法:**

ページネーションを実装:

```typescript
const posts = await prisma.post.findMany({
  take: 20,        // 20件ずつ
  skip: page * 20, // ページオフセット
  orderBy: { createdAt: 'desc' }
});
```

---

## 画像アップロードエラー

### エラー: ファイルサイズが大きすぎる

**症状:**
```
Error: File size exceeds maximum allowed (5MB)
```

**解決方法:**

`lib/image-processing.ts` で制限を調整:

```typescript
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MBに変更
```

または、クライアント側で圧縮:

```typescript
import imageCompression from 'browser-image-compression';

const options = {
  maxSizeMB: 1,
  maxWidthOrHeight: 1920,
};

const compressedFile = await imageCompression(file, options);
```

---

### エラー: 画像が表示されない

**原因:**
- 画像パスが正しくない
- CORS設定が間違っている

**解決方法:**

#### 1. パスを確認

```typescript
// ❌ 間違い
<img src="/uploads/image.jpg" />

// ✅ 正しい（絶対URL）
<img src={`${process.env.NEXT_PUBLIC_APP_URL}/uploads/image.jpg`} />

// または Next.js Image
import Image from 'next/image';
<Image src="/uploads/image.jpg" width={500} height={300} alt="..." />
```

#### 2. CORS設定を確認

`middleware.ts`:

```typescript
const allowedOrigins = [
  'http://localhost:3000',
  process.env.NEXT_PUBLIC_APP_URL,
];
```

---

## その他の問題

### 問題: 開発サーバーが起動しない

**症状:**
```
Error: Port 3000 is already in use
```

**解決方法:**

#### ポートを変更:

```bash
npm run dev -- -p 3001
```

#### または、使用中のプロセスを終了:

```bash
# Linux/Mac
lsof -ti:3000 | xargs kill

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

---

### 問題: 環境変数が読み込まれない

**原因:**
- `.env` ファイルが正しい場所にない
- サーバーを再起動していない

**解決方法:**

1. `.env` ファイルがプロジェクトルートにあることを確認
2. サーバーを再起動
3. `NEXT_PUBLIC_` プレフィックスが必要かチェック

```bash
# ❌ クライアント側で使えない
API_KEY="secret"

# ✅ クライアント側で使える
NEXT_PUBLIC_API_KEY="public-key"
```

---

## ログの確認

### サーバーサイドログ

開発サーバーのコンソール出力を確認:

```bash
npm run dev
```

### クライアントサイドログ

ブラウザのコンソール（F12 → Console）を確認

### データベースログ

Prisma のログを有効化:

`lib/prisma.ts`:

```typescript
const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
});
```

---

## ヘルプの取得

### 1. ドキュメントを確認

- [Next.js ドキュメント](https://nextjs.org/docs)
- [NextAuth.js ドキュメント](https://next-auth.js.org/)
- [Prisma ドキュメント](https://www.prisma.io/docs)

### 2. エラーメッセージを検索

Google で `"エラーメッセージ" next.js` を検索

### 3. コミュニティに質問

- [Next.js Discord](https://discord.gg/nextjs)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/next.js)

---

## クイックリファレンス

よく使うコマンド:

```bash
# セッションをクリア
npm run clear-sessions

# クリーンインストール（Windowsの場合）
scripts\clean-install.bat

# クリーンインストール（Linux/Macの場合）
chmod +x scripts/clean-install.sh && ./scripts/clean-install.sh

# データベースをリセット（開発環境のみ）
npx prisma migrate reset

# Prisma Clientを再生成
npx prisma generate

# 依存関係を再インストール（Windows）
rmdir /s /q node_modules && del package-lock.json && npm install

# 依存関係を再インストール（Linux/Mac）
rm -rf node_modules package-lock.json && npm install

# ビルドエラーをチェック
npm run build

# 型エラーをチェック
npx tsc --noEmit

# リンターを実行
npm run lint
```
