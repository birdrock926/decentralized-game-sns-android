# GameStats - 自宅サーバー + Cloudflare Tunnel セットアップガイド（ほぼ無料）

このガイドでは、**自宅サーバー（Linux PC）+ Cloudflare Tunnel + Cloudflare Pages**を使って、GameStatsアプリを**ほぼ無料**でデプロイする方法を説明します。

## 🎯 構成概要

### アーキテクチャ

```
[ユーザー/Androidアプリ]
          ↓
[Cloudflare Pages] ← 静的ファイル（HTML/CSS/JS）
          ↓
[Cloudflare Tunnel] ← SSL、DDoS保護
          ↓
[自宅サーバー] ← APIのみ（Next.js API Routes + PostgreSQL）
```

**静的ファイル（Cloudflare Pages/APK梱包）:**
- HTML、CSS、JavaScript
- フォント、ロゴ等の画像
- 通信量ゼロ（自宅サーバー不使用）

**動的コンテンツ（自宅サーバー）:**
- APIエンドポイント（JSON）
- 認証（NextAuth）
- データベース操作

**外部API（クライアント直接取得）:**
- Steam API（ゲーム情報、サムネイル）
- Itch.io API（ゲーム情報、サムネイル）

### この構成の特徴

- ✅ **超低コスト**: 月額¥150～¥200（電気代のみ、省電力CPUの場合）
- ✅ **固定IP不要**: Cloudflare Tunnelが解決
- ✅ **ポート開放不要**: ルーター設定不要
- ✅ **通信量激減**: APIのみ通信（月間50万アクセスで約50GB）
- ✅ **SSL自動**: Cloudflareが自動提供
- ✅ **DDoS保護**: Cloudflare標準装備
- ✅ **グローバルCDN**: Cloudflare Pages経由で高速配信

## 📋 スペック要件と通信量

### 通信量の計算（重要！）

**この構成では自宅サーバーはAPIのみ担当** → 通信量は従来の1/20以下！

#### 1訪問あたりのAPI通信量

```
初回訪問:
- GET /api/posts（投稿一覧）: 30KB～50KB
- GET /api/auth/me: 2KB～5KB
- GET /api/notifications: 5KB～10KB
合計: 約40KB～70KB

追加ページビュー（3～5PV/訪問想定）:
- 各API呼び出し: 10KB～25KB/PV
合計: 約80KB/訪問
```

#### 月間アクセス別の通信量

| 月間アクセス | 月間帯域幅 | 1日平均 | 必要速度（ピーク時） |
|------------|-----------|---------|-------------------|
| 30万 | 24GB | 0.8GB | 2Mbps |
| 50万 | 40GB | 1.3GB | 3Mbps |
| 100万 | 80GB | 2.7GB | 6Mbps |
| 300万 | 240GB | 8GB | 18Mbps |
| 500万 | 400GB | 13GB | 30Mbps |

**結論: 家庭用光回線（100Mbps以上）なら月間500万アクセスまで余裕** ✅

---

### 推奨ハードウェア構成

#### 構成1: Intel N100 ミニPC ⭐最推奨・省電力⭐

**スペック:**
- CPU: Intel N100（4コア/4スレッド、6W TDP）
- RAM: 16GB DDR4
- SSD: 256GB～512GB NVMe
- 価格: ¥25,000～¥30,000

**対応規模:**
- 月間30～50万アクセス
- 同時接続200～500人
- 月間帯域幅40～80GB

**電気代:**
- 消費電力: 6～10W
- 月額電気代: **¥150～¥200**

**推奨製品:**
- GMKtec NucBox M6
- Beelink Mini S12 Pro
- Minisforum UM560（Ryzen版）

---

#### 構成2: 中古ノートPC（Ryzen 5 5500U） ⭐高性能⭐

**スペック:**
- CPU: Ryzen 5 5500U（6コア/12スレッド、15W TDP）
- RAM: 16GB
- SSD: 256GB以上
- 価格: ¥30,000～¥50,000（中古）

**対応規模:**
- 月間50～100万アクセス
- 同時接続500～1,000人
- 月間帯域幅80～160GB

**電気代:**
- 消費電力: 15～25W
- 月額電気代: **¥300～¥500**

**メリット:**
- バッテリー内蔵（停電対策）
- ディスプレイ内蔵（管理楽）

---

#### 構成3: Raspberry Pi 5 ⭐超省電力・軽量用⭐

**スペック:**
- CPU: Cortex-A76 4コア（2.4GHz）
- RAM: 8GB
- SSD: NVMe 256GB（別売り）
- 価格: ¥12,000～¥15,000

