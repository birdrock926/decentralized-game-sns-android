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
- ドメイン（`gamestats.win`）
- Cloudflareアカウント
- SSH接続可能

---

## 2. ドメイン設定

### 2.1 ドメイン購入

- **Cloudflare Registrar**（今回：すでに `gamestats.win` をCloudflareで購入済み）
- 他社レジストラの場合のみ、次のネームサーバー変更が必要

### 2.2 Cloudflareにドメイン追加

1. [Cloudflare Dashboard](https://dash.cloudflare.com/) にログイン
2. **Add a site** をクリック
3. ドメイン名を入力: `gamestats.win`
4. プラン選択: **Free** で十分
5. DNS設定の確認画面が表示される

### 2.3 ネームサーバー変更

- Cloudflare Registrarで購入した場合：**作業不要（既に Cloudflare NS が適用済み）**
- 他社レジストラから移管/追加した場合のみ、Cloudflare が提示する NS（`ns1.cloudflare.com`, `ns2.cloudflare.com` など）を設定。
  - 反映時間: 最大48時間（通常数時間）

### 2.4 ネームサーバー確認

```bash
# 設定が反映されたか確認
dig NS gamestats.win +short
# cloudflare.com が含まれていればOK
```

---

## 3. Cloudflare Dashboard 設定

### 3.1 SSL/TLS 設定

**Dashboard → SSL/TLS → Overview**

| 設定 | 推奨値 | 説明 |
|------|--------|------|
| 暗号化モード | **Full (strict)** | Tunnel使用時は自動でHTTPS |

**Dashboard → SSL/TLS → Edge Certificates**

| 設定 | 推奨値 |
|------|--------|
| Always Use HTTPS | ON |
| Minimum TLS Version | TLS 1.2 |
| Automatic HTTPS Rewrites | ON |

### 3.2 セキュリティ設定

**Dashboard → Security → Settings**

| 設定 | 推奨値 | 説明 |
|------|--------|------|
| Security Level | Medium | 不審なIPをチャレンジ |
| Challenge Passage | 30 minutes | チャレンジ通過後の有効期間 |
| Browser Integrity Check | ON | 不正なブラウザをブロック |

**Dashboard → Security → Bots**

| 設定 | 推奨値 |
|------|--------|
| Bot Fight Mode | ON |

### 3.3 速度最適化

**Dashboard → Speed → Optimization**

| 設定 | 推奨値 |
|------|--------|
| Auto Minify (JavaScript, CSS, HTML) | ON |
| Brotli | ON |
| Early Hints | ON |
| HTTP/2 | ON（デフォルト） |

### 3.4 キャッシュ設定

**Dashboard → Caching → Configuration**

| 設定 | 推奨値 | 説明 |
|------|--------|------|
| Caching Level | Standard | |
| Browser Cache TTL | Respect Existing Headers | アプリ側で制御 |

**注意:** APIサーバーなのでキャッシュは基本無効。静的ファイルのみキャッシュされる。

---

## 4. Cloudflare Zero Trust（Tunnel設定）

### 方法A: Dashboard から設定（推奨）

#### 4.1 Zero Trust Dashboard にアクセス

1. [Cloudflare Zero Trust](https://one.dash.cloudflare.com/) にアクセス
2. 初回は組織名を設定（任意の名前）

#### 4.2 Tunnel 作成

1. **Networks → Tunnels** を選択
2. **Create a tunnel** をクリック
3. Tunnel type: **Cloudflared** を選択
4. Tunnel name: `gamestats-api` を入力
5. **Save tunnel** をクリック

#### 4.3 コネクタのインストール

表示されるインストールコマンドをサーバーで実行：

```bash
# 表示されるコマンド例（トークンは自動生成される）
curl -L --output cloudflared.deb https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64.deb
sudo dpkg -i cloudflared.deb
sudo cloudflared service install <YOUR_TOKEN>
```

#### 4.4 Public Hostname 設定

1. 作成したTunnelをクリック
2. **Public Hostname** タブを選択
3. **Add a public hostname** をクリック

| 項目 | 値 |
|------|-----|
| Subdomain | `api` |
| Domain | `gamestats.win` |
| Type | HTTP |
| URL | `localhost:3000` |

4. **Save hostname** をクリック

#### 4.5 DNS確認

**Dashboard → DNS → Records** で以下が自動追加されていることを確認：

| Type | Name | Content | Proxy |
|------|------|---------|-------|
| CNAME | api | `<tunnel-id>.cfargotunnel.com` | Proxied |

---

### 方法B: CLI から設定

#### 4.1 cloudflared インストール
```bash
curl -L https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64.deb -o cloudflared.deb
sudo dpkg -i cloudflared.deb
```

#### 4.2 認証とトンネル作成
```bash
cloudflared tunnel login
# ブラウザが開くのでCloudflareアカウントで認証

cloudflared tunnel create gamestats-api
# 表示されたUUIDを控える
```

#### 4.3 設定ファイル作成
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

#### 4.4 DNSルート作成
```bash
cloudflared tunnel route dns gamestats-api api.gamestats.win
```

#### 4.5 サービス化
```bash
sudo cloudflared service install
sudo systemctl enable cloudflared
sudo systemctl start cloudflared
```

---

## 5. Ubuntu Server 初期設定

### 5.1 システム更新
```bash
sudo apt update && sudo apt upgrade -y
sudo reboot
```

### 5.2 アプリ用ユーザー作成
```bash
# 専用ユーザー作成（rootで実行しない）
sudo useradd -m -s /bin/bash gamestats
sudo passwd gamestats

# sudoグループに追加（必要に応じて）
sudo usermod -aG sudo gamestats
```

### 5.3 ファイアウォール設定
```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
# ポート80/443は不要（Cloudflare Tunnel使用）
sudo ufw enable
sudo ufw status
```

---

## 6. 必須ソフトウェアのインストール

### 6.1 Node.js 18
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs build-essential
node -v  # v18以上を確認
```

### 6.2 PostgreSQL
```bash
sudo apt install -y postgresql postgresql-contrib
sudo systemctl enable postgresql
sudo systemctl start postgresql
```

---

## 7. PostgreSQL セットアップ

### 7.1 データベースとユーザー作成
```bash
sudo -u postgres psql
```
```sql
CREATE USER gamestats_user WITH ENCRYPTED PASSWORD '強力なパスワード';
CREATE DATABASE gamestats_db OWNER gamestats_user;
GRANT ALL PRIVILEGES ON DATABASE gamestats_db TO gamestats_user;
\q
```

### 7.2 接続確認
```bash
psql -U gamestats_user -d gamestats_db -h localhost
# パスワード入力 → \q で抜ける
```

### 7.3 セキュリティ設定（外部接続デフォルト禁止）
```bash
# PostgreSQLがlocalhostのみリッスンしていることを確認
sudo grep listen_addresses /etc/postgresql/*/main/postgresql.conf
# listen_addresses = 'localhost' であればOK
```

### 7.4 LAN から常時接続できるようにする（家庭内想定）
> 家庭LANのみを信頼する前提。ルーターのポート開放は行わないでください。  
> 簡単に設定するスクリプトを用意しています。

#### 7.4.1 ワンコマンド版（推奨）
```bash
# サーバー上で実行（Ubuntu）
sudo ./scripts/db-allow-lan.sh 192.168.11.0/24
```
- やっていること:  
  - listen_addresses を `*` に変更  
  - pg_hba.conf に `host all all 192.168.11.0/24 md5` を追記  
  - ufw で 5432 を同セグメントに開放  
  - PostgreSQL を再起動
- セグメントが違う場合は引数を変更してください（例: `192.168.0.0/24`）。  
- やめたいときは `pg_hba.conf` 追記行と ufw ルールを削除し、`listen_addresses='localhost'` に戻して再起動。

#### 7.4.1.1 家庭内LANからの接続例
- 接続文字列例（別PCから）  
  `psql "postgresql://gamestats_user:パスワード@192.168.11.X:5432/gamestats_db"`  
  ※ `192.168.11.X` はサーバーのLAN IP。  
- Prisma Studio をLANで開く場合  
  サーバーで `npx prisma studio --host 0.0.0.0 --port 5555` を起動し、クライアントブラウザで  
  `http://192.168.11.X:5555` にアクセス。`.env` の `DATABASE_URL` はサーバー側を使用。

#### 7.4.2 手動でやる場合（概要）
1) `postgresql.conf` を `listen_addresses='*'` へ  
2) `pg_hba.conf` に `host all all <LAN-CIDR> md5` を追加  
3) ufw で `from <LAN-CIDR> to any port 5432 proto tcp` を許可  
4) `sudo systemctl restart postgresql`

---

## 8. アプリケーションのデプロイ

### 8.1 ディレクトリ作成と権限設定
```bash
# ディレクトリ作成
sudo mkdir -p /opt/suisen

# 所有者をgamestatsユーザーに
sudo chown -R gamestats:gamestats /opt/suisen

# 権限設定
sudo chmod 750 /opt/suisen
```

### 8.2 ソースコード配置
```bash
# gamestatsユーザーに切り替え
sudo su - gamestats
cd /opt/suisen

# リポジトリをクローン
git clone https://github.com/birdrock926/suisen.git .
```

### 8.3 環境変数ファイル作成
```bash
cp .env.example .env
chmod 600 .env  # 重要: 所有者のみ読み書き可能
```

### 8.4 .env を編集
```bash
nano .env
```
```bash
# PostgreSQL
DATABASE_URL="postgresql://gamestats_user:パスワード@localhost:5432/gamestats_db"

# NextAuth
NEXTAUTH_URL="https://api.gamestats.win"
NEXTAUTH_SECRET="ここにopenssl rand -base64 32の結果を貼る"
MOBILE_JWT_SECRET="ここにopenssl rand -base64 32の結果を貼る"

# CRON認証
CRON_SECRET="ここにopenssl rand -base64 32の結果を貼る"

# 管理者
ADMIN_EMAILS="your-email@example.com"

# CORS（モバイルアプリ用）
ALLOWED_ORIGINS="https://gamestats.win,https://api.gamestats.win,capacitor://localhost"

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

**本番チェックポイント**
- `NEXTAUTH_URL="https://api.gamestats.win"` を設定
- `NEXTAUTH_SECRET` / `MOBILE_JWT_SECRET` / `CRON_SECRET` は `openssl rand -base64 32` 等の強力な乱数で設定
- OAuth 資格情報を本番値で埋める（Google/Discord/LINE/Steam）
- `ALLOWED_ORIGINS` は本番オリジンを最小限に（必要時のみ localhost/Capacitor を残す）
- レートリミットは本番で Redis/Upstash 等の永続ストアを推奨（インメモリは開発用）

**秘密鍵の生成:**
```bash
openssl rand -base64 32
```

### 8.5 依存関係インストールとビルド
```bash
npm ci
npx prisma migrate deploy
npm run build
```

---

## 9. systemd サービス設定

### 9.1 サービスファイル作成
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
ReadWritePaths=/opt/suisen/.next/cache

[Install]
WantedBy=multi-user.target
```

### 9.2 サービス有効化
```bash
sudo systemctl daemon-reload
sudo systemctl enable suisen
sudo systemctl start suisen
sudo systemctl status suisen
```

### 9.3 ログ確認
```bash
sudo journalctl -u suisen -f
```

---

## 10. 権限まとめ

| パス | 所有者 | 権限 | 説明 |
|------|--------|------|------|
| `/opt/suisen` | gamestats:gamestats | 750 | アプリルート |
| `/opt/suisen/.env` | gamestats:gamestats | 600 | 秘密鍵含む |
| `/opt/suisen` | gamestats:gamestats | 750 | アプリ実行ディレクトリ |
| `~/.cloudflared/` | gamestats:gamestats | 700 | Tunnel認証情報 |

```bash
# 権限確認コマンド
ls -la /opt/suisen/
ls -la /opt/suisen/.env
```

---

## 11. OAuthプロバイダ設定

### 11.1 Google

1. [Google Cloud Console](https://console.cloud.google.com/) にアクセス
2. プロジェクト作成または選択
3. **APIs & Services → Credentials** へ移動
4. **Create Credentials → OAuth client ID**
5. Application type: **Web application**
6. Authorized redirect URIs に追加:
   ```
   https://api.gamestats.win/api/auth/callback/google
   ```
7. Client ID と Client Secret を `.env` に設定

### 11.2 Discord

1. [Discord Developer Portal](https://discord.com/developers/applications) にアクセス
2. **New Application** でアプリ作成
3. **OAuth2 → General** へ移動
4. Redirects に追加:
   ```
   https://api.gamestats.win/api/auth/callback/discord
   ```
5. Client ID と Client Secret を `.env` に設定

### 11.3 LINE

1. [LINE Developers](https://developers.line.biz/) にアクセス
2. プロバイダー作成 → LINEログインチャネル作成
3. **LINEログイン設定** へ移動
4. コールバックURL に追加:
   ```
   https://api.gamestats.win/api/auth/callback/line
   ```
5. Channel ID と Channel Secret を `.env` に設定

### 11.4 Steam

1. [Steam Web API Key](https://steamcommunity.com/dev/apikey) にアクセス
2. ドメイン名を登録: `api.gamestats.win`
3. 発行されたAPI Keyを `.env` の `STEAM_SECRET` に設定

---

## 12. デプロイ後の確認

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

## 13. 更新手順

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

## 14. セキュリティチェックリスト

- [ ] `NEXTAUTH_SECRET` が `openssl rand -base64 32` で生成されている
- [ ] `CRON_SECRET` が設定されている
- [ ] `.env` の権限が `600`
- [ ] PostgreSQL が localhost のみリッスン
- [ ] ufw が有効
- [ ] SSH が鍵認証のみ（推奨）
- [ ] デフォルトパスワードをすべて変更済み
- [ ] Cloudflare SSL/TLS が Full (strict)

---

## 15. トラブルシューティング

| 症状 | 対処 |
|------|------|
| 502 Bad Gateway | `sudo systemctl status suisen` でアプリ状態確認 |
| 522 Connection timed out | Tunnelが起動しているか `sudo systemctl status cloudflared` で確認 |
| DB接続エラー | `.env` の `DATABASE_URL` を確認 |
| OAuth失敗 | コールバックURLと `NEXTAUTH_URL` が一致しているか確認 |
| CORS エラー | `ALLOWED_ORIGINS` を確認 |
| 権限エラー | `/opt/suisen` の所有者が `gamestats` か確認 |
| DNS未反映 | `dig api.gamestats.win` で確認、最大48時間待つ |

---

## 16. 参考リンク

- [Cloudflare Tunnel ドキュメント](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/)
- [Next.js デプロイガイド](https://nextjs.org/docs/deployment)
- [NextAuth.js ドキュメント](https://next-auth.js.org/)
- [Prisma デプロイガイド](https://www.prisma.io/docs/guides/deployment)
