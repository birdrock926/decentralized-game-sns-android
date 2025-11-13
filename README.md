# GameStats - Android/iOS版

**このリポジトリはAndroid/iOS版（Capacitor）専用です**

Steamゲームの同接数をリアルタイムで検索し、ゲームの推薦を共有できるソーシャルプラットフォームのネイティブアプリ版です。

## 📱 Android/iOS版の特徴

- **直接Steam API呼び出し**: WebViewのCORS制限が緩いため、直接Steam APIを呼び出せます
- **レート制限分散**: 各ユーザーの端末IPから分散してアクセスするため、レート制限を回避
- **オフライン動作**: 静的ファイルはAPKに梱包されているため、一部機能はオフラインで動作
- **AdMob統合**: ネイティブ広告、リワード広告、バナー広告に対応
- **プッシュ通知**: Capacitorプラグインによるプッシュ通知対応

## 🚀 セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. 環境変数の設定

`.env.example`を`.env`にコピーして設定：

```bash
cp .env.example .env
```

```.env
# API URL（自宅サーバー）
NEXT_PUBLIC_API_URL="https://api.yourdomain.com"

# NextAuth
NEXTAUTH_URL="https://api.yourdomain.com"
NEXTAUTH_SECRET="your-secret-key"

# Google OAuth
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# AdMob IDs
NEXT_PUBLIC_ADMOB_APP_ID="ca-app-pub-XXXXX~YYYYY"
NEXT_PUBLIC_ADMOB_NATIVE_ID="ca-app-pub-XXXXX/YYYYYYY1"
NEXT_PUBLIC_ADMOB_REWARD_ID="ca-app-pub-XXXXX/YYYYYYY2"
NEXT_PUBLIC_ADMOB_BANNER_ID="ca-app-pub-XXXXX/YYYYYYY3"
```

### 3. Androidアプリのビルド

```bash
# 静的ファイルをビルド
npm run build

# Capacitorで同期
npx cap sync android

# Android Studioで開く
npx cap open android
```

### 4. Android Studioでビルド

1. Android Studioが開いたら、「Build」→「Generate Signed Bundle / APK」
2. APKファイルを生成
3. 実機またはエミュレーターでテスト

## 📂 プロジェクト構成

```
suisen-native/
├── app/                    # Next.js App Router
├── components/            # Reactコンポーネント
├── lib/
│   └── steam-client.ts   # Steam API クライアント（直接呼び出し）
├── android/              # Android プロジェクト
├── ios/                  # iOS プロジェクト
└── capacitor.config.ts   # Capacitor 設定
```

## 🎮 Steam API 呼び出し

Android/iOS版は**直接Steam APIを呼び出します**：

```typescript
// lib/steam-client.ts
static async searchGames(query: string): Promise<GameData[]> {
  const response = await axios.get(
    `https://store.steampowered.com/api/storesearch/?term=${query}`
  );
  return response.data.items;
}
```

- **CORS制限なし**: WebViewのため問題なく動作
- **レート制限回避**: 各端末のIPから分散してアクセス
- **サーバー負荷ゼロ**: 自宅サーバーでSteam API処理不要

## 🔗 関連リポジトリ

- **Web版**: `suisen-web` - Cloudflare Pages + Workers経由でSteam API
- **APIサーバー**: `suisen` - 自宅サーバー用（Next.js API Routes + PostgreSQL）

## 📚 ドキュメント

- [`GETTING_STARTED.md`](./GETTING_STARTED.md) - 完全セットアップガイド
- [`docs/ANDROID_APP_GUIDE.md`](./docs/ANDROID_APP_GUIDE.md) - Androidアプリ化詳細ガイド
- [`docs/AD_INTEGRATION.md`](./docs/AD_INTEGRATION.md) - AdMob広告統合ガイド

## ライセンス

MIT License
