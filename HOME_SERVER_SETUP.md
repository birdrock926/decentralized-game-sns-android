# GameStats - 本番環境セットアップガイド

**Cloudflare Pages（静的）+ Cloudflare Tunnel + 自宅APIサーバー**

## ⚠️ 重要: このガイドについて

このガイドは**本番環境への完全なセットアップ手順**を記載しています。
開発環境のセットアップは [`GETTING_STARTED.md`](./GETTING_STARTED.md) を参照してください。

## 🔒 セキュリティ重要事項

本番環境では以下のセキュリティ対策が**必須**です：

- ✅ 強力な秘密鍵とパスワードの使用
- ✅ HTTPS通信の強制（Cloudflare Tunnel経由）
- ✅ データベースバックアップの自動化
- ✅ ファイアウォールの適切な設定
- ✅ 最小権限の原則（データベースユーザー権限）
- ✅ 環境変数の安全な管理
- ✅ ログ監視とアラート設定

## 構成概要

### Web版（ブラウザ）
```
[ブラウザ]
    ↓
[Cloudflare Pages] ← 静的ファイル（out-web/）
    ↓ API呼び出し
[Cloudflare Tunnel] ← SSL/TLS、DDoS保護、WAF
    ↓
[自宅APIサーバー] ← Next.js API Routes + PostgreSQL
```

### Native版（Android/iOS）
```
[Android/iOSアプリ]
    ↓ APK/IPA内に静的ファイル（out-native/）を梱包
    ↓ API呼び出し（直接）
[Cloudflare Tunnel] ← SSL/TLS、DDoS保護、WAF
    ↓
[自宅APIサーバー] ← Next.js API Routes + PostgreSQL
```

**重要な違い:**
- **Web版**: Cloudflare Pagesから静的ファイルを配信
- **Native版**: APK/IPA内に静的ファイルを梱包（Cloudflare Pagesは不要）
- **共通**: どちらもAPIサーバーにはCloudflare Tunnel経由でアクセス

**特徴:**
- 月額¥150～¥200（電気代のみ）
- 通信量: APIのみ（月間50万アクセスで約50GB）
- 固定IP・ポート開放不要
- SSL/TLS証明書自動管理
- DDoS保護とWAF（Web Application Firewall）

---

## セットアップ手順（3ステップ）

### ステップ1: 自宅APIサーバー構築

#### 1-1. システム準備（Ubuntu推奨）

```bash
# システムアップデート
sudo apt update && sudo apt upgrade -y

# 必要パッケージ
sudo apt install -y curl wget git build-essential ufw

# ファイアウォール設定
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw enable
```

#### 1-2. PostgreSQLインストールとセキュリティ設定

```bash
# PostgreSQL 14インストール
sudo apt install -y postgresql postgresql-contrib
sudo systemctl enable postgresql

# 強力なパスワード生成（32文字以上推奨）
DB_PASSWORD=$(openssl rand -base64 32)
echo "Database Password: $DB_PASSWORD"
echo "⚠️  このパスワードを安全な場所に保存してください"

# データベースとユーザー作成
sudo -u postgres psql << EOF
CREATE DATABASE gamestats_db;
CREATE USER gamestats_user WITH ENCRYPTED PASSWORD '$DB_PASSWORD';
GRANT ALL PRIVILEGES ON DATABASE gamestats_db TO gamestats_user;

-- セキュリティ設定: 最小権限の原則
ALTER USER gamestats_user WITH NOCREATEDB NOCREATEROLE;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT CREATE ON SCHEMA public TO gamestats_user;

-- 接続制限
ALTER USER gamestats_user CONNECTION LIMIT 20;
EOF

# PostgreSQLのローカル接続のみ許可（外部からのアクセスを禁止）
sudo sed -i "s/#listen_addresses = 'localhost'/listen_addresses = 'localhost'/" /etc/postgresql/14/main/postgresql.conf

# PostgreSQL再起動
sudo systemctl restart postgresql
```

