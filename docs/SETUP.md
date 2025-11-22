# Ubuntu Server 本番セットアップガイド

GameStats APIサーバーをUbuntu Server + Cloudflare Tunnelで公開する手順。

---

## アーキテクチャ

```
┌─────────────────────────────────────────────────────────────┐
│                      Cloudflare                              │
├─────────────────────────────────────────────────────────────┤
│  api.gamestats.win  → Cloudflare Tunnel（バックエンドAPI）   │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │   自宅サーバー    │
                    │  Ubuntu Server   │
                    │  + PostgreSQL    │
                    └─────────────────┘
```

---

## 1. 前提条件

- Ubuntu Server 22.04 LTS
- Cloudflare管理下のドメイン（`gamestats.win`）
- SSH接続可能

---

## 2. Ubuntu Server 初期設定

### 2.1 システム更新
```bash
sudo apt update && sudo apt upgrade -y
sudo reboot
```

### 2.2 アプリ用ユーザー作成
```bash
# 専用ユーザー作成（rootで実行しない）
sudo useradd -m -s /bin/bash gamestats
sudo passwd gamestats

# sudoグループに追加（必要に応じて）
sudo usermod -aG sudo gamestats
```

### 2.3 ファイアウォール設定
```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
# ポート80/443は不要（Cloudflare Tunnel使用）
sudo ufw enable
sudo ufw status
```

---

## 3. 必須ソフトウェアのインストール

