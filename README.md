# GameStats - ゲーム統計＆ソーシャルプラットフォーム

Steam、Itch.ioのゲーム同接数をリアルタイムで検索し、ゲームの推薦を共有できるソーシャルプラットフォームです。

## 🚀 クイックスタート

### デプロイ方法を選ぶ

**🏠 自宅サーバー + Cloudflare Tunnel（最推奨）:** [`HOME_SERVER_SETUP.md`](./HOME_SERVER_SETUP.md)
→ **ほぼ無料**（電気代のみ）でアプリをデプロイ！固定IP・ポート開放不要、即座に開始可能

**🆓 OCI無料枠デプロイガイド:** [`OCI_FREE_TIER_SETUP.md`](./OCI_FREE_TIER_SETUP.md)
→ **完全無料**でクラウドデプロイ！月額 $0 で運用可能（※取得難易度高）

**📖 ローカル開発・その他デプロイ:** [`SETUP_GUIDE.md`](./SETUP_GUIDE.md)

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

### 技術的特徴
- ⚡ **キャッシュ機能**: ゲーム情報を一定期間キャッシュしてAPI使用量を削減
- 🎨 **モダンUI**: Framer Motionによる滑らかなアニメーション
- 📱 **レスポンシブ**: モバイル・タブレット・デスクトップ対応
- 🔐 **OAuth認証**: Google、Twitter認証対応
- 🎯 **型安全**: TypeScript + Zod による完全な型安全性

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
| [`agents.md`](agents.md) | プロジェクト全体の技術詳細・アーキテクチャ |
| [`HOME_SERVER_SETUP.md`](HOME_SERVER_SETUP.md) | 自宅サーバー + Cloudflare Tunnel デプロイガイド ⭐NEW⭐ |
| [`docs/SETUP.md`](docs/SETUP.md) | 初心者向け完全セットアップガイド |
| [`docs/OPERATIONAL_GUIDE.md`](docs/OPERATIONAL_GUIDE.md) | 運営・保守ガイド |
| [`docs/OCI_DEPLOYMENT.md`](docs/OCI_DEPLOYMENT.md) | OCI無料枠デプロイガイド |
| [`docs/BOTTLENECK_ANALYSIS.md`](docs/BOTTLENECK_ANALYSIS.md) | パフォーマンスボトルネック詳細分析 |
| [`docs/SCALING_STRATEGY.md`](docs/SCALING_STRATEGY.md) | サーバー側スケーリング戦略 |
| [`docs/CLIENT_SIDE_OPTIMIZATION.md`](docs/CLIENT_SIDE_OPTIMIZATION.md) | クライアント側最適化でさらに3倍拡大 |
| [`docs/AD_INTEGRATION.md`](docs/AD_INTEGRATION.md) | AdMob広告統合ガイド |

## 本番環境デプロイ

### 自宅サーバー + Cloudflare Tunnel ⭐最推奨⭐

**ほぼ無料で即座に開始可能！**

**提供リソース:**
- ✅ 自宅PC（例: i7 4コア8スレッド、RAM 16GB）
- ✅ PostgreSQL（ローカル、容量無制限）
- ✅ Cloudflare Tunnel（固定IP・ポート開放不要）
- ✅ SSL自動（Cloudflare提供）
- ✅ DDoS保護標準装備
- 💰 **月額コスト: ¥500～¥1,000**（電気代のみ）

**対応規模（i7 4C/8T、RAM 16GBの場合）:**
- 月間ユーザー: 5,000～50,000人
- 同時ユーザー: 500～5,000人
- **OCIの無料枠と同等以上の性能！**

**メリット:**
- ✅ **即座に開始可能**（OCIの容量不足問題なし）
- ✅ 固定IP不要、ポート開放不要
- ✅ 高スペック活用可能
- ✅ 容量・帯域幅無制限

**デプロイ手順:**
1. Ubuntu/Linuxサーバー準備
2. PostgreSQL、Node.js、PM2インストール
3. アプリケーションビルド
4. Cloudflare Tunnelセットアップ
5. ドメイン設定、SSL自動取得

**詳細ガイド**: [`HOME_SERVER_SETUP.md`](./HOME_SERVER_SETUP.md) を参照

