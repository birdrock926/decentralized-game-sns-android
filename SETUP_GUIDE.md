# GameStats セットアップガイド

このガイドでは、GameStatsアプリケーションの初期セットアップから本番環境デプロイまでを包括的に説明します。

## 📋 目次

- [クイックスタート（ローカル開発）](#クイックスタート-ローカル開発)
- [環境変数の設定](#環境変数の設定)
- [データベースのセットアップ](#データベースのセットアップ)
- [オプション機能の設定](#オプション機能の設定)
- [本番環境へのデプロイ](#本番環境へのデプロイ)
- [トラブルシューティング](#トラブルシューティング)

---

## クイックスタート（ローカル開発）

### 前提条件

- Node.js 18以上
- npm または yarn
- Git

### 1. リポジトリのクローン

```bash
git clone <repository-url>
cd suisen
```

### 2. 依存関係のインストール

```bash
npm install
```

### 3. 環境変数の設定

`.env.example`をコピーして`.env`を作成：

```bash
cp .env.example .env
```

**最小限の設定**（ローカル開発用）：

```env
# Database (SQLite - ローカル開発用)
DATABASE_URL="file:./dev.db"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"  # openssl rand -base64 32 で生成

# App URL
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Steam API (無料で取得可能)
STEAM_API_KEY="your-steam-api-key"  # https://steamcommunity.com/dev/apikey
```

### 4. データベースの初期化

```bash
# Prismaクライアント生成
npx prisma generate

# データベースマイグレーション
npx prisma migrate dev --name init

# (オプション) Prisma Studioでデータベースを確認
npx prisma studio
```

### 5. 開発サーバーの起動

```bash
npm run dev
```

ブラウザで http://localhost:3000 にアクセス

**✅ これで基本的なローカル開発環境が完成しました！**

---

## 環境変数の設定

### 必須の環境変数

#### 1. NextAuth（認証）

```env
NEXTAUTH_URL="http://localhost:3000"  # 本番: https://yourdomain.com
NEXTAUTH_SECRET="<秘密鍵>"  # 以下のコマンドで生成
```

秘密鍵の生成：
```bash
openssl rand -base64 32
```

#### 2. Steam API Key

Steam APIキーは無料で取得できます：

1. https://steamcommunity.com/dev/apikey にアクセス
2. Steamアカウントでログイン
3. ドメイン名を入力（ローカル開発なら `localhost`）
4. APIキーをコピー

```env
STEAM_API_KEY="あなたのAPIキー"
```

### オプションの環境変数

#### Google OAuth（ソーシャルログイン）

1. [Google Cloud Console](https://console.cloud.google.com/) でプロジェクト作成
2. 「認証情報」→「OAuth 2.0 クライアント ID」を作成
3. 承認済みのリダイレクトURIに追加：
   - `http://localhost:3000/api/auth/callback/google`（開発）
   - `https://yourdomain.com/api/auth/callback/google`（本番）

```env
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

#### Twitter OAuth

1. [Twitter Developer Portal](https://developer.twitter.com/) でアプリ作成
2. OAuth 2.0 を有効化
3. Callback URL を設定

```env
TWITTER_CLIENT_ID="your-twitter-client-id"
TWITTER_CLIENT_SECRET="your-twitter-client-secret"
```

---

## データベースのセットアップ

### ローカル開発（SQLite）

**推奨**: ローカル開発ではSQLiteを使用（設定不要）

```env
DATABASE_URL="file:./dev.db"
```

**メリット**:
- インストール不要
- 設定不要
- 高速

**データベースの閲覧**:
```bash
# Prisma Studio（GUIツール）
npx prisma studio

# または SQLite CLIツール
sqlite3 dev.db
```

### 本番環境（PostgreSQL / MySQL）

本番環境では、スケーラブルなデータベースを使用してください。

#### オプション1: Vercel Postgres（推奨）

1. Vercelプロジェクトに移動
2. 「Storage」→「Create Database」→「Postgres」
3. 接続文字列を自動的に環境変数に追加

#### オプション2: Supabase（無料枠あり）

1. [Supabase](https://supabase.com/) でプロジェクト作成
2. 「Settings」→「Database」で接続文字列を取得

```env
DATABASE_URL="postgresql://user:password@host:5432/database?sslmode=require"
```

#### オプション3: その他のプロバイダー

- **Neon**: https://neon.tech/
- **Railway**: https://railway.app/
- **PlanetScale**: https://planetscale.com/

#### Prismaスキーマの変更

PostgreSQL/MySQLを使用する場合、`prisma/schema.prisma`を更新：

```prisma
datasource db {
  provider = "postgresql"  // または "mysql"
  url      = env("DATABASE_URL")
}
```

マイグレーション実行：
```bash
npx prisma migrate deploy
npx prisma generate
```

---

## オプション機能の設定

### 1. お問い合わせフォーム（メール送信）

お問い合わせフォームからメールを送信する場合に設定します。

#### オプション1: Resend（推奨）

無料枠: 月100通

1. [Resend](https://resend.com/) でアカウント作成
2. APIキーを取得
3. 環境変数に追加：

```env
RESEND_API_KEY="re_xxxxxxxxxxxxx"
CONTACT_FROM_EMAIL="noreply@yourdomain.com"
CONTACT_TO_EMAIL="support@yourdomain.com"
```

#### オプション2: SendGrid

無料枠: 月100通

```env
SENDGRID_API_KEY="SG.xxxxxxxxxxxxx"
CONTACT_FROM_EMAIL="noreply@yourdomain.com"
CONTACT_TO_EMAIL="support@yourdomain.com"
```

**設定しない場合**: お問い合わせ内容はコンソールログに出力されます。

### 2. Google AdSense（広告収益）

```env
NEXT_PUBLIC_ADSENSE_CLIENT_ID="ca-pub-XXXXXXXXXXXXXXXX"
NEXT_PUBLIC_ADS_TEST_MODE="true"  # 本番では "false"
```

### 3. エラー監視（Sentry）

本番環境での推奨：

1. [Sentry](https://sentry.io/) でプロジェクト作成
2. DSNを取得

```env
SENTRY_DSN="https://xxxxx@sentry.io/xxxxx"
```

### 4. Cron Jobs（プレミアム期限チェック）

Vercelでの自動実行用：

```env
CRON_SECRET="<秘密鍵>"  # openssl rand -base64 32
```

`vercel.json`に設定を追加（既存）：
```json
{
  "crons": [{
    "path": "/api/cron/check-premium",
    "schedule": "0 0 * * *"
  }]
}
```

---

## 本番環境へのデプロイ

### Vercelへのデプロイ（推奨）

#### 1. Vercel CLIのインストール

```bash
npm i -g vercel
```

#### 2. プロジェクトのリンク

```bash
vercel link
```

#### 3. 環境変数の設定

Vercelダッシュボードで設定：

1. プロジェクト → Settings → Environment Variables
2. 以下の変数を追加：
   - `DATABASE_URL`
   - `NEXTAUTH_URL`
   - `NEXTAUTH_SECRET`
   - `GOOGLE_CLIENT_ID`（使用する場合）
   - `GOOGLE_CLIENT_SECRET`（使用する場合）
   - `STEAM_API_KEY`
   - その他必要な変数

#### 4. デプロイ

```bash
# プレビューデプロイ
vercel

# 本番デプロイ
vercel --prod
```

### Oracle Cloud Infrastructure (OCI)へのデプロイ

#### 推奨構成

```
┌─────────────────────────────────────┐
│  Compute Instance (App Server)      │
│  - Next.js Application              │
│  - Node.js 18+                      │
├─────────────────────────────────────┤
│  MySQL Database Service             │
│  - Managed Database                 │
│  - Auto Backup                      │
└─────────────────────────────────────┘
```

#### 1. Compute Instanceの作成

```bash
# OCI CLI
oci compute instance launch \
  --compartment-id <compartment-ocid> \
  --availability-domain <AD-name> \
  --shape VM.Standard.E3.Flex \
  --shape-config '{"ocpus":1,"memoryInGBs":8}' \
  --image-id <ubuntu-22.04-image-ocid> \
  --subnet-id <subnet-ocid> \
  --display-name "GameStats-App"
```

または OCIコンソールから手動作成。

#### 2. MySQL Database Serviceの作成

1. OCIコンソール → Databases → MySQL → DB Systems
2. "Create DB System" をクリック
3. 設定：
   - **Shape**: MySQL.VM.Standard.E3.1.8GB（1 OCPU, 8GB）
   - **Storage**: 50GB
   - **Admin Password**: 強力なパスワード

#### 3. アプリケーションのセットアップ

```bash
# SSHで接続
ssh ubuntu@<public-ip>

# Node.jsインストール
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# プロジェクトのクローン
git clone <repository-url>
cd suisen

# 依存関係インストール
npm install

# 環境変数設定
nano .env  # 本番用環境変数を設定

# ビルド
npm run build

# PM2でアプリケーション起動
npm install -g pm2
pm2 start npm --name "gamestats" -- start
pm2 save
pm2 startup
```

#### 4. Nginx（リバースプロキシ）

```bash
sudo apt install nginx

# Nginx設定
sudo nano /etc/nginx/sites-available/gamestats
```

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# 設定を有効化
sudo ln -s /etc/nginx/sites-available/gamestats /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### 5. SSL証明書（Let's Encrypt）

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

#### コスト見積もり（OCI）

**小規模構成**:
- Compute (1 OCPU, 8GB): ~$50/月
- MySQL DB (1 OCPU, 8GB): ~$50/月
- Block Storage (50GB): ~$2/月
- **合計: 約 $102/月**

**Always Free Tier**（開発・テスト用）:
- Compute x2 (1GB RAM各): $0
- Block Storage (200GB): $0
- Autonomous Database x2: $0
- **合計: $0/月**

### その他のデプロイオプション

- **AWS**: EC2 + RDS
- **Azure**: App Service + Azure Database
- **DigitalOcean**: Droplets + Managed Databases
- **Heroku**: (2022年11月以降有料)

---

## ビルドとテスト

### ローカルでビルドを確認

```bash
# プロダクションビルド
npm run build

# ビルド後の起動
npm start
```

### 型チェック

```bash
npx tsc --noEmit
```

### Lintチェック

```bash
npm run lint
```

### すべてのチェックを実行

```bash
npm run build && npx tsc --noEmit && npm run lint
```

---

## データベース管理

### マイグレーション

```bash
# 開発環境でマイグレーション作成
npx prisma migrate dev --name describe_changes

# 本番環境でマイグレーション適用
npx prisma migrate deploy
```

### データベースのリセット（開発環境のみ）

```bash
npx prisma migrate reset
```

### データベースの閲覧

```bash
# Prisma Studio（GUIツール）
npx prisma studio
```

### バックアップ（SQLite）

```bash
# 日付付きバックアップ
cp dev.db "dev.db.backup.$(date +%Y%m%d_%H%M%S)"
```

### バックアップ（PostgreSQL）

```bash
pg_dump -h host -U username -d database > backup.sql
```

---

## トラブルシューティング

詳細なトラブルシューティングは `docs/TROUBLESHOOTING.md` を参照してください。

### よくある問題

#### 1. "Environment variable not found: DATABASE_URL"

**解決策**: `.env`ファイルが存在し、`DATABASE_URL`が設定されているか確認。

```bash
cat .env | grep DATABASE_URL
```

#### 2. Prismaクライアントエラー

**解決策**: Prismaクライアントを再生成。

```bash
npx prisma generate
```

#### 3. ビルドエラー

**解決策**: 依存関係を再インストール。

```bash
rm -rf node_modules .next
npm install
npm run build
```

#### 4. ポート3000が使用中

**解決策**: 別のポートを使用。

```bash
PORT=3001 npm run dev
```

---

## セキュリティチェックリスト

本番環境デプロイ前に確認：

- [ ] `.env`ファイルが`.gitignore`に含まれている
- [ ] 強力な`NEXTAUTH_SECRET`を設定
- [ ] データベース接続にSSL/TLSを使用
- [ ] APIレート制限が有効
- [ ] CORS設定が適切
- [ ] 環境変数が本番環境に設定されている
- [ ] エラーログに機密情報が含まれていない
- [ ] 定期的なバックアップが設定されている

---

## パフォーマンス最適化

### 1. 画像最適化

Next.js の Image コンポーネントを使用（既に実装済み）：

```tsx
import Image from 'next/image';

<Image
  src="/image.jpg"
  alt="Description"
  width={500}
  height={300}
/>
```

### 2. キャッシング

Redis を使用した キャッシング（オプション）：

```bash
# Docker でRedis起動
docker run -d -p 6379:6379 redis
```

### 3. データベースインデックス

既存のPrismaスキーマに最適化されたインデックスが含まれています。

---

## 次のステップ

### Androidアプリ化

詳細は `docs/ANDROID_APP_GUIDE.md` を参照してください。

要点：
1. Capacitorのインストール
2. Android Studioのセットアップ
3. ビルドと署名
4. Google Playストアへの公開

### 機能拡張

- [ ] プッシュ通知
- [ ] ダークモード
- [ ] 多言語対応の拡充
- [ ] ソーシャルシェア機能
- [ ] ユーザープロフィールカスタマイズ

---

## サポート

問題が発生した場合：

1. `docs/TROUBLESHOOTING.md` を確認
2. GitHubで Issue を作成
3. お問い合わせフォームから連絡

---

## 関連ドキュメント

- [TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md) - 詳細なトラブルシューティング
- [ANDROID_APP_GUIDE.md](docs/ANDROID_APP_GUIDE.md) - Androidアプリ化ガイド
- [DEBUG_REPORT.md](docs/DEBUG_REPORT.md) - デバッグレポート

---

**🎉 セットアップ完了！開発を楽しんでください！**