**PostgreSQLセキュリティチェック:**

```bash
# 接続テスト
psql -U gamestats_user -d gamestats_db -h localhost -c "SELECT version();"

# リモート接続が無効であることを確認
sudo netstat -plnt | grep 5432
# 127.0.0.1:5432 のみ表示されればOK
```

#### 1-3. Node.js 18インストール

\`\`\`bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs
node -v  # v18.x.x
\`\`\`

#### 1-4. アプリケーションセットアップ

```bash
# リポジトリクローン
cd ~
git clone https://github.com/birdrock926/suisen.git
cd suisen

# セキュアな秘密鍵を生成
NEXTAUTH_SECRET=$(openssl rand -base64 32)
CRON_SECRET=$(openssl rand -base64 32)

echo "⚠️  以下の秘密鍵を安全な場所に保存してください"
echo "NEXTAUTH_SECRET: $NEXTAUTH_SECRET"
echo "CRON_SECRET: $CRON_SECRET"

# 環境変数設定（.env作成）
cat > .env << EOF
# ===== データベース =====
DATABASE_URL="postgresql://gamestats_user:$DB_PASSWORD@localhost:5432/gamestats_db"

# ===== NextAuth認証 =====
NEXTAUTH_URL="https://api.yourdomain.com"
NEXTAUTH_SECRET="$NEXTAUTH_SECRET"

# ===== アプリケーションURL =====
NEXT_PUBLIC_APP_URL="https://yourdomain.com"
NEXT_PUBLIC_API_URL=""

# ===== CORS設定（本番環境用） =====
# ⚠️ 必ず実際のドメインに置き換えてください
ALLOWED_ORIGINS="https://yourdomain.com,https://yourdomain.pages.dev,capacitor://localhost,ionic://localhost"

# ===== CRON認証（重要: trending-games更新用） =====
# ⚠️ CRITICAL: この値は絶対に変更してください
CRON_SECRET="$CRON_SECRET"

# ===== 管理者設定 =====
ADMIN_EMAILS="admin@yourdomain.com"

# ===== OAuth設定（オプション） =====
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
TWITTER_CLIENT_ID=""
TWITTER_CLIENT_SECRET=""

# ===== 広告設定（オプション） =====
NEXT_PUBLIC_ADSENSE_CLIENT_ID=""
NEXT_PUBLIC_ADS_TEST_MODE="false"

# ===== エラートラッキング（オプション） =====
SENTRY_DSN=""
EOF

# .envファイルの権限を厳格化（重要）
chmod 600 .env

# 依存関係インストール
npm install

# Prismaセットアップ
npx prisma generate
npx prisma migrate deploy

# APIサーバービルド
npm run build:api
```

**セキュリティチェック:**

```bash
# .envファイルの権限確認（600であるべき）
ls -l .env

# 環境変数が正しく設定されているか確認
grep -E "NEXTAUTH_SECRET|CRON_SECRET" .env

# NEXTAUTH_SECRETが'change-me-in-production'でないことを確認
if grep -q "change-me-in-production" .env; then
    echo "⚠️  ERROR: デフォルトの秘密鍵が使用されています！"
    exit 1
else
    echo "✅ セキュアな秘密鍵が設定されています"
fi
```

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

---

## 🔒 本番環境セキュリティ対策（必須）

### 1. データベースバックアップの自動化

**毎日自動バックアップ:**

```bash
# バックアップスクリプト作成
cat > ~/backup-database.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/home/$(whoami)/backups"
mkdir -p $BACKUP_DIR
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="$BACKUP_DIR/gamestats_db_$TIMESTAMP.sql"

# PostgreSQLダンプ
pg_dump -U gamestats_user -d gamestats_db -h localhost > $BACKUP_FILE

# gzip圧縮
gzip $BACKUP_FILE

# 7日以上古いバックアップを削除
find $BACKUP_DIR -name "*.sql.gz" -mtime +7 -delete