---

### Oracle Cloud Infrastructure (OCI) 無料枠

**完全無料で運営可能！**（※取得難易度高）

**提供リソース (Always Free):**
- ✅ Ampere A1 Compute: 4 OCPUs, 24 GB RAM
- ✅ Autonomous Database: 1 OCPU, 20 GB
- ✅ Block Storage: 200 GB
- ✅ 帯域幅: 10 TB/月
- 💰 **月額コスト: ¥0**

**対応規模:**

| 最適化 | 月間ユーザー | 同時ユーザー | コスト |
|--------|------------|------------|--------|
| 基本 | 2,000人 | 200-300人 | ¥0 |
| +サーバーキャッシュ | 5,000人 | 800-1,500人 | ¥0 |
| **+クライアント最適化** ⭐NEW⭐ | **15,000人** | **3,000-5,000人** | **¥0** |
| +Redis | **25,000人** | **8,000-10,000人** | **¥0** |

**ボトルネック & 解決策:**
- 🔴 制約: Autonomous Database (1 OCPU)
- ⭐ **解決1**: サーバーキャッシング（5倍）
- ⭐ **解決2**: クライアント最適化（さらに3倍）⭐NEW⭐
- 🟢 Compute/帯域幅は十分
- 詳細: [`docs/CLIENT_SIDE_OPTIMIZATION.md`](docs/CLIENT_SIDE_OPTIMIZATION.md)

**デプロイ手順:**
1. OCIアカウント作成（クレジットカード登録必要、課金なし）
2. Ampere A1 Compute VM作成
3. Autonomous Database作成
4. Node.js、Nginx、PM2のインストール
5. アプリケーションデプロイ
6. SSL証明書設定

**詳細ガイド**: [`docs/OCI_DEPLOYMENT.md`](docs/OCI_DEPLOYMENT.md) を参照

### Vercel (簡単デプロイ)

**特徴:**
- 自動デプロイ（Gitプッシュ時）
- 無料プラン: 100 GB帯域幅/月
- SSL自動設定、CDN標準装備

**手順:**
1. GitHubリポジトリをVercelに接続
2. 環境変数を設定
3. PostgreSQLデータベースを設定（Supabase、PlanetScale等）
4. デプロイ

### デプロイ比較

| 項目 | 自宅サーバー | OCI無料枠 | Vercel無料 |
|------|------------|----------|-----------|
| 月額コスト | ¥500～¥1,000 | ¥0 | ¥0 |
| CPU | 自由（例: i7 4C/8T） | 4コア | 制限あり |
| メモリ | 自由（例: 16GB） | 24 GB | 1 GB |
| DB | 含む（無制限） | 含む (20GB) | 別途必要 |
| 帯域幅 | 無制限（ISP次第） | 10 TB | 100 GB |
| 固定IP | 不要 | 必要 | 不要 |
| ポート開放 | 不要 | 必要 | 不要 |
| 取得難易度 | なし（即開始） | 高（容量不足） | なし |
| 管理 | 手動 | 手動 | 自動 |

**推奨:**
- **即座に本格運営**: 自宅サーバー + Cloudflare Tunnel ⭐最推奨⭐
- **完全無料優先**: OCI無料枠（取得できれば）
- **簡単デプロイ優先**: Vercel

## Android移植について

このWebアプリは、React Nativeへの移植を考慮して設計されています：

1. **React Nativeプロジェクト作成**
```bash
npx react-native init GameStatsApp --template react-native-template-typescript
```

2. **主要な移行ポイント**:
   - Next.js → React Native Navigation
   - Tailwind CSS → React Native StyleSheet / NativeWind
   - Image → React Native Image
   - axios → そのまま使用可能
   - React Query → そのまま使用可能

3. **追加必要な機能**:
   - Firebase Cloud Messaging (プッシュ通知)
   - React Native Share (ネイティブ共有)
   - AsyncStorage (ローカルストレージ)

## ライセンス

MIT License

## 貢献

プルリクエストを歓迎します！大きな変更の場合は、まずissueを開いて変更内容を議論してください。

## サポート

問題が発生した場合は、GitHubのissueを作成してください。