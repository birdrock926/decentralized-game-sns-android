# GameStats - 完全分離構成セットアップガイド

**Cloudflare Pages（静的）+ Cloudflare Tunnel + 自宅APIサーバー**

## 構成概要

```
[ブラウザ/Androidアプリ]
        ↓
[Cloudflare Pages] ← 静的ファイル（HTML/CSS/JS）
        ↓ API呼び出し
[Cloudflare Tunnel] ← SSL、DDoS保護
        ↓
[自宅APIサーバー] ← Next.js API Routes + PostgreSQL
```

**特徴:**
- 月額¥150～¥200（電気代のみ）
- 通信量: APIのみ（月間50万アクセスで約50GB）
- 固定IP・ポート開放不要

---

## セットアップ手順（3ステップ）

### ステップ1: 自宅APIサーバー構築

#### 1-1. システム準備（Ubuntu推奨）

\`\`\`bash
# システムアップデート
sudo apt update && sudo apt upgrade -y

# 必要パッケージ
sudo apt install -y curl wget git build-essential
\`\`\`

#### 1-2. PostgreSQLインストール

\`\`\`bash
# PostgreSQL 14インストール
sudo apt install -y postgresql postgresql-contrib
sudo systemctl enable postgresql

# データベース作成
sudo -u postgres psql << EOF
CREATE DATABASE gamestats_db;
CREATE USER gamestats_user WITH PASSWORD 'YOUR_SECURE_PASSWORD';
GRANT ALL PRIVILEGES ON DATABASE gamestats_db TO gamestats_user;
ALTER USER gamestats_user CREATEDB;
EOF
\`\`\`

#### 1-3. Node.js 18インストール

\`\`\`bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs
node -v  # v18.x.x
\`\`\`

#### 1-4. アプリケーションセットアップ

\`\`\`bash
# リポジトリクローン
cd ~
git clone https://github.com/birdrock926/suisen.git
cd suisen

# 環境変数設定（.env作成）
cat > .env << EOF
DATABASE_URL="postgresql://gamestats_user:YOUR_SECURE_PASSWORD@localhost:5432/gamestats_db"
NEXTAUTH_URL="https://api.yourdomain.com"
NEXTAUTH_SECRET="$(openssl rand -base64 32)"
NEXT_PUBLIC_APP_URL="https://yourdomain.com"
NEXT_PUBLIC_API_URL=""
ALLOWED_ORIGINS="https://yourdomain.com,https://yourdomain.pages.dev,capacitor://localhost"
STEAM_API_KEY="your-steam-api-key"
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
EOF

# 依存関係インストール
npm install

# Prismaセットアップ
npx prisma generate
npx prisma migrate deploy

# APIサーバービルド
npm run build:api
\`\`\`

#### 1-5. PM2で起動

\`\`\`bash
# PM2インストール
sudo npm install -g pm2

# APIサーバー起動（ポート3001）
pm2 start npm --name "gamestats-api" -- run start:api

# 自動起動設定
pm2 save
pm2 startup  # 表示されたコマンドを実行

# 確認
pm2 status
curl http://localhost:3001/api/posts  # APIテスト
\`\`\`

---

### ステップ2: Cloudflare Tunnel設定

#### 2-1. Cloudflaredインストール

\`\`\`bash
curl -L https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64.deb -o cloudflared.deb
sudo dpkg -i cloudflared.deb
cloudflared --version
\`\`\`

#### 2-2. Cloudflareログイン

\`\`\`bash
cloudflared tunnel login
# ブラウザでログイン → ドメイン選択
\`\`\`

#### 2-3. トンネル作成

\`\`\`bash
# トンネル作成
cloudflared tunnel create gamestats-api

# トンネルIDメモ（表示される）
# 例: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx

# 設定ファイル作成
mkdir -p ~/.cloudflared
cat > ~/.cloudflared/config.yml << EOF
tunnel: gamestats-api
credentials-file: /home/$(whoami)/.cloudflared/TUNNEL_ID.json

ingress:
  - hostname: api.yourdomain.com
    service: http://localhost:3001
  - service: http_status:404
EOF

# DNS設定
cloudflared tunnel route dns gamestats-api api.yourdomain.com
\`\`\`

#### 2-4. トンネル起動

\`\`\`bash
# systemdサービス登録
sudo cloudflared service install
sudo systemctl start cloudflared
sudo systemctl enable cloudflared

# 確認
sudo systemctl status cloudflared
curl https://api.yourdomain.com/api/posts  # 外部からテスト
\`\`\`

---

### ステップ3: 静的ファイルビルド & デプロイ

> **重要:** Web版とNative版でビルド成果物が完全に分離されています。

#### 3-1. Web版ビルド（Cloudflare Pages用）

\`\`\`bash
# ローカルPC（開発環境）で実行
cd suisen

# .env.production作成
cat > .env.production << EOF
NEXT_PUBLIC_APP_URL="https://yourdomain.com"
NEXT_PUBLIC_API_URL="https://api.yourdomain.com"
NEXT_PUBLIC_BUILD_TARGET="static-web"
EOF

# Web用静的ビルド
npm run build:web

# out-web/ ディレクトリ生成確認
ls -la out-web/
\`\`\`

#### 3-1b. Native版ビルド（Android/iOS用）

\`\`\`bash
# Native用ビルドは別コマンド
npm run build:native

# out-native/ ディレクトリ生成確認
ls -la out-native/
\`\`\`

> **将来的な更新:** Web版だけ更新する場合は `npm run build:web` のみ実行し、Native版は更新しないことが可能です。逆も同様。

#### 3-2. Cloudflare Pages デプロイ（Web版）

**方法A: Wranglerを使用（CLI）**

\`\`\`bash
# Wranglerインストール
npm install -g wrangler

# Cloudflareログイン
wrangler login

# Web版をデプロイ
wrangler pages deploy out-web --project-name=gamestats

# 完了後、URLが表示される
# 例: https://gamestats.pages.dev
\`\`\`

**方法B: Cloudflareダッシュボード（GUI）**

1. https://dash.cloudflare.com/ → Pages
2. 「Create a project」→「Upload assets」
3. `out-web`ディレクトリをアップロード
4. プロジェクト名: `gamestats`
5. デプロイ完了

#### 3-3. Android/iOS デプロイ（Native版）

\`\`\`bash
# Android APKビルド
npm run android:build

# または手動で
npm run build:native
npx cap sync android
npx cap open android
# → Android Studioでビルド

# iOS
npm run ios:build
# → Xcodeでビルド
\`\`\`

#### 3-4. カスタムドメイン設定（Web版）

\`\`\`bash
# カスタムドメイン追加
wrangler pages domains add yourdomain.com --project-name=gamestats

# または、Cloudflareダッシュボード:
# Pages → gamestats → Custom domains → Add domain
\`\`\`

---

## 動作確認

\`\`\`bash
# 1. APIサーバー
curl https://api.yourdomain.com/api/posts

# 2. 静的ファイル
curl https://yourdomain.com

# 3. ブラウザでアクセス
# https://yourdomain.com
\`\`\`

---

## メンテナンス

### アプリケーション更新

\`\`\`bash
# 1. 自宅APIサーバー更新（必ずAPI側を更新）
cd ~/suisen
git pull origin main
npm install
npx prisma migrate deploy
npm run build:api
pm2 restart gamestats-api

# 2. Web版更新（独立して更新可能）
cd /path/to/suisen
npm run build:web
wrangler pages deploy out-web --project-name=gamestats

# 3. Native版更新（独立して更新可能）
npm run build:native
npx cap sync android
npx cap sync ios
# → 各ストアに提出
\`\`\`

> **独立更新の例:**
> - Web版のUIだけ変更 → `npm run build:web` のみ実行
> - Android版のみ変更 → `npm run build:native` のみ実行
> - API側の変更 → `npm run build:api` のみ実行

### ログ確認

\`\`\`bash
# APIサーバー
pm2 logs gamestats-api

# Cloudflare Tunnel
sudo journalctl -u cloudflared -f

# PostgreSQL
sudo tail -f /var/log/postgresql/postgresql-14-main.log
\`\`\`

---

## トラブルシューティング

### CORS エラー

\`\`\`bash
# .envのALLOWED_ORIGINSにCloudflare Pagesドメイン追加
ALLOWED_ORIGINS="https://yourdomain.com,https://gamestats.pages.dev,capacitor://localhost"

# APIサーバー再起動
pm2 restart gamestats-api
\`\`\`

### 認証エラー

NextAuthは自宅APIサーバーで動作します。  
Cloudflare Pagesから`https://api.yourdomain.com/api/auth/*`を呼び出します。

\`\`\`bash
# NextAuth URL確認
grep NEXTAUTH_URL .env
# NEXTAUTH_URL="https://api.yourdomain.com"

# Cookieドメイン確認（lib/auth.tsで設定済み）
\`\`\`

---

## 推奨ハードウェア

| 構成 | 月間アクセス | 月額電気代 | 初期費用 |
|------|------------|----------|---------|
| Intel N100 ミニPC | 30～50万 | ¥150～¥200 | ¥25,000 |
| 中古ノートPC | 50～100万 | ¥300～¥500 | ¥40,000 |
| Raspberry Pi 5 | 10～30万 | ¥100以下 | ¥15,000 |

**推奨: Intel N100 ミニPC（コスパ最高）**

---

## 完了！

これで、完全分離構成（Cloudflare Pages + 自宅API）が稼働しています。

**通信量:**
- 月間50万アクセス: 約50GB（APIのみ）
- 静的ファイルはCloudflare Pages配信

**月額コスト: ¥150～¥200**（電気代のみ）