echo "Backup completed: ${BACKUP_FILE}.gz"
EOF

chmod +x ~/backup-database.sh

# Cronで毎日午前3時に実行
(crontab -l 2>/dev/null; echo "0 3 * * * ~/backup-database.sh >> ~/backups/backup.log 2>&1") | crontab -

# 手動テスト
~/backup-database.sh
```

**バックアップの復元方法:**

```bash
# バックアップ一覧確認
ls -lh ~/backups/

# 復元（最新のバックアップ）
LATEST_BACKUP=$(ls -t ~/backups/*.sql.gz | head -1)
gunzip -c $LATEST_BACKUP | psql -U gamestats_user -d gamestats_db -h localhost
```

---

### 2. セキュリティヘッダーの確認

**本番環境でセキュリティヘッダーをテスト:**

```bash
# セキュリティヘッダー確認
curl -I https://api.yourdomain.com/api/posts

# 以下が含まれているか確認:
# Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
# X-Frame-Options: SAMEORIGIN
# X-Content-Type-Options: nosniff
# X-XSS-Protection: 1; mode=block
# Content-Security-Policy: ...
```

これらのヘッダーは `next.config.js` で自動設定されています。

---

### 3. ログ監視とアラート設定

**PM2ログの設定:**

```bash
# PM2ログローテーション
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
pm2 set pm2-logrotate:compress true

# ログ確認
pm2 logs gamestats-api --lines 100
```

**エラーアラート（オプション）:**

```bash
# Sentryを設定する場合（.envに追加）
SENTRY_DSN="https://your-sentry-dsn@sentry.io/project-id"
```

---

### 4. システムアップデートの自動化

```bash
# 自動セキュリティアップデート有効化
sudo apt install unattended-upgrades
sudo dpkg-reconfigure --priority=low unattended-upgrades

# 設定確認
cat /etc/apt/apt.conf.d/50unattended-upgrades
```

---

### 5. fail2ban（ブルートフォース攻撃対策）

```bash
# fail2ban インストール
sudo apt install fail2ban

# SSH保護設定
sudo cp /etc/fail2ban/jail.conf /etc/fail2ban/jail.local
sudo systemctl enable fail2ban
sudo systemctl start fail2ban

# 状態確認
sudo fail2ban-client status
```

---

### 6. CRON認証のテスト

**trending-games更新エンドポイントのテスト:**

```bash
# CRON_SECRETを使ってテスト
CRON_SECRET=$(grep CRON_SECRET ~/.env | cut -d '=' -f2 | tr -d '"')

curl -X POST https://api.yourdomain.com/api/trending-games/update \
  -H "Authorization: Bearer $CRON_SECRET" \
  -H "Content-Type: application/json"

# 成功レスポンス: {"success": true, ...}
# 失敗レスポンス: {"error": "Unauthorized"}
```

**Cloudflare Workersから定期実行（推奨）:**

```javascript
// Cloudflare Workers Cron Triggers
export default {
  async scheduled(event, env, ctx) {
    // 1時間ごとにtrending gamesを更新
    await fetch('https://api.yourdomain.com/api/trending-games/update', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${env.CRON_SECRET}`,
        'Content-Type': 'application/json',
      },
    });
  },
};

// wrangler.toml に追加:
// [triggers]
// crons = ["0 * * * *"]  # 毎時0分
```

---

## 🛡️ セキュリティチェックリスト

デプロイ前に以下を確認してください：

### 必須項目

- [ ] **NEXTAUTH_SECRET**が強力なランダム文字列（32文字以上）
- [ ] **CRON_SECRET**がデフォルト値ではない
- [ ] **DATABASE_URL**に強力なパスワード使用
- [ ] **.envファイル**の権限が600（`-rw-------`）
- [ ] **PostgreSQL**がローカル接続のみ許可
- [ ] **ファイアウォール**（ufw）が有効
- [ ] **SSH**のパスワード認証無効化（公開鍵認証のみ）
- [ ] **データベースバックアップ**が自動化されている
- [ ] **PM2ログローテーション**が設定されている
- [ ] **Cloudflare Tunnel**がSSL/TLS経由で動作

### 推奨項目

- [ ] **fail2ban**でブルートフォース攻撃対策
- [ ] **Sentry**等でエラートラッキング
- [ ] **監視アラート**（Uptime Kuma、Pingdom等）
- [ ] **定期的なセキュリティアップデート**
- [ ] **CORS設定**が本番ドメインのみ許可
- [ ] **レート制限**の動作確認（API負荷テスト）

### 確認コマンド

```bash
# セキュリティチェック自動化スクリプト
cat > ~/security-check.sh << 'EOF'
#!/bin/bash
echo "=== GameStats Security Check ==="

# 1. .env権限チェック
ENV_PERMS=$(stat -c %a ~/.env 2>/dev/null || echo "MISSING")
if [ "$ENV_PERMS" = "600" ]; then
    echo "✅ .env permissions: OK"
else
    echo "❌ .env permissions: FAIL (current: $ENV_PERMS, expected: 600)"
fi

# 2. デフォルト秘密鍵チェック
if grep -q "change-me-in-production" ~/.env 2>/dev/null; then
    echo "❌ Default secrets detected!"
else
    echo "✅ No default secrets found"
fi

# 3. PostgreSQL接続チェック
if sudo netstat -plnt 2>/dev/null | grep 5432 | grep -q 127.0.0.1; then
    echo "✅ PostgreSQL: localhost only"
else
    echo "❌ PostgreSQL: exposed to network!"
fi

# 4. ファイアウォールチェック
if sudo ufw status 2>/dev/null | grep -q "Status: active"; then
    echo "✅ Firewall: active"
else
    echo "❌ Firewall: inactive!"
fi

# 5. PM2プロセスチェック
if pm2 list 2>/dev/null | grep -q gamestats-api; then
    echo "✅ PM2: gamestats-api running"
else
    echo "❌ PM2: gamestats-api not running!"
fi

# 6. Cloudflare Tunnelチェック
if sudo systemctl is-active cloudflared >/dev/null 2>&1; then
    echo "✅ Cloudflare Tunnel: active"
else
    echo "❌ Cloudflare Tunnel: inactive!"
fi

echo "=== Check Complete ==="
EOF

chmod +x ~/security-check.sh
~/security-check.sh
```

---

## 📊 監視とメンテナンス

### 定期的な確認項目（週次）

```bash
# システムリソース確認
htop

# ディスク使用量
df -h

# データベースサイズ
psql -U gamestats_user -d gamestats_db -c "SELECT pg_size_pretty(pg_database_size('gamestats_db'));"

# PM2ステータス
pm2 status

# ログ確認
pm2 logs gamestats-api --lines 50
```

### 月次メンテナンス

```bash
# システムアップデート
sudo apt update && sudo apt upgrade -y

# PostgreSQL VACUUM（データベース最適化）
psql -U gamestats_user -d gamestats_db -c "VACUUM ANALYZE;"

# 古いセッションのクリーンアップ
cd ~/suisen && npm run clear-sessions

# バックアップ確認
ls -lh ~/backups/ | tail -10
```

---

## 完了！

これで、**本番環境として安全に運用できる**完全分離構成（Cloudflare Pages + 自宅API）が稼働しています。

**通信量:**
- 月間50万アクセス: 約50GB（APIのみ）
- 静的ファイルはCloudflare Pages配信（Web版）
- Native版はAPK内に梱包（通信量ゼロ）

**月額コスト: ¥150～¥200**（電気代のみ）

**セキュリティ対策:**
- ✅ SSL/TLS暗号化（Cloudflare Tunnel）
- ✅ DDoS保護とWAF
- ✅ ファイアウォール設定
- ✅ データベースバックアップ自動化
- ✅ ログ監視とローテーション
- ✅ セキュアな認証（強力な秘密鍵）