### 3.1 Node.js 18
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs build-essential
node -v  # v18以上を確認
```

### 3.2 PostgreSQL
```bash
sudo apt install -y postgresql postgresql-contrib
sudo systemctl enable postgresql
sudo systemctl start postgresql
```

---

## 4. PostgreSQL セットアップ

### 4.1 データベースとユーザー作成
```bash
sudo -u postgres psql
```
```sql
CREATE USER gamestats_user WITH ENCRYPTED PASSWORD '強力なパスワード';
CREATE DATABASE gamestats_db OWNER gamestats_user;
GRANT ALL PRIVILEGES ON DATABASE gamestats_db TO gamestats_user;
\q
```

### 4.2 接続確認
```bash
psql -U gamestats_user -d gamestats_db -h localhost
# パスワード入力 → \q で抜ける
```

### 4.3 セキュリティ設定（外部接続禁止）
```bash
# PostgreSQLがlocalhostのみリッスンしていることを確認
sudo grep listen_addresses /etc/postgresql/*/main/postgresql.conf
# listen_addresses = 'localhost' であればOK
```

---

## 5. アプリケーションのデプロイ

### 5.1 ディレクトリ作成と権限設定
```bash
# ディレクトリ作成
sudo mkdir -p /opt/suisen
sudo mkdir -p /opt/suisen/uploads

# 所有者をgamestatsユーザーに
sudo chown -R gamestats:gamestats /opt/suisen

# 権限設定
sudo chmod 750 /opt/suisen
sudo chmod 750 /opt/suisen/uploads
```

### 5.2 ソースコード配置
```bash
# gamestatsユーザーに切り替え
sudo su - gamestats
cd /opt/suisen

# リポジトリをクローン
git clone https://github.com/birdrock926/suisen.git .
```

### 5.3 環境変数ファイル作成
```bash
cp .env.example .env
chmod 600 .env  # 重要: 所有者のみ読み書き可能
```

### 5.4 .env を編集
```bash
nano .env
```
```bash
# PostgreSQL
DATABASE_URL="postgresql://gamestats_user:パスワード@localhost:5432/gamestats_db"

# NextAuth
NEXTAUTH_URL="https://api.gamestats.win"
NEXTAUTH_SECRET="ここにopenssl rand -base64 32の結果を貼る"

# CRON認証
CRON_SECRET="ここにopenssl rand -base64 32の結果を貼る"

# 管理者
ADMIN_EMAILS="your-email@example.com"

# CORS（モバイルアプリ用）
ALLOWED_ORIGINS="capacitor://localhost"

# APIのURL（モバイルアプリ用）
NEXT_PUBLIC_API_URL="https://api.gamestats.win"

# OAuth（使用するものだけ）
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
DISCORD_CLIENT_ID=""
DISCORD_CLIENT_SECRET=""
LINE_CLIENT_ID=""
LINE_CLIENT_SECRET=""
STEAM_SECRET=""
```

**秘密鍵の生成:**
```bash
openssl rand -base64 32
```

### 5.5 依存関係インストールとビルド
```bash
npm ci
npx prisma migrate deploy
npm run build
```

---

## 6. systemd サービス設定

### 6.1 サービスファイル作成
```bash
sudo nano /etc/systemd/system/suisen.service
```
```ini
[Unit]
Description=GameStats Next.js API Server
After=network.target postgresql.service

[Service]
Type=simple
User=gamestats
Group=gamestats
WorkingDirectory=/opt/suisen
EnvironmentFile=/opt/suisen/.env
ExecStart=/usr/bin/npm start
Restart=always
RestartSec=10

# セキュリティ強化
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ReadWritePaths=/opt/suisen/uploads
ReadWritePaths=/opt/suisen/.next/cache

[Install]
WantedBy=multi-user.target
```

### 6.2 サービス有効化
```bash
sudo systemctl daemon-reload
sudo systemctl enable suisen
sudo systemctl start suisen
sudo systemctl status suisen
```

### 6.3 ログ確認
```bash
sudo journalctl -u suisen -f
```

---

## 7. Cloudflare Tunnel 設定

### 7.1 cloudflared インストール
```bash
curl -L https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64.deb -o cloudflared.deb
sudo dpkg -i cloudflared.deb
```

### 7.2 認証とトンネル作成
```bash
cloudflared tunnel login
cloudflared tunnel create gamestats-api
# 表示されたUUIDを控える
```

### 7.3 設定ファイル作成
```bash
mkdir -p ~/.cloudflared
nano ~/.cloudflared/config.yml
```
```yaml
tunnel: <UUID>
credentials-file: /home/gamestats/.cloudflared/<UUID>.json

ingress:
  - hostname: api.gamestats.win
    service: http://localhost:3000
  - service: http_status:404
```

### 7.4 DNSルート作成
```bash
cloudflared tunnel route dns gamestats-api api.gamestats.win
```

### 7.5 サービス化
```bash
sudo cloudflared service install
sudo systemctl enable cloudflared
sudo systemctl start cloudflared
```

---

## 8. 権限まとめ

| パス | 所有者 | 権限 | 説明 |
|------|--------|------|------|
| `/opt/suisen` | gamestats:gamestats | 750 | アプリルート |
| `/opt/suisen/.env` | gamestats:gamestats | 600 | 秘密鍵含む |
| `/opt/suisen/uploads` | gamestats:gamestats | 750 | アップロード画像 |
| `~/.cloudflared/` | gamestats:gamestats | 700 | Tunnel認証情報 |

```bash
# 権限確認コマンド
ls -la /opt/suisen/
ls -la /opt/suisen/.env
```

---

## 9. OAuthコールバックURL

各プロバイダの開発者コンソールに登録:

| プロバイダ | コールバックURL |
|-----------|----------------|
| Google | `https://api.gamestats.win/api/auth/callback/google` |
| Discord | `https://api.gamestats.win/api/auth/callback/discord` |
| LINE | `https://api.gamestats.win/api/auth/callback/line` |
| Steam | `https://api.gamestats.win` |

**登録先:**
- Google: https://console.cloud.google.com/
- Discord: https://discord.com/developers/applications
- LINE: https://developers.line.biz/
- Steam: https://steamcommunity.com/dev/apikey

---

## 10. デプロイ後の確認

```bash
# サービス状態
sudo systemctl status suisen
sudo systemctl status cloudflared

# ログ
sudo journalctl -u suisen --since "10 minutes ago"

# 接続テスト
curl -I https://api.gamestats.win/api/health
```

**動作確認チェックリスト:**
- [ ] `https://api.gamestats.win` にアクセスできる
- [ ] OAuth ログインが動作する
- [ ] モバイルアプリからAPI呼び出しができる

---

## 11. 更新手順

```bash
sudo su - gamestats
cd /opt/suisen
git pull
npm ci
npx prisma migrate deploy
npm run build
exit
sudo systemctl restart suisen
```

---

## 12. セキュリティチェックリスト

- [ ] `NEXTAUTH_SECRET` が `openssl rand -base64 32` で生成されている
- [ ] `CRON_SECRET` が設定されている
- [ ] `.env` の権限が `600`
- [ ] PostgreSQL が localhost のみリッスン
- [ ] ufw が有効
- [ ] SSH が鍵認証のみ（推奨）
- [ ] デフォルトパスワードをすべて変更済み

---

## 13. トラブルシューティング

| 症状 | 対処 |
|------|------|
| 502 Bad Gateway | `sudo systemctl status suisen` でアプリ状態確認 |
| DB接続エラー | `.env` の `DATABASE_URL` を確認 |
| OAuth失敗 | コールバックURLと `NEXTAUTH_URL` が一致しているか確認 |
| CORS エラー | `ALLOWED_ORIGINS` を確認 |
| 権限エラー | `/opt/suisen` の所有者が `gamestats` か確認 |