**対応規模:**
- 月間10～30万アクセス
- 同時接続100～300人
- 月間帯域幅20～50GB

**電気代:**
- 消費電力: 5～10W
- 月額電気代: **¥100以下**

**デメリット:**
- 性能は限定的（軽量用途向け）

---

### 最小要件（テスト・小規模用）

- CPU: 2コア以上
- RAM: 4GB以上
- SSD: 64GB以上
- 回線: アップロード5Mbps以上
- OS: Ubuntu 20.04/22.04、Debian 11/12、またはその他のLinux

**対応規模:** 月間10万アクセス以下

---

### コスト比較（3年間総コスト）

| 構成 | 初期費用 | 電気代/月 | 3年総コスト | 対応規模 |
|------|---------|----------|------------|---------|
| **Intel N100** | ¥25,000 | ¥180 | **¥31,480** | 30～50万 |
| Ryzen 5 中古 | ¥40,000 | ¥400 | ¥54,400 | 50～100万 |
| Raspberry Pi 5 | ¥15,000 | ¥80 | ¥17,880 | 10～30万 |

**推奨: Intel N100ミニPC（コスパ最高、月間50万アクセス対応）**

---

## 📋 目次

1. [前提条件](#1-前提条件)
2. [Ubuntuサーバーの準備](#2-ubuntuサーバーの準備)
3. [PostgreSQLのインストール](#3-postgresqlのインストール)
4. [Node.js、PM2のインストール](#4-nodejspm2のインストール)
5. [アプリケーションのセットアップ](#5-アプリケーションのセットアップ)
6. [Cloudflare Tunnelのセットアップ](#6-cloudflare-tunnelのセットアップ)
7. [ドメイン設定とSSL](#7-ドメイン設定とssl)
8. [自動起動設定](#8-自動起動設定)
9. [メンテナンス](#9-メンテナンス)
10. [トラブルシューティング](#10-トラブルシューティング)

---

## 1. 前提条件

### 必要なもの

1. **Linuxサーバー**（自宅PC、ラップトップ等）
   - Ubuntu、Debian、CentOS等
   - 24時間稼働できる環境

2. **Cloudflareアカウント**（無料）
   - https://www.cloudflare.com/ で作成

3. **ドメイン名**（無料または有料）
   - 無料: Freenom（.tk、.ml等）
   - 有料: お名前.com、Namecheap等（年¥1,000程度）

4. **インターネット接続**
   - アップロード速度: 10Mbps以上推奨

### Cloudflareアカウントの作成

1. https://www.cloudflare.com/ にアクセス
2. 「Sign Up」をクリック
3. メールアドレス、パスワードを入力
4. メール認証を完了

✅ アカウント作成完了！

---

## 2. Ubuntuサーバーの準備

### システムアップデート

サーバーにSSH接続（またはローカルターミナル）して実行:

```bash
# システムアップデート
sudo apt update
sudo apt upgrade -y

# 必要なパッケージをインストール
sudo apt install -y curl wget git build-essential software-properties-common
```

### ファイアウォール設定（ufw）

```bash
# ufwインストール（入っていない場合）
sudo apt install -y ufw

# デフォルト設定
sudo ufw default deny incoming
sudo ufw default allow outgoing

# SSH許可（リモート接続の場合は必須）
sudo ufw allow 22/tcp

# ufwを有効化
sudo ufw enable

# 状態確認
sudo ufw status
```

**注意**: Cloudflare Tunnelを使う場合、ポート80/443は開放不要です！

---

## 3. PostgreSQLのインストール

### PostgreSQL 14のインストール

```bash
# PostgreSQLインストール
sudo apt install -y postgresql postgresql-contrib

# PostgreSQL起動
sudo systemctl start postgresql
sudo systemctl enable postgresql

# 状態確認
sudo systemctl status postgresql
```

### データベースとユーザーの作成

```bash
# postgresユーザーに切り替え
sudo -u postgres psql

# 以下をPostgreSQLのプロンプトで実行
```

PostgreSQLプロンプト内で:

```sql
-- データベース作成
CREATE DATABASE gamestats_db;

-- ユーザー作成（パスワードは変更してください）
CREATE USER gamestats_user WITH PASSWORD 'your_secure_password_here';

-- 権限付与
GRANT ALL PRIVILEGES ON DATABASE gamestats_db TO gamestats_user;

-- Prisma用の追加権限
ALTER USER gamestats_user CREATEDB;

-- 終了
\q
```

### 接続テスト

```bash
# 接続確認
psql -U gamestats_user -d gamestats_db -h localhost

# パスワード入力後、接続できればOK
# \q で終了
```

**作成した情報をメモ:**
- データベース名: `gamestats_db`
- ユーザー名: `gamestats_user`
- パスワード: `your_secure_password_here`（設定した値）

---

## 4. Node.js、PM2のインストール

### Node.js 18のインストール（推奨）

```bash
# NodeSourceリポジトリ追加
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -

# Node.jsインストール
sudo apt install -y nodejs

# バージョン確認
node -v  # v18.x.x
npm -v   # 9.x.x
```

### PM2のインストール（プロセス管理）

```bash
# PM2をグローバルインストール
sudo npm install -g pm2

# バージョン確認
pm2 -v
```

✅ Node.js、PM2インストール完了！

---

## 5. アプリケーションのセットアップ

### リポジトリのクローン

```bash
# ホームディレクトリに移動
cd ~

# リポジトリをクローン
git clone https://github.com/birdrock926/suisen.git
cd suisen
```

### 環境変数の設定

```bash
# .envファイルを作成
nano .env
```

以下の内容をコピペ（値は変更してください）:

```env
# Database（PostgreSQL - ローカル）
DATABASE_URL="postgresql://gamestats_user:your_secure_password_here@localhost:5432/gamestats_db"

# NextAuth
NEXTAUTH_URL="https://yourdomain.com"
NEXTAUTH_SECRET="ここにランダム文字列"

# App URL
NEXT_PUBLIC_APP_URL="https://yourdomain.com"

# Steam API（必須）
STEAM_API_KEY="ここにSteam-APIキー"

# Google OAuth（オプション）
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""

# Twitter OAuth（オプション）
TWITTER_CLIENT_ID=""
TWITTER_CLIENT_SECRET=""

# Contact Form Email（オプション）
RESEND_API_KEY=""
CONTACT_FROM_EMAIL=""
CONTACT_TO_EMAIL=""

# AdSense（オプション）
NEXT_PUBLIC_ADSENSE_CLIENT_ID=""
NEXT_PUBLIC_ADS_TEST_MODE="false"

# Cache settings
CACHE_DURATION_SECONDS="300"
```

**必要な値の生成:**

#### NEXTAUTH_SECRET（ランダム文字列）

```bash
openssl rand -base64 32
```

出力された文字列を`NEXTAUTH_SECRET`に設定。

#### Steam API Key（必須）

1. https://steamcommunity.com/dev/apikey にアクセス
2. Steamアカウントでログイン
3. **Domain Name**に`yourdomain.com`を入力（後で設定するドメイン）
4. 「Register」をクリック
5. 表示されたAPI Keyをコピーして`STEAM_API_KEY`に設定

#### 保存

`Ctrl + O` → Enter → `Ctrl + X` でnanoエディタを終了。

### 依存関係のインストールとビルド

```bash
# 依存関係インストール
npm install

# Prisma設定
npx prisma generate
npx prisma migrate deploy

# 本番ビルド
npm run build
```

ビルドには数分かかります。

### PM2でアプリケーション起動

```bash
# PM2で起動
pm2 start npm --name "gamestats" -- start

# 状態確認
pm2 status

# ログ確認
pm2 logs gamestats

# 自動起動設定（後で実行）
pm2 save
pm2 startup
# 表示されたコマンドをコピペして実行（sudo ...で始まるコマンド）
```

✅ アプリケーションが起動しました！（まだ外部からはアクセスできません）

---

## 6. Cloudflare Tunnelのセットアップ

### Cloudflare Tunnelとは？

Cloudflare Tunnelは、**固定IPやポート開放なし**で、自宅サーバーを安全にインターネットに公開できるサービスです。

**メリット:**
- ✅ 固定IP不要
- ✅ ポート開放不要（ルーター設定不要）
- ✅ SSL自動（HTTPS）
- ✅ DDoS保護
- ✅ 完全無料

### Cloudflaredのインストール

```bash
# Cloudflared（Cloudflare Tunnelクライアント）をインストール
curl -L --output cloudflared.deb https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64.deb

# インストール
sudo dpkg -i cloudflared.deb

# バージョン確認
cloudflared --version
```

### Cloudflareにログイン

```bash
# Cloudflareアカウントにログイン
cloudflared tunnel login
```

ブラウザが開き、Cloudflareのログイン画面が表示されます。
ログイン後、使用するドメインを選択します。

**ログインが完了すると**:
- 証明書が `~/.cloudflared/cert.pem` に保存されます

### トンネルの作成

```bash
# トンネルを作成（名前は任意、例: gamestats-tunnel）
cloudflared tunnel create gamestats-tunnel

# トンネルIDが表示されるのでメモ
# 例: Tunnel credentials written to ~/.cloudflared/xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx.json
```

**トンネルIDをメモしてください**（後で使います）

### トンネル設定ファイルの作成

```bash
# 設定ファイル作成
nano ~/.cloudflared/config.yml
```

以下の内容をコピペ（値は変更してください）:

```yaml
tunnel: gamestats-tunnel
credentials-file: /home/あなたのユーザー名/.cloudflared/xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx.json

ingress:
  - hostname: yourdomain.com
    service: http://localhost:3000
  - hostname: www.yourdomain.com
    service: http://localhost:3000
  - service: http_status:404
```

**変更箇所:**
- `あなたのユーザー名`: `whoami`コマンドで確認
- `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`: トンネルID
- `yourdomain.com`: 実際のドメイン名

`Ctrl + O` → Enter → `Ctrl + X` で保存。

### トンネルのテスト起動

```bash
# トンネルを起動（テスト）
cloudflared tunnel run gamestats-tunnel
```

エラーが出なければOKです。`Ctrl + C`で停止。

✅ Cloudflare Tunnelの設定完了！

---

## 7. ドメイン設定とSSL

### Cloudflareにドメインを追加

1. **Cloudflareダッシュボード**にログイン: https://dash.cloudflare.com/
2. 「Add a Site」をクリック
3. ドメイン名を入力（例: `yourdomain.com`）
4. 無料プランを選択
5. DNSレコードのスキャン完了後、「Continue」

### Cloudflareのネームサーバーを設定

Cloudflareが指定するネームサーバーを、ドメインレジストラ（お名前.com、Freenom等）で設定します。

**例（Cloudflareが指定するネームサーバー）:**
- `ns1.cloudflare.com`
- `ns2.cloudflare.com`

設定方法はレジストラによって異なります。設定後、反映まで数時間～24時間かかります。

### DNSレコードの設定（Cloudflare Tunnel用）

```bash
# DNS CNAMEレコードを自動作成
cloudflared tunnel route dns gamestats-tunnel yourdomain.com
cloudflared tunnel route dns gamestats-tunnel www.yourdomain.com
```

これで以下のDNSレコードが自動作成されます:
- `yourdomain.com` → Cloudflare Tunnel
- `www.yourdomain.com` → Cloudflare Tunnel

### SSL設定（Cloudflare）

1. Cloudflareダッシュボード → ドメインを選択
2. 左メニュー「SSL/TLS」→「Overview」
3. **SSL/TLS encryption mode**を「Full」または「Full (strict)」に設定

✅ SSL（HTTPS）が自動的に有効になります！

---

## 8. 自動起動設定

### PM2の自動起動

```bash
# PM2の現在の状態を保存
pm2 save

# システム起動時にPM2を自動起動
pm2 startup

# 表示されたコマンドをコピペして実行（例）
sudo env PATH=$PATH:/usr/bin /usr/lib/node_modules/pm2/bin/pm2 startup systemd -u あなたのユーザー名 --hp /home/あなたのユーザー名
```

### Cloudflare Tunnelの自動起動

```bash
# Cloudflare Tunnelをsystemdサービスとして登録
sudo cloudflared service install

# サービスを起動
sudo systemctl start cloudflared

# 自動起動を有効化
sudo systemctl enable cloudflared

# 状態確認
sudo systemctl status cloudflared
```

### 動作確認

ブラウザで以下にアクセス:
```
https://yourdomain.com
```

✅ アプリケーションが表示されれば成功！

---

## 9. メンテナンス

### アプリケーションの更新

```bash
# サーバー上で実行
cd ~/suisen

# 最新コードを取得
git pull origin main

# 依存関係更新
npm install

# DBマイグレーション（必要な場合）
npx prisma migrate deploy
npx prisma generate

# 再ビルド
npm run build

# 再起動
pm2 restart gamestats
```

### ログの確認

```bash
# アプリケーションログ
pm2 logs gamestats

# Cloudflare Tunnelログ
sudo journalctl -u cloudflared -f

# PostgreSQLログ
sudo tail -f /var/log/postgresql/postgresql-14-main.log
```

### データベースのバックアップ

```bash
# バックアップディレクトリ作成
mkdir -p ~/backups

# バックアップ作成
pg_dump -U gamestats_user -d gamestats_db > ~/backups/backup_$(date +%Y%m%d).sql

# リストア（必要な場合）
psql -U gamestats_user -d gamestats_db < ~/backups/backup_20240101.sql
```

### 自動バックアップの設定

```bash
# バックアップスクリプト作成
nano ~/backup-db.sh
```

以下をコピペ:

```bash
#!/bin/bash
BACKUP_DIR=~/backups
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR
pg_dump -U gamestats_user -d gamestats_db > $BACKUP_DIR/backup_$DATE.sql
# 7日以上古いバックアップを削除
find $BACKUP_DIR -name "backup_*.sql" -mtime +7 -delete
```

実行権限付与:

```bash
chmod +x ~/backup-db.sh
```

cronで毎日午前3時に自動実行:

```bash
crontab -e

# 以下を追加
0 3 * * * /home/あなたのユーザー名/backup-db.sh
```

---

## 10. トラブルシューティング

### アプリケーションが起動しない

```bash
# PM2ログを確認
pm2 logs gamestats

# 環境変数を確認
cat ~/.env

# ポートが使用されているか確認
sudo netstat -tulpn | grep :3000

# 手動で起動してエラー確認
cd ~/suisen
npm run start
```

### データベース接続エラー

```bash
# PostgreSQLが起動しているか確認
sudo systemctl status postgresql

# 再起動
sudo systemctl restart postgresql

# 接続テスト
psql -U gamestats_user -d gamestats_db -h localhost

# パスワードが正しいか確認（.envファイル）
cat ~/suisen/.env | grep DATABASE_URL
```

### Cloudflare Tunnelが接続できない

```bash
# Cloudflare Tunnelの状態確認
sudo systemctl status cloudflared

# ログ確認
sudo journalctl -u cloudflared -f

# 再起動
sudo systemctl restart cloudflared

# 設定ファイル確認
cat ~/.cloudflared/config.yml

# トンネルリスト確認
cloudflared tunnel list
```

### Webページにアクセスできない

1. **DNSの確認**:
   ```bash
   nslookup yourdomain.com
   ```
   CloudflareのIPアドレスが返ってくればOK

2. **Cloudflare Tunnel接続確認**:
   ```bash
   sudo systemctl status cloudflared
   ```

3. **アプリケーション起動確認**:
   ```bash
   pm2 status
   ```

4. **ローカルで動作確認**:
   ```bash
   curl http://localhost:3000
   ```

### SSL証明書エラー

1. Cloudflareダッシュボード → SSL/TLS設定
2. Encryption modeを「Full」に変更
3. 数分待ってからアクセス

---

## 🎯 完成！

おめでとうございます！GameStatsアプリが自宅サーバーで動作しています。

### リソース使用状況（例: i7 4コア8スレッド、RAM 16GB）

- **CPU**: 通常時 5～10%、ピーク時 30～50%
- **RAM**: 1～3GB使用（16GBのうち）
- **SSD**: 10～20GB使用（500GBのうち）
- **電気代**: 月¥500～¥1,000程度

### 月額コスト: ¥500～¥1,000 🎉

---

## パフォーマンス比較

| 項目 | OCI無料枠 | 自宅サーバー（i7 4C/8T） |
|------|----------|----------------------|
| CPU | Ampere A1 4コア | i7 4コア8スレッド |
| RAM | 24GB | 16GB |
| SSD | 200GB | 500GB |
| 帯域幅 | 10TB/月 | 無制限（ISP次第） |
| 固定IP | 必要 | 不要（Cloudflare） |
| ポート開放 | 必要 | 不要 |
| 月額コスト | ¥0 | ¥500～¥1,000 |
| 管理 | リモート | ローカル |
| 取得難易度 | 高（容量不足） | なし（即開始） |

**総合評価: 自宅サーバー構成は非常に優秀！**

---

## 次のステップ

- [ ] Google OAuth設定（ソーシャルログイン）
- [ ] お問い合わせフォームのメール送信設定
- [ ] Google AdSense設定（広告収益）
- [ ] 自動バックアップの監視
- [ ] アクセス解析（Google Analytics等）
- [ ] Androidアプリ化（`docs/ANDROID_APP_GUIDE.md`参照）

---

## 参考リンク

- **Cloudflare Tunnel公式ドキュメント**: https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/
- **Cloudflare Zero Trust Dashboard**: https://dash.teams.cloudflare.com/
- **Cloudflaredリリース**: https://github.com/cloudflare/cloudflared/releases

---

**🎉 完全無料（電気代のみ）でGameStatsを運用できます！**
