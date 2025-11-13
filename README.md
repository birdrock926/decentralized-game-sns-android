# GameStats - ゲーム統計＆ソーシャルプラットフォーム

Steam、Itch.ioのゲーム同接数をリアルタイムで検索し、ゲームの推薦を共有できるソーシャルプラットフォームです。

## 🚀 クイックスタート

### 推奨構成: 自宅サーバー + Cloudflare

**🏠 本番デプロイガイド:** [`HOME_SERVER_SETUP.md`](./HOME_SERVER_SETUP.md)
→ **月額¥150～¥200**（電気代のみ）で本格運用！固定IP・ポート開放不要、即座に開始可能

**構成:**
- **Cloudflare Pages**: 静的ファイル配信（HTML/CSS/JS）
- **Cloudflare Tunnel**: SSL、DDoS保護
- **自宅サーバー**: APIのみ（Next.js API Routes + PostgreSQL）

**対応規模:** 月間30～50万アクセス（Intel N100ミニPCの場合）

---

**❗ トラブルシューティング:** [`docs/TROUBLESHOOTING.md`](./docs/TROUBLESHOOTING.md)

**📱 Androidアプリ化:** [`docs/ANDROID_APP_GUIDE.md`](./docs/ANDROID_APP_GUIDE.md)

---

## 主な機能

### ユーザー向け機能
- 🎮 **ゲーム検索**: Steam、Itch.ioのゲームを検索
- 📊 **リアルタイム統計**: ゲームの同接数、ピーク数を表示
- 💬 **投稿機能**: お気に入りのゲームを投稿・共有
- ❤️ **いいね機能**: 他のユーザーの投稿を評価
- 🚩 **通報機能**: 不適切な投稿を通報
- 🔔 **通知システム**: いいねや運営からの通知を受け取る
- 🐦 **Twitter共有**: 投稿をスクショしてTwitterに共有
- ⭐ **評価システム**: ゲームに5段階評価を付与

### 管理者向け機能
- 👮 **投稿管理**: すべての投稿を確認・削除
- 🚫 **ユーザーBAN**: 悪質なユーザーをBANまたは解除
- 📋 **通報管理**: ユーザーからの通報を確認・処理
- 📢 **通知送信**: 全ユーザーに運営からの通知を送信

### プレミアム機能
- 👑 **サブスクリプション**: 月額/年額プラン
- 🚫 **広告非表示**: プレミアム会員は広告なし
- 🎨 **カスタムカラー**: レビューの色をカスタマイズ
- ⭐ **限定バッジ**: プレミアム会員限定バッジ
- 📋 **ウィッシュリスト無制限**: お気に入りゲームを無制限登録

### 技術的特徴
- ⚡ **キャッシュ機能**: ゲーム情報を一定期間キャッシュしてAPI使用量を削減
- 🎨 **モダンUI**: Framer Motionによる滑らかなアニメーション
- 📱 **プラットフォーム別UI**: Android/iOSとWeb版で最適化されたレイアウト
- 💰 **収益化対応**: AdMob（Android）、AdSense（Web）、サブスクリプション
- 🔐 **OAuth認証**: Google、Twitter認証対応
- 🎯 **型安全**: TypeScript + Zod による完全な型安全性
- 🌐 **完全分離構成**: 静的ファイル（Cloudflare Pages/APK）+ APIサーバー

## 技術スタック

- **フロントエンド**:
  - Next.js 14 (App Router)
  - React 18
  - TypeScript
  - Tailwind CSS
  - Framer Motion
  - React Query (TanStack Query)

- **バックエンド**:
  - Next.js API Routes
  - Prisma ORM
  - SQLite (開発環境)

- **認証**:
  - NextAuth.js
  - Google OAuth
  - Twitter OAuth

- **外部API**:
  - Steam Web API
  - Itch.io API

## セットアップ

### 必要な環境
- Node.js 18以上
- npm または yarn

### インストール手順

1. **リポジトリのクローン**
```bash
git clone <repository-url>
cd suisen
```

2. **依存関係のインストール**
```bash
npm install
```

3. **環境変数の設定**

`.env.example`を`.env`にコピーして、必要な値を設定します：

```bash
cp .env.example .env
```

`.env`ファイルを編集：
```env
# Database
DATABASE_URL="file:./dev.db"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here-change-in-production"

# Google OAuth (https://console.cloud.google.com/)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# Twitter OAuth (https://developer.twitter.com/)
TWITTER_CLIENT_ID="your-twitter-client-id"
TWITTER_CLIENT_SECRET="your-twitter-client-secret"

# Steam API (https://steamcommunity.com/dev/apikey)
STEAM_API_KEY="your-steam-api-key"

# Admin emails (comma separated)
ADMIN_EMAILS="admin@example.com"

# Cache settings
CACHE_DURATION_SECONDS="300"
```

4. **データベースのセットアップ**
```bash
npx prisma generate
npx prisma db push
```

5. **開発サーバーの起動**
```bash
npm run dev
```

アプリケーションは `http://localhost:3000` で起動します。

## OAuth設定ガイド

