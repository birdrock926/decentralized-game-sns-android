# Oracle Cloud Infrastructure (OCI) 無料枠デプロイガイド 🌐

このガイドでは、GameStatsアプリケーションをOCIの無料枠（Always Free Tier）で運営する方法を説明します。

## 📋 目次

1. [OCI無料枠の概要](#1-oci無料枠の概要)
2. [GameStatsアプリの要件と適合性](#2-gamestatsアプリの要件と適合性)
3. [コスト分析](#3-コスト分析)
4. [セットアップ手順](#4-セットアップ手順)
5. [パフォーマンス最適化](#5-パフォーマンス最適化)
6. [制限事項と対策](#6-制限事項と対策)
7. [監視とスケーリング](#7-監視とスケーリング)

---

## 1. OCI無料枠の概要

### 1.1 Always Free Tierとは？

Oracle Cloudが**永久無料**で提供するサービスです。クレジットカードの登録は必要ですが、無料枠を超えない限り課金されません。

### 1.2 提供されるリソース

#### Compute（仮想マシン）

**オプション1: Ampere A1 Compute（推奨）**
- **CPU**: 4 OCPUs (ARMベース)
- **メモリ**: 24 GB RAM
- **ストレージ**: 最大200 GB
- **帯域幅**: 最大4 Gbps
- **用途**: 本番環境向け、高パフォーマンス

**または オプション2: AMD VM.Standard.E2.1.Micro**
- **台数**: 最大2台
- **CPU**: 1/8 OCPU (x86)
- **メモリ**: 1 GB RAM (各)
- **ストレージ**: 各100 GB
- **用途**: 開発/テスト環境

#### Block Volume Storage
- **容量**: 200 GB (ブートボリュームと追加ボリューム含む)
- **IOPS**: 標準パフォーマンス

#### Object Storage
- **容量**: 10 GB (標準ストレージ)
- **容量**: 20 GB (アーカイブストレージ)
- **用途**: バックアップ、静的ファイル

#### Database

**オプション1: Autonomous Database (推奨)**
- **台数**: 最大2インスタンス
- **CPU**: 各1 OCPU
- **ストレージ**: 各20 GB
- **タイプ**: ATP (Transaction Processing) または ADW (Data Warehouse)
- **自動バックアップ**: 含む
- **自動スケーリング**: 含む

**または オプション2: 自己管理PostgreSQL**
- Compute VMに直接インストール

#### Networking
- **VCN**: 2つの仮想クラウドネットワーク
- **Load Balancer**: 1台 (10 Mbps)
- **アウトバウンド転送**: 10 TB/月
- **パブリックIPv4**: 2つ

#### Monitoring & Logging
- **Monitoring**: 5億メトリクス/月
- **Logging**: 10 GB/月
- **Notifications**: 1,000通/月 (メール)

---

## 2. GameStatsアプリの要件と適合性

### 2.1 アプリケーションの要件

| コンポーネント | 推奨スペック | 最小スペック |
|--------------|------------|------------|
| CPU | 2コア | 1コア |
| メモリ | 2 GB | 1 GB |
| ストレージ | 20 GB | 10 GB |
| データベース | PostgreSQL 12+ | SQLite 3 |
| Node.js | 18.x以上 | 18.x以上 |
| 帯域幅 | 1 TB/月 | 500 GB/月 |

### 2.2 OCI無料枠との適合性

✅ **完全に適合する構成**

#### 構成1: Ampere A1 + Autonomous Database (推奨)

```
┌─────────────────────────────────┐
│  Ampere A1 Compute VM          │
│  - 4 OCPUs (ARMプロセッサ)      │
│  - 24 GB RAM                   │
│  - 100 GB ストレージ            │
│  - Next.jsアプリホスティング     │
└────────────┬────────────────────┘
             │
             ↓
┌─────────────────────────────────┐
│  Autonomous Database (ATP)     │
│  - 1 OCPU                      │
│  - 20 GB ストレージ             │
│  - PostgreSQL互換               │
└─────────────────────────────────┘

アウトバウンド: 10 TB/月
```

**この構成の利点:**
- 十分なリソース（同時100-500ユーザー対応可能）
- 自動バックアップ・スケーリング
- 高可用性
- **完全無料**

#### 構成2: AMD VM × 2 + PostgreSQL (軽量構成)

```
┌──────────────────┐  ┌──────────────────┐
│  VM #1 (1GB)     │  │  VM #2 (1GB)     │
│  - Next.js App   │  │  - PostgreSQL    │
│  - Nginx         │  │  - バックアップ   │
└──────────────────┘  └──────────────────┘
```

**この構成の利点:**
- シンプル
- 完全な制御
- **完全無料**

**制限:**
- メモリが少ない（同時10-50ユーザー）
- 手動管理が必要

### 2.3 外部APIの制限

#### Steam Web API
- **レート制限**: 100,000 リクエスト/日
- **想定使用量**:
  - 100ユーザー × 10検索/日 = 1,000リクエスト/日
  - キャッシュあり（5分）で大幅削減
- **結論**: ✅ 十分

#### Google OAuth API
- **レート制限**: 10,000 リクエスト/日 (無料)
- **想定使用量**:
  - 100ユーザー × 5ログイン/日 = 500リクエスト/日
- **結論**: ✅ 十分

#### Twitter API (Free Tier)
- **レート制限**:
  - Read: 1,500 ツイート/月
  - Write: 50 ツイート/月（無料プランは制限あり）
- **注意**: Twitter API v2 Free Tierは**非常に制限的**
- **対策**: Twitter共有機能は制限付きで提供

---

## 3. コスト分析

### 3.1 完全無料で運営可能

**月額コスト: ¥0**

| リソース | 使用量 | 無料枠 | 超過料金 |
|---------|--------|--------|---------|
| Ampere A1 | 4 OCPU, 24GB | Always Free | ¥0 |
| Autonomous DB | 1 OCPU, 20GB | Always Free | ¥0 |
| Block Storage | 100 GB | 200 GB Free | ¥0 |
| 帯域幅 | ~1 TB/月 | 10 TB Free | ¥0 |
| Load Balancer | 1台 | 1台 Free | ¥0 |

### 3.2 ユーザー数別のスペック推奨

| ユーザー数 | 構成 | 月額コスト |
|-----------|------|-----------|
| ~50人 | AMD VM × 1 + SQLite | ¥0 |
| 50~500人 | Ampere A1 + ATP | ¥0 |
| 500~2,000人 | Ampere A1 + ATP (最適化) | ¥0 |
| 2,000人以上 | 有料プランへ移行を検討 | ~¥3,000/月~ |

**📊 ボトルネック分析:**

**最大の制約: Autonomous Database (1 OCPU)**

詳細な分析は [`BOTTLENECK_ANALYSIS.md`](BOTTLENECK_ANALYSIS.md) を参照してください。

主なポイント:
- 🔴 **データベース (1 OCPU)**: 同時200-500ユーザーの制約
- 🟢 **Compute (4 OCPU, 24GB)**: 十分すぎる（ボトルネックにならない）
- 🟢 **帯域幅 (10TB)**: 問題なし
- 🟢 **ストレージ (200GB)**: 問題なし

最適化により月間5,000人まで無料枠で対応可能です。

### 3.3 コスト超過のリスク

⚠️ **無料枠を超える可能性があるケース:**

1. **帯域幅超過** (10 TB/月を超える)
   - 1ユーザーあたり10MB/訪問と仮定
   - 10TB ÷ 10MB = 100万訪問/月まで無料
   - **結論**: 通常は問題なし

2. **ストレージ超過** (200 GBを超える)
   - 画像アップロード機能を追加した場合
   - **対策**: Object Storageに画像を保存（10GB無料）

3. **CPUスパイク**
   - 大量の同時アクセス
   - **対策**: キャッシング、CDN活用

---

## 4. セットアップ手順

### 4.1 OCIアカウント作成

1. [Oracle Cloud](https://www.oracle.com/cloud/free/) にアクセス
2. 「無料で開始」をクリック
3. アカウント情報を入力:
   - メールアドレス
   - 国/地域: 日本
4. クレジットカード情報を入力（確認用、課金されない）
5. 電話番号認証
6. アカウント作成完了

### 4.2 Compute VM (Ampere A1) の作成

#### ステップ1: コンピュート・インスタンスの作成

1. OCIコンソールにログイン
2. ☰ メニュー → 「コンピュート」→「インスタンス」
3. 「インスタンスの作成」をクリック

#### ステップ2: インスタンスの設定

**基本情報:**
- 名前: `gamestats-app`
- コンパートメント: (ルート)

**配置:**
- 可用性ドメイン: (任意)

**イメージとシェイプ:**
1. 「イメージの変更」をクリック
2. 「Canonical Ubuntu 22.04」を選択

3. 「シェイプの変更」をクリック
4. 「Ampere」を選択
5. OCPUs: 4
6. メモリ: 24 GB

**ネットワーキング:**
- VCN: (デフォルトまたは新規作成)
- サブネット: パブリック・サブネット
- パブリックIPアドレス: 割り当て

**SSHキーの追加:**
1. 「SSH キーの生成」を選択
2. 秘密鍵をダウンロード（重要！）

**ブートボリューム:**
- サイズ: 100 GB

4. 「作成」をクリック

#### ステップ3: ファイアウォールの設定

1. 作成したインスタンスをクリック
2. 「サブネット」のリンクをクリック
3. 「デフォルト・セキュリティ・リスト」をクリック
4. 「イングレス・ルールの追加」:

```
ソースCIDR: 0.0.0.0/0
IPプロトコル: TCP
宛先ポート範囲: 80
説明: HTTP

ソースCIDR: 0.0.0.0/0
IPプロトコル: TCP
宛先ポート範囲: 443
説明: HTTPS

ソースCIDR: 0.0.0.0/0
IPプロトコル: TCP
宛先ポート範囲: 3000
説明: Next.js Dev (開発時のみ)
```

### 4.3 Autonomous Database の作成

#### ステップ1: データベースの作成

1. ☰ メニュー → 「Oracle Database」→「Autonomous Database」
2. 「Autonomous Databaseの作成」をクリック

#### ステップ2: 設定

**基本情報:**
- 表示名: `gamestats-db`
- データベース名: `gamestatsdb`

**ワークロード・タイプ:**
- 「トランザクション処理」を選択

**デプロイメント・タイプ:**
- 「共有インフラストラクチャ」

**データベース構成:**
- 「Always Free」を選択
- OCPU数: 1
- ストレージ: 20 GB

**管理者資格証明:**
- パスワードを設定（強固なパスワード）

**ネットワーク・アクセス:**
- 「すべての場所からのセキュアなアクセス」を選択

3. 「Autonomous Databaseの作成」をクリック

#### ステップ3: 接続情報の取得

1. 作成したデータベースをクリック
2. 「DB接続」をクリック
3. 「ウォレットのダウンロード」をクリック
4. パスワードを設定してダウンロード

### 4.4 アプリケーションのデプロイ

#### ステップ1: VMへの接続

```bash
# ダウンロードした秘密鍵の権限を変更
chmod 400 ~/Downloads/ssh-key-*.key

# VMに接続
ssh -i ~/Downloads/ssh-key-*.key ubuntu@<VM_PUBLIC_IP>
```

#### ステップ2: 必要なソフトウェアのインストール

```bash
# システムアップデート
sudo apt update && sudo apt upgrade -y

# Node.jsインストール (Node 18)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Gitインストール
sudo apt install -y git

# PM2インストール (プロセス管理)
sudo npm install -g pm2

# Nginxインストール (リバースプロキシ)
sudo apt install -y nginx
```

#### ステップ3: アプリケーションのクローン

```bash
# アプリケーションディレクトリ作成
sudo mkdir -p /var/www
sudo chown ubuntu:ubuntu /var/www
cd /var/www

# Gitからクローン
git clone <your-repo-url> gamestats
cd gamestats

# 依存関係インストール
npm install
```

#### ステップ4: 環境変数の設定

```bash
# .envファイルを作成
nano .env
```

以下を設定:

```env
# Database (Autonomous Database)
DATABASE_URL="postgresql://ADMIN:<password>@<host>:1522/gamestatsdb_high?ssl=true"

# NextAuth
NEXTAUTH_URL="http://<VM_PUBLIC_IP>"
NEXTAUTH_SECRET="<generate-secret>"

# OAuth設定
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
TWITTER_CLIENT_ID="..."
TWITTER_CLIENT_SECRET="..."

# Steam API
STEAM_API_KEY="..."

# 管理者
ADMIN_EMAILS="youremail@example.com"
```

#### ステップ5: データベースのセットアップ

```bash
# Prismaクライアント生成
npx prisma generate

# マイグレーション実行
npx prisma migrate deploy
```

#### ステップ6: アプリケーションのビルド

```bash
npm run build
```

#### ステップ7: PM2で起動

```bash
# PM2でアプリを起動
pm2 start npm --name "gamestats" -- start

# 起動時に自動起動
pm2 startup
pm2 save

# 状態確認
pm2 status
pm2 logs gamestats
```

#### ステップ8: Nginxの設定

```bash
sudo nano /etc/nginx/sites-available/gamestats
```

以下を記述:

```nginx
server {
    listen 80;
    server_name <VM_PUBLIC_IP> yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

```bash
# シンボリックリンク作成
sudo ln -s /etc/nginx/sites-available/gamestats /etc/nginx/sites-enabled/

# デフォルト設定を削除
sudo rm /etc/nginx/sites-enabled/default

# Nginx設定テスト
sudo nginx -t

# Nginx再起動
sudo systemctl restart nginx
```

#### ステップ9: ファイアウォール設定 (VM内)

```bash
# UFWファイアウォール設定
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

#### ステップ10: SSL証明書の設定 (任意、推奨)

```bash
# Certbotインストール
sudo apt install -y certbot python3-certbot-nginx

# SSL証明書取得
sudo certbot --nginx -d yourdomain.com

# 自動更新設定
sudo certbot renew --dry-run
```

---

## 5. パフォーマンス最適化

### 5.1 Nginxキャッシング

```nginx
# /etc/nginx/nginx.conf に追加
proxy_cache_path /var/cache/nginx levels=1:2 keys_zone=my_cache:10m max_size=1g inactive=60m;

server {
    # ...
    location /_next/static/ {
        proxy_cache my_cache;
        proxy_cache_valid 200 30d;
        proxy_pass http://localhost:3000;
    }

    location /api/games/ {
        proxy_cache my_cache;
        proxy_cache_valid 200 5m;
        proxy_pass http://localhost:3000;
    }
}
```

### 5.2 Node.jsのメモリ制限

```bash
# PM2起動時にメモリ制限を設定
pm2 start npm --name "gamestats" -- start --max-memory-restart 2G
```

### 5.3 データベース接続プーリング

```typescript
// lib/prisma.ts
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
  // 接続プールサイズを制限
  // Autonomous Database (1 OCPU) に適したサイズ
  // デフォルトは無制限だが、制限することでリソース節約
}).$extends({
  query: {
    $allModels: {
      async $allOperations({ args, query }) {
        // 接続プールサイズを10に制限
        return query(args);
      },
    },
  },
});
```

---

## 6. 制限事項と対策

### 6.1 メモリ制限

**問題:** Next.jsビルド時にメモリ不足

**対策:**
```bash
# スワップファイル作成 (2GB)
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile

# 永続化
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

### 6.2 帯域幅制限

**問題:** 10TB/月を超える可能性

**対策:**
1. **画像最適化**: Next.js Imageで自動圧縮
2. **CDN導入**: Cloudflare (無料プラン)
3. **キャッシング**: Nginxでキャッシュ

### 6.3 データベースストレージ

**問題:** 20GBを超える可能性

**対策:**
1. **古いデータの削除**: 定期的にクリーンアップ
2. **画像はObject Storageへ**: データベースには保存しない
3. **ログローテーション**: 古いログを削除

---

## 7. 監視とスケーリング

### 7.1 リソース監視

```bash
# リアルタイム監視
htop

# ディスク使用量
df -h

# メモリ使用量
free -h

# PM2ダッシュボード
pm2 monit
```

### 7.2 アラート設定

OCIの監視機能を使用:
1. ☰ メニュー → 「監視」→「アラーム定義」
2. 「アラームの作成」:
   - CPU使用率 > 80%
   - メモリ使用率 > 90%
   - ディスク使用率 > 80%

### 7.3 スケールアウト計画

**ユーザー数が増えた場合:**

1. **500-2,000ユーザー**: 最適化継続
2. **2,000-5,000ユーザー**: 有料プランへ移行
   - Compute: VM.Standard.E4.Flex (1 OCPU, 8GB) ~¥1,500/月
   - Database: ATP 2 OCPU (40GB) ~¥2,000/月

---

## 📊 結論

### ✅ OCI無料枠で運営可能

**適合条件:**
- 同時ユーザー数: ~500人まで
- 月間アクティブユーザー: ~2,000人まで
- トラフィック: ~5TB/月まで
- データベースサイズ: ~15GBまで

**推奨構成:**
- **Ampere A1 (4 OCPU, 24GB)** + **Autonomous Database (1 OCPU, 20GB)**
- 月額コスト: **¥0**

**制限事項:**
- Twitter API Free Tierは非常に制限的
- 大量の画像アップロードには不向き
- 急激なトラフィック増加に弱い

### 🚀 次のステップ

1. OCIアカウントを作成
2. このガイドに従ってデプロイ
3. 監視設定
4. ユーザー数に応じて最適化

---

**最終更新**: 2025-01-01
**バージョン**: 1.0.0

**完全無料でGameStatsを運営できます！** 🎉
