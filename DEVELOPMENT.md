# GameStats - 開発ガイド

このドキュメントでは、プロジェクトのセットアップ方法、開発環境の構築、ビルド・デプロイ手順を詳しく説明します。

---

## 📋 目次

1. [必要なソフトウェア](#-必要なソフトウェア)
2. [初回セットアップ](#-初回セットアップ)
3. [環境変数の設定](#-環境変数の設定)
4. [データベースのセットアップ](#-データベースのセットアップ)
5. [開発サーバーの起動](#-開発サーバーの起動)
6. [ビルド手順](#-ビルド手順)
7. [Android/iOS開発環境](#-androidios開発環境)
8. [UIを確認する方法](#-uiを確認する方法)
9. [本番環境へのデプロイ](#-本番環境へのデプロイ)
10. [ストレージ容量](#-必要なストレージ容量)
11. [トラブルシューティング](#-トラブルシューティング)

---

## 🛠️ 必要なソフトウェア

開発を始める前に、以下のソフトウェアをインストールしてください。

### 必須

| ソフトウェア | バージョン | 用途 | インストール方法 |
|------------|-----------|------|----------------|
| **Node.js** | 18.x 以上 | JavaScript実行環境 | [nodejs.org](https://nodejs.org/) |
| **npm** | 9.x 以上 | パッケージマネージャー | Node.jsに同梱 |
| **Git** | 2.x 以上 | バージョン管理 | [git-scm.com](https://git-scm.com/) |

### オプション（用途別）

| ソフトウェア | バージョン | 用途 | 必要な場合 |
|------------|-----------|------|----------|
| **PostgreSQL** | 14.x 以上 | 本番用データベース | 本番環境構築時 |
| **Android Studio** | 最新版 | Android開発 | Androidアプリ開発時 |
| **Xcode** | 14.x 以上 | iOS開発 | iOSアプリ開発時（macOSのみ） |
| **Java JDK** | 17 以上 | Android開発 | Android Studioに同梱 |

### バージョン確認方法

```bash
# Node.jsバージョン確認
node -v
# 出力例: v20.12.2

# npmバージョン確認
npm -v
# 出力例: 10.5.0

# Gitバージョン確認
git --version
# 出力例: git version 2.40.0
```

---

## 🚀 初回セットアップ

### ステップ1: リポジトリのクローン

```bash
# HTTPSでクローン
git clone https://github.com/birdrock926/suisen.git

# またはSSHでクローン
git clone git@github.com:birdrock926/suisen.git

# ディレクトリに移動
cd suisen
```

### ステップ2: 依存関係のインストール

```bash
# パッケージをインストール（約500MB、2-5分程度）
npm install

# インストール完了確認
npm list --depth=0
```

**主な依存パッケージ:**
- **Next.js 14.2.3**: Reactフレームワーク
- **Prisma 5.14.0**: ORMとデータベース管理
- **NextAuth.js**: 認証システム
- **Capacitor 6.0.0**: モバイルアプリ化
- **Tailwind CSS**: スタイリング

### ステップ3: ブランチ確認

```bash
# 現在のブランチを確認
git branch

# 開発ブランチに切り替え（必要に応じて）
git checkout claude/game-stats-social-app-011CV5U4ddorE8Feqzz3fqA6
```

---

## ⚙️ 環境変数の設定

### ステップ1: .env.local ファイルの作成

```bash
# テンプレートをコピー
cp .env.example .env.local

# エディタで開く
nano .env.local
# または
code .env.local
```

### ステップ2: 最小限の設定（ローカル開発用）

`.env.local` に以下を設定してください：

```bash
# ===== 必須設定 =====

# データベース（開発用: SQLite）
DATABASE_URL="file:./dev.db"

# NextAuth設定
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here-change-in-production"

# アプリケーションURL
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# API URL（ローカル開発は空文字）
NEXT_PUBLIC_API_URL=""

# CORS許可オリジン
ALLOWED_ORIGINS="http://localhost:3000,capacitor://localhost,ionic://localhost"

# Steam API キー（必須）
STEAM_API_KEY="your-steam-api-key"
```

### ステップ3: NEXTAUTH_SECRET の生成

```bash
# ランダムな秘密鍵を生成
openssl rand -base64 32

# 出力例: kJh3sd8fSDKJH23kjhsdf982734kjhSDKJHsd=
# この値を .env.local の NEXTAUTH_SECRET に設定
```

### ステップ4: Steam API キーの取得

1. [Steam Web API Key](https://steamcommunity.com/dev/apikey) にアクセス
2. Steamアカウントでログイン
3. ドメイン名に `localhost` を入力
4. 利用規約に同意してキーを取得
5. 取得したキーを `.env.local` の `STEAM_API_KEY` に設定

### オプション設定

以下は必要に応じて設定してください：

#### Google OAuth（ソーシャルログイン）

```bash
# Google Cloud Console で取得
# https://console.cloud.google.com/
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

#### Twitter OAuth（ソーシャルログイン）

```bash
# Twitter Developer Portal で取得
# https://developer.twitter.com/
TWITTER_CLIENT_ID="your-twitter-client-id"
TWITTER_CLIENT_SECRET="your-twitter-client-secret"
```

#### Google AdSense（Web版広告）

```bash
# Google AdSense で取得
# https://www.google.com/adsense/
NEXT_PUBLIC_ADSENSE_CLIENT_ID="ca-pub-XXXXXXXXXXXXXXXX"
NEXT_PUBLIC_ADS_TEST_MODE="true"  # テスト用
```

#### AdMob（Android/iOS広告）

```bash
# AdMob Console で取得
# https://apps.admob.com/
NEXT_PUBLIC_ADMOB_APP_ID="ca-app-pub-XXXXX~YYYYY"
NEXT_PUBLIC_ADMOB_NATIVE_ID="ca-app-pub-XXXXX/YYYYYYY1"
NEXT_PUBLIC_ADMOB_REWARD_ID="ca-app-pub-XXXXX/YYYYYYY2"
NEXT_PUBLIC_ADMOB_BANNER_ID="ca-app-pub-XXXXX/YYYYYYY3"
```

---

## 🗄️ データベースのセットアップ

### ローカル開発（SQLite）

```bash
# Prismaクライアントを生成（npm installで自動実行済み）
npx prisma generate

# データベースを作成してマイグレーション実行
npx prisma migrate dev --name init

# 成功メッセージ例:
# ✔ Generated Prisma Client
# ✔ Database synced with Prisma schema
```

### データベースの確認

```bash
# Prisma Studio（GUI）でデータベースを確認
npx prisma studio

# ブラウザで http://localhost:5555 が開く
```

### 初期データの投入（オプション）

```bash
# Prisma Seedスクリプトがある場合
npx prisma db seed

# または手動でテストデータ作成
# Prisma Studioから直接作成できます
```

### 本番環境（PostgreSQL）

本番環境では PostgreSQL を使用します：

```bash
# PostgreSQLをインストール（Ubuntu/Debian）
sudo apt update
sudo apt install postgresql postgresql-contrib

# データベースとユーザーを作成
sudo -u postgres psql

# PostgreSQL内で実行:
CREATE DATABASE gamestats_db;
CREATE USER gamestats_user WITH ENCRYPTED PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE gamestats_db TO gamestats_user;
\q

# .env.local を更新
DATABASE_URL="postgresql://gamestats_user:your_password@localhost:5432/gamestats_db"

# マイグレーション実行
npx prisma migrate deploy
```

---

## 🏃 開発サーバーの起動

### 基本的な起動方法

```bash
# 開発サーバーを起動
npm run dev

# 出力例:
# ▲ Next.js 14.2.3
# - Local:        http://localhost:3000
# - Environments: .env.local
# ✓ Ready in 3.2s
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開いて確認してください。

### 開発サーバーの特徴

- **Hot Reload**: コード変更が即座に反映
- **エラー表示**: コンパイルエラーやランタイムエラーをブラウザに表示
- **APIルート**: `/api/*` エンドポイントも同時に起動
- **データベース**: SQLite（`dev.db`）を使用

### ポート変更

```bash
# 別のポートで起動（例: 3001）
npm run dev -- -p 3001

# または環境変数で指定
PORT=3001 npm run dev
```

### デバッグモード

```bash
# Node.jsのデバッガーを有効化
NODE_OPTIONS='--inspect' npm run dev

# Chrome DevToolsで chrome://inspect からデバッグ可能
```

---

## 🔨 ビルド手順

このプロジェクトは3つの異なるビルドターゲットをサポートしています。

### 1. Web版ビルド（Cloudflare Pages用）

```bash
# Web用の静的ファイルをビルド
npm run build:web

# 出力先: out-web/
# 内容: 完全に静的なHTML/CSS/JSファイル
```

**特徴:**
- ✅ 静的HTMLファイル（`output: 'export'`）
- ✅ SPA（Single Page Application）モード
- ✅ Cloudflare Pagesに直接デプロイ可能
- ❌ APIサーバー機能なし（別途APIサーバーが必要）

**確認方法:**

```bash
# ビルド成果物を確認
ls -lh out-web/

# ローカルサーバーで確認
cd out-web
npx serve
# http://localhost:3000 で確認
```

### 2. Native版ビルド（Android/iOS APK用）

```bash
# Native用の静的ファイルをビルド
npm run build:native

# 出力先: out-native/
# 内容: モバイルアプリ用の静的ファイル
```

**特徴:**
- ✅ Android/iOS向けのレイアウト（ボトムナビゲーション）
- ✅ CapacitorでネイティブAPIにアクセス可能
- ✅ APK/IPAに梱包される

**次のステップ:**

```bash
# Androidにビルド
npm run android:build

# iOSにビルド（macOSのみ）
npm run ios:build
```

### 3. API版ビルド（自宅サーバー用）

```bash
# APIサーバー用にビルド
npm run build:api

# 出力先: .next/
# 内容: Server-Side Rendering + APIルート
```

**特徴:**
- ✅ 動的ルート（`[id]`, `[slug]`）対応
- ✅ APIエンドポイント（`/api/*`）が動作
- ✅ PostgreSQLと連携
- ✅ Server-Side Rendering（SSR）

**起動方法:**

```bash
# 本番モードで起動
npm run start

# または特定ポートで起動
npm run start:api  # ポート3001で起動
```

### 全てビルド

```bash
# 3つのターゲットを一度にビルド
npm run build:all

# 実行内容:
# 1. npm run build:web      → out-web/
# 2. npm run build:native   → out-native/
# 3. npm run build:api      → .next/
```

---

## 📱 Android/iOS開発環境

### Android開発環境のセットアップ

#### ステップ1: Android Studioのインストール

1. [Android Studio](https://developer.android.com/studio) をダウンロード
2. インストーラーを実行
3. 初回起動時に以下をインストール:
   - Android SDK
   - Android SDK Platform（API 33以上推奨）
   - Android Virtual Device（エミュレータ）

#### ステップ2: 環境変数の設定

**Windows:**

```powershell
# システム環境変数に追加
ANDROID_HOME=C:\Users\YourName\AppData\Local\Android\Sdk
Path=%Path%;%ANDROID_HOME%\platform-tools;%ANDROID_HOME%\tools
```

**macOS/Linux:**

```bash
# ~/.bashrc または ~/.zshrc に追加
export ANDROID_HOME=$HOME/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/platform-tools
export PATH=$PATH:$ANDROID_HOME/tools
```

#### ステップ3: Capacitorプロジェクトの初期化

```bash
# Androidプラットフォームを追加（初回のみ）
npm run android:init

# 出力先: android/
```

#### ステップ4: Android Studioでプロジェクトを開く

```bash
# Native版をビルド
npm run build:native

# Capacitorと同期
npm run android:sync

# Android Studioを開く
npm run android:open
```

#### ステップ5: エミュレータまたは実機で実行

**Android Studio内で:**

1. **デバイスを選択**
   - エミュレータ: `Pixel 5 API 33` など
   - 実機: USB接続してUSBデバッグを有効化

2. **実行ボタンをクリック**
   - 緑色の▶ボタン
   - またはメニュー: Run → Run 'app'

3. **初回ビルド**
   - Gradleビルドに3-10分程度
   - APKが生成されてインストールされる

### iOS開発環境のセットアップ（macOSのみ）

#### ステップ1: Xcodeのインストール

```bash
# App StoreからXcodeをインストール
# または以下のコマンドでCommand Line Toolsをインストール
xcode-select --install
```

#### ステップ2: CocoaPodsのインストール

```bash
# CocoaPods（iOSの依存関係管理ツール）
sudo gem install cocoapods

# バージョン確認
pod --version
```

#### ステップ3: Capacitorプロジェクトの初期化

```bash
# iOSプラットフォームを追加（初回のみ）
npm run ios:init

# 出力先: ios/
```

#### ステップ4: Xcodeでプロジェクトを開く

```bash
# Native版をビルド
npm run build:native

# Capacitorと同期
npm run ios:sync

# Xcodeを開く
npm run ios:open
```

#### ステップ5: シミュレータまたは実機で実行

**Xcode内で:**

1. **デバイスを選択**
   - シミュレータ: `iPhone 14 Pro` など
   - 実機: Apple Developer アカウントが必要

2. **実行ボタンをクリック**
   - ▶ボタン
   - またはショートカット: Cmd + R

3. **Signing設定（実機の場合）**
   - Team: Apple Developer アカウントを選択
   - Bundle Identifier: `com.yourcompany.gamestats` など

### Capacitor Live Reload（開発効率化）

リアルタイムで変更を反映しながら開発できます。

```bash
# 1. 開発サーバーを起動
npm run dev

# 2. あなたのローカルIPアドレスを確認
# Windows:
ipconfig
# macOS/Linux:
ifconfig | grep inet

# 3. capacitor.config.ts を編集
# server: {
#   url: 'http://192.168.1.100:3000',  # あなたのIPアドレス
#   cleartext: true
# }

# 4. Androidで起動
npx cap run android

# または iOSで起動
npx cap run ios
```

**メリット:**
- ✅ コード変更が即座にアプリに反映
- ✅ ビルドとインストールの手間が不要
- ✅ デバッグがしやすい

---

## 📱 UIを確認する方法

### 1. ローカル開発サーバー（Web版）

最も簡単な方法です。ブラウザで確認できます。

```bash
# 開発サーバー起動
npm run dev

# ブラウザでアクセス
# http://localhost:3000
```

**確認できるUI:**
- Web版レイアウト（デスクトップ・モバイル両対応）
- 全ての機能（投稿、ゲーム検索、プロフィール等）
- リアルタイム更新（Hot Reload）

**特徴:**
- コード変更が即座に反映
- APIとフロントエンドが同時に動作
- データベース（SQLite）を使用

---

### 2. 静的ビルド確認（Web版 - Cloudflare Pages）

本番環境と同じ静的ファイルを確認できます。

```bash
# Web版ビルド
npm run build:web

# ビルド成果物を確認
ls -la out-web/

# ローカルサーバーで確認（方法1: Node.js）
cd out-web
npx serve

# または（方法2: Python）
cd out-web
python3 -m http.server 8080

# ブラウザでアクセス
# http://localhost:3000 （serve使用時）
# http://localhost:8080 （Python使用時）
```

**注意点:**
- APIは動作しません（別途APIサーバーが必要）
- `NEXT_PUBLIC_API_URL` を設定してAPIサーバーを指定する必要があります

---

### 3. Android版UI確認

Androidエミュレータまたは実機で確認できます。

#### 方法A: Android Studio（推奨）

```bash
# Native版ビルド
npm run build:native

# Android Studioを開く
npm run android:open

# Android Studio内で:
# 1. エミュレータを起動（または実機を接続）
# 2. "Run" ボタンをクリック
```

**確認できるUI:**
- ネイティブアプリレイアウト
- シンプルヘッダー + ボトムタブナビゲーション
- モバイル最適化されたUI

#### 方法B: Capacitor Live Reload（開発中）

リアルタイム更新しながら開発できます。

```bash
# 開発サーバー起動
npm run dev

# capacitor.config.tsを編集
# server.url を 'http://192.168.x.x:3000' に設定
# （あなたのローカルIPアドレス）

# Androidで起動
npx cap run android
```

**メリット:**
- コード変更がリアルタイムで反映
- 開発サーバーに直接接続

---

### 4. iOS版UI確認

Xcodeが必要です（macOSのみ）。

```bash
# Native版ビルド
npm run build:native

# Xcodeを開く
npm run ios:open

# Xcode内で:
# 1. シミュレータを選択
# 2. "Run" ボタンをクリック
```

---

### 5. プラットフォーム別UIの違いを確認

コードで以下を変更して違いを確認できます：

```typescript
// lib/platform.ts で強制的にプラットフォームを変更
export const getPlatform = () => {
  // 'android' | 'ios' | 'web' のいずれかを返す
  return 'android'; // テスト用に固定
};
```

**確認できる違い:**
- **Web版**: フルヘッダー + サイドバー（デスクトップ）
- **Android/iOS版**: シンプルヘッダー + ボトムタブ
- **広告表示**: Web = AdSense、Android/iOS = AdMob

---

### 6. レスポンシブデザインの確認

ブラウザの開発者ツールで確認できます。

```bash
# 開発サーバー起動
npm run dev

# ブラウザで開いた後:
# 1. F12キーで開発者ツールを開く
# 2. デバイスツールバーをクリック（Ctrl+Shift+M）
# 3. 様々な画面サイズを選択
```

**確認すべきデバイス:**
- iPhone 12/13 Pro (390x844)
- iPad Pro (1024x1366)
- Desktop (1920x1080)
- Galaxy S20 (360x800)

---

## 🚀 本番環境へのデプロイ

### アーキテクチャ概要

このプロジェクトは以下の構成で動作します：

```
┌─────────────────────────────────────────┐
│  Cloudflare Pages                       │
│  (Web静的ファイル - out-web/)           │
│  https://yourdomain.pages.dev           │
└──────────────┬──────────────────────────┘
               │ API呼び出し
               ↓
┌──────────────────────────────────────────┐
│  Cloudflare Tunnel                       │
│  (SSL終端 + DDoS保護)                    │
│  https://api.yourdomain.com              │
└──────────────┬───────────────────────────┘
               │
               ↓
┌──────────────────────────────────────────┐
│  自宅APIサーバー                          │
│  Next.js API Routes + PostgreSQL         │
│  ポート3001                               │
└──────────────────────────────────────────┘

┌──────────────────────────────────────────┐
│  モバイルアプリ（Android/iOS）            │
│  APK/IPA (out-native/)                   │
│  Google Play Store / App Store           │
└──────────────────────────────────────────┘
```

### ステップ1: 自宅APIサーバーのセットアップ

#### 1-1. サーバー環境の準備

```bash
# Ubuntu Server 22.04 LTS 推奨

# Node.jsをインストール（Node 18.x）
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# PostgreSQLをインストール
sudo apt install -y postgresql postgresql-contrib

# PM2（プロセス管理ツール）をインストール
sudo npm install -g pm2
```

#### 1-2. データベースのセットアップ

```bash
# PostgreSQLに接続
sudo -u postgres psql

# データベースとユーザーを作成
CREATE DATABASE gamestats_db;
CREATE USER gamestats_user WITH ENCRYPTED PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE gamestats_db TO gamestats_user;
\q
```

#### 1-3. プロジェクトのデプロイ

```bash
# リポジトリをクローン
cd /home/your-user/
git clone https://github.com/birdrock926/suisen.git
cd suisen

# 依存関係をインストール
npm install

# 環境変数を設定
nano .env.local
```

**.env.local（本番環境用）:**

```bash
# データベース
DATABASE_URL="postgresql://gamestats_user:your_secure_password@localhost:5432/gamestats_db"

# NextAuth
NEXTAUTH_URL="https://api.yourdomain.com"
NEXTAUTH_SECRET="your-production-secret-key"

# アプリケーションURL
NEXT_PUBLIC_APP_URL="https://yourdomain.pages.dev"

# API URL（Cloudflare Tunnel経由）
NEXT_PUBLIC_API_URL="https://api.yourdomain.com"

# CORS許可オリジン
ALLOWED_ORIGINS="https://yourdomain.pages.dev,https://yourdomain.com,capacitor://localhost,ionic://localhost"

# Steam API キー
STEAM_API_KEY="your-steam-api-key"
```

```bash
# Prismaマイグレーション実行
npx prisma migrate deploy

# APIサーバーをビルド
npm run build:api

# PM2でプロセス起動
pm2 start npm --name "gamestats-api" -- run start:api
pm2 save
pm2 startup
```

#### 1-4. Cloudflare Tunnelのセットアップ

```bash
# Cloudflaredをインストール
wget https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64.deb
sudo dpkg -i cloudflared-linux-amd64.deb

# Cloudflareアカウントでログイン
cloudflared tunnel login

# トンネル作成
cloudflared tunnel create gamestats-api

# 設定ファイルを作成
nano ~/.cloudflared/config.yml
```

**config.yml:**

```yaml
tunnel: <your-tunnel-id>
credentials-file: /home/your-user/.cloudflared/<tunnel-id>.json

ingress:
  - hostname: api.yourdomain.com
    service: http://localhost:3001
  - service: http_status:404
```

```bash
# DNS設定
cloudflared tunnel route dns gamestats-api api.yourdomain.com

# トンネルをサービスとして起動
sudo cloudflared service install
sudo systemctl start cloudflared
sudo systemctl enable cloudflared

# 状態確認
sudo systemctl status cloudflared
```

### ステップ2: Cloudflare Pagesへのデプロイ

#### 2-1. Web版をビルド

```bash
# ローカルでビルド
npm run build:web

# 出力先: out-web/
```

#### 2-2. Cloudflare Pagesにデプロイ

**方法A: GitHubから自動デプロイ（推奨）**

1. [Cloudflare Dashboard](https://dash.cloudflare.com/) にログイン
2. **Pages** → **Create a project** をクリック
3. **Connect to Git** → GitHubリポジトリを選択
4. **Build settings**:
   - **Build command**: `npm run build:web`
   - **Build output directory**: `out-web`
   - **Environment variables**: `.env.local` の内容を設定
5. **Save and Deploy** をクリック

**方法B: Wrangler CLIでデプロイ**

```bash
# Wranglerをインストール
npm install -g wrangler

# Cloudflareにログイン
wrangler login

# デプロイ
wrangler pages publish out-web --project-name=gamestats
```

#### 2-3. カスタムドメインの設定（オプション）

1. Cloudflare Dashboard → **Pages** → プロジェクト選択
2. **Custom domains** → **Set up a custom domain**
3. ドメインを入力: `yourdomain.com`
4. DNS設定を確認して完了

### ステップ3: モバイルアプリのデプロイ

#### Android（Google Play Store）

```bash
# 1. Native版ビルド
npm run build:native

# 2. Android Studioを開く
npm run android:open

# 3. Android Studio内で:
# - Build → Generate Signed Bundle / APK
# - Select Android App Bundle（推奨）
# - Create new keystore（初回のみ）
# - Release ビルドを選択
# - APKまたはAABを生成

# 4. Google Play Consoleにアップロード
# https://play.google.com/console
# - アプリを作成
# - 内部テスト/クローズドテスト/本番リリース
# - AABファイルをアップロード
```

#### iOS（App Store）

```bash
# 1. Native版ビルド
npm run build:native

# 2. Xcodeを開く
npm run ios:open

# 3. Xcode内で:
# - Product → Archive
# - Distribute App
# - App Store Connect を選択
# - Upload

# 4. App Store Connectで公開設定
# https://appstoreconnect.apple.com/
# - TestFlight でテスト配布
# - 審査申請
```

---

## 💾 必要なストレージ容量

### 開発環境

| 項目 | 容量 | 説明 |
|------|------|------|
| **ソースコード** | ~50 MB | TypeScript/React/Next.jsコード |
| **node_modules/** | ~500 MB | 依存パッケージ（535個） |
| **データベース（SQLite）** | ~10 MB | 開発用データ（小規模） |
| **ビルドキャッシュ** | ~200 MB | .next/キャッシュ |
| **合計** | **~760 MB** | 最小構成 |

### 本番環境（自宅サーバー）

| 項目 | 容量 | 説明 |
|------|------|------|
| **ソースコード** | ~50 MB | - |
| **node_modules/** | ~500 MB | - |
| **ビルド成果物（.next/）** | ~150 MB | APIサーバー用 |
| **PostgreSQL（DB）** | ~100 MB | 初期状態 |
| **PostgreSQL（成長後）** | ~1-5 GB | 10万投稿、100万ユーザー想定 |
| **ゲームキャッシュ** | ~50 MB | Steam APIキャッシュ |
| **画像キャッシュ** | ~500 MB | ユーザーアップロード画像 |
| **ログファイル** | ~100 MB | PM2ログ |
| **合計（初期）** | **~1.5 GB** | - |
| **合計（成長後）** | **~2.5-6.5 GB** | トラフィック次第 |

### 静的ビルド成果物

| 項目 | 容量 | 説明 |
|------|------|------|
| **out-web/** | ~30 MB | Cloudflare Pages用 |
| **out-native/** | ~30 MB | Android/iOS APK用 |

### Android/iOSアプリ（エンドユーザー）

| 項目 | 容量 | 説明 |
|------|------|------|
| **APK（Android）** | ~10-15 MB | 配布用 |
| **IPA（iOS）** | ~15-20 MB | 配布用 |
| **インストール後** | ~30-40 MB | ユーザー端末 |

---

## 📊 推奨環境

### 開発PC

| 項目 | 推奨 | 最小 |
|------|------|------|
| **RAM** | 16 GB | 8 GB |
| **CPU** | 4コア以上 | 2コア |
| **ストレージ** | 10 GB空き | 5 GB空き |
| **OS** | Windows 10/11, macOS 11+, Ubuntu 20.04+ | - |

### 自宅APIサーバー（本番）

| 項目 | 推奨 | 最小 |
|------|------|------|
| **RAM** | 8 GB | 4 GB |
| **CPU** | 4コア（Intel N100等） | 2コア |
| **ストレージ** | 50 GB SSD | 20 GB SSD |
| **ネットワーク** | 100 Mbps以上 | 50 Mbps以上 |
| **OS** | Ubuntu Server 22.04 LTS | Ubuntu 20.04+ |

### トラフィック別の必要容量（月間）

| 月間アクセス | DB容量 | 画像容量 | 合計 | 通信量 |
|------------|--------|---------|------|--------|
| **~1万** | ~100 MB | ~50 MB | ~150 MB | ~5 GB |
| **~10万** | ~500 MB | ~200 MB | ~700 MB | ~25 GB |
| **~50万** | ~2 GB | ~1 GB | ~3 GB | ~50 GB |
| **~100万** | ~5 GB | ~3 GB | ~8 GB | ~100 GB |

---

## 🔧 容量を節約する方法

### 1. データベースのクリーンアップ

```bash
# 古いセッションを削除
npm run clear-sessions

# 30日以上古いキャッシュを削除
# prismaスクリプトで定期実行
```

### 2. 画像の最適化

```bash
# Sharp（自動で最適化済み）
# next.config.js で unoptimized: false に設定
```

### 3. ログのローテーション

```bash
# PM2ログローテーション設定
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
```

### 4. ビルド成果物の削除

```bash
# 不要なビルドファイルを削除
rm -rf .next out-web out-native node_modules/.cache
```

---

## 🚀 パフォーマンス最適化

### 開発環境

- **SSDを使用**: ビルド速度が3-5倍向上
- **node_modules削除後の再インストール**: 定期的に実行
- **Incremental Static Regeneration（ISR）**: 使用していない（完全静的）

### 本番環境

- **PostgreSQLインデックス**: 自動で最適化済み
- **ゲームキャッシュ**: 5分間有効（CACHE_DURATION_SECONDS）
- **Cloudflare Pages CDN**: 自動キャッシュ（世界中に配信）

---

## 🛠️ トラブルシューティング

### 容量不足エラー

```bash
# ディスク使用量確認
df -h

# node_modules削除
rm -rf node_modules
npm install

# ビルドキャッシュ削除
rm -rf .next out-web out-native
```

### メモリ不足エラー

```bash
# Node.jsのメモリ上限を増やす
export NODE_OPTIONS="--max-old-space-size=4096"
npm run build
```

### ビルドエラー

```bash
# キャッシュをクリア
rm -rf .next node_modules/.cache

# 再インストール
npm clean-install
```

### Prismaエラー

```bash
# Prismaクライアントを再生成
npx prisma generate

# マイグレーションをリセット（開発環境のみ）
npx prisma migrate reset

# 本番環境: マイグレーションを再実行
npx prisma migrate deploy
```

### Androidビルドエラー

```bash
# Gradleキャッシュをクリア
cd android
./gradlew clean

# Capacitorを再同期
cd ..
npx cap sync android
```

### iOSビルドエラー

```bash
# CocoaPodsキャッシュをクリア
cd ios/App
pod deintegrate
pod install

# Capacitorを再同期
cd ../..
npx cap sync ios
```

### APIサーバー接続エラー

```bash
# APIサーバーが起動しているか確認
pm2 status

# ログを確認
pm2 logs gamestats-api

# Cloudflare Tunnelの状態確認
sudo systemctl status cloudflared

# ファイアウォール確認（ポート3001）
sudo ufw status
```

### 環境変数が反映されない

```bash
# 開発サーバーを再起動
# Ctrl+C で停止 → npm run dev で再起動

# ビルドキャッシュをクリア
rm -rf .next

# ブラウザのキャッシュをクリア
# Chrome: Ctrl+Shift+Delete
```

---

## 📝 まとめ

### 開発に必要な容量
- **最小**: 5 GB（node_modules込み）
- **推奨**: 10 GB（ビルド成果物含む）

### 本番運用に必要な容量（自宅サーバー）
- **初期**: 1.5 GB
- **成長後**: 2.5-6.5 GB（トラフィック次第）

### エンドユーザー（アプリインストール）
- **Android/iOS**: 30-40 MB

---

## 📚 関連ドキュメント

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Capacitor Documentation](https://capacitorjs.com/docs)
- [Cloudflare Pages Documentation](https://developers.cloudflare.com/pages)
- [Cloudflare Tunnel Documentation](https://developers.cloudflare.com/cloudflare-one/connections/connect-apps)

---

以上で、GameStatsプロジェクトの完全なセットアップガイドは完了です。