### Google OAuth
1. [Google Cloud Console](https://console.cloud.google.com/)にアクセス
2. 新しいプロジェクトを作成
3. 「APIとサービス」→「認証情報」
4. 「OAuth 2.0クライアントID」を作成
5. 承認済みのリダイレクトURIに `http://localhost:3000/api/auth/callback/google` を追加
6. クライアントIDとシークレットを`.env`に設定

### Twitter OAuth
1. [Twitter Developer Portal](https://developer.twitter.com/)にアクセス
2. アプリを作成
3. OAuth 2.0設定で `http://localhost:3000/api/auth/callback/twitter` をコールバックURLに追加
4. Client IDとClient Secretを`.env`に設定

### Steam API
1. [Steam API Key](https://steamcommunity.com/dev/apikey)にアクセス
2. APIキーを取得
3. `.env`に設定

## プロジェクト構成

```
suisen/
├── app/                    # Next.js App Router
│   ├── admin/             # 管理画面
│   ├── api/               # APIエンドポイント
│   ├── auth/              # 認証ページ
│   ├── games/             # ゲーム関連ページ
│   ├── posts/             # 投稿関連ページ
│   ├── layout.tsx         # ルートレイアウト
│   ├── page.tsx           # ホームページ
│   └── providers.tsx      # Providerラッパー
├── components/            # Reactコンポーネント
│   ├── layout/           # レイアウトコンポーネント
│   ├── posts/            # 投稿関連コンポーネント
│   └── ui/               # UIコンポーネント
├── lib/                   # ユーティリティとヘルパー
│   ├── auth.ts           # NextAuth設定
│   ├── game-api.ts       # ゲームAPI統合
│   ├── prisma.ts         # Prismaクライアント
│   └── utils.ts          # ユーティリティ関数
├── prisma/               # Prismaスキーマ
│   └── schema.prisma     # データベーススキーマ
├── types/                # TypeScript型定義
└── public/               # 静的ファイル
```

## データベーススキーマ

主要なモデル：
- **User**: ユーザー情報、認証、BAN状態
- **Post**: ゲーム投稿、評価
- **Like**: いいね
- **Report**: 通報
- **Notification**: 通知
- **GameCache**: ゲーム情報キャッシュ
- **Follow**: フォロー関係

## 📚 ドキュメント

| ドキュメント | 説明 |
|------------|------|
| [`HOME_SERVER_SETUP.md`](HOME_SERVER_SETUP.md) | **自宅サーバー + Cloudflare デプロイガイド** ⭐推奨⭐ |
| [`agents.md`](agents.md) | プロジェクト全体の技術詳細・アーキテクチャ |
| [`docs/ANDROID_APP_GUIDE.md`](docs/ANDROID_APP_GUIDE.md) | Androidアプリ化ガイド |
| [`docs/OPERATIONAL_GUIDE.md`](docs/OPERATIONAL_GUIDE.md) | 運営・保守ガイド |
| [`docs/TROUBLESHOOTING.md`](docs/TROUBLESHOOTING.md) | トラブルシューティング |
| [`docs/BOTTLENECK_ANALYSIS.md`](docs/BOTTLENECK_ANALYSIS.md) | パフォーマンスボトルネック分析 |
| [`docs/SCALING_STRATEGY.md`](docs/SCALING_STRATEGY.md) | スケーリング戦略 |
| [`docs/CLIENT_SIDE_OPTIMIZATION.md`](docs/CLIENT_SIDE_OPTIMIZATION.md) | クライアント側最適化 |
| [`docs/AD_INTEGRATION.md`](docs/AD_INTEGRATION.md) | AdMob広告統合ガイド |

## 本番環境デプロイ

### 推奨構成: 自宅サーバー + Cloudflare

**アーキテクチャ:**
```
[クライアント/Androidアプリ]
        ↓
[Cloudflare Pages] ← 静的ファイル（HTML/CSS/JS）
        ↓
[Cloudflare Tunnel] ← SSL、DDoS保護
        ↓
[自宅サーバー] ← APIのみ（PostgreSQL）
```

**推奨ハードウェア:**
- **Intel N100 ミニPC**（¥25,000）: 月間30～50万アクセス対応
- **中古ノートPC**（¥40,000）: 月間50～100万アクセス対応
- **Raspberry Pi 5**（¥15,000）: 月間10～30万アクセス対応

**月額コスト:**
- 電気代: **¥150～¥200**（Intel N100の場合）
- 通信量: 約50GB/月（月間50万アクセス）
- 家庭用光回線で余裕で対応可能 ✅

**通信量が激減する理由:**
- 静的ファイル: Cloudflare Pages/APK梱包（自宅サーバー不使用）
- ゲーム画像: Steam/Itch.io APIから直接取得
- 自宅サーバー: APIのみ通信（JSON）

**セットアップ時間:** 約40～50分

**詳細ガイド**: [`HOME_SERVER_SETUP.md`](./HOME_SERVER_SETUP.md) を参照

## Androidアプリ

このプロジェクトは **Capacitor** を使ってAndroid/iOSアプリ化されています。

**ビルド方法:**
```bash
# Androidアプリとしてビルド
npm run android:build

# Android Studioで開く
npm run android:open
```

**特徴:**
- Webビューベースでネイティブアプリとして動作
- 静的ファイルはAPKに梱包（オフライン動作可能）
- APIのみ自宅サーバーと通信（通信量激減）

**詳細**: [`docs/ANDROID_APP_GUIDE.md`](./docs/ANDROID_APP_GUIDE.md)

## ライセンス

MIT License

## 貢献

プルリクエストを歓迎します！大きな変更の場合は、まずissueを開いて変更内容を議論してください。

## サポート

問題が発生した場合は、GitHubのissueを作成してください。