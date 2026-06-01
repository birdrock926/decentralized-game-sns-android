# GameStats API Server

**モバイルアプリ向けバックエンドAPIサーバー（Steam非公式）**

Androidアプリ「GameStats」のバックエンドAPIを提供します。（Steam非公式）

## アーキテクチャ

```
┌─────────────────────────────────────────┐
│  モバイルアプリ (Android)                │
│  Capacitor + React                      │
└─────────────────┬───────────────────────┘
                  │ HTTPS
                  ▼
┌─────────────────────────────────────────┐
│  Cloudflare Tunnel                      │
│  api.gamestats.win                      │
└─────────────────┬───────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────┐
│  自宅サーバー (Ubuntu Server)            │
│  ├── Next.js API Server (port 3000)     │
│  ├── PostgreSQL                         │
│  └── 管理画面 (/admin/*)                 │
└─────────────────────────────────────────┘
```

## 主な機能

### API機能
- **認証**: Google, Discord, LINE, Steam (OAuth 2.0)
- **投稿**: ゲームレビュー投稿、いいね、リアクション
- **通知**: プッシュ通知、リアルタイム通知ストリーム
- **フォロー**: ユーザーフォロー機能
- **通報**: 投稿通報システム
- **問い合わせ**: お問い合わせフォーム

### 管理機能
- **ダッシュボード**: `/admin` - 統計概要
- **投稿管理**: `/admin/posts` - 投稿一覧、削除、復元
- **ユーザー管理**: `/admin/users` - ユーザー一覧、BAN
- **通報管理**: `/admin/reports` - 通報対応
- **問い合わせ管理**: `/admin/contact` - 問い合わせ対応
- **通知管理**: `/admin/notifications` - 通知送信

## セットアップ

### 開発環境

```bash
# 1. 依存関係インストール
npm install

# 2. 環境変数設定
cp .env.example .env
# .envを編集

# 3. データベースセットアップ
npx prisma migrate dev

# 4. 開発サーバー起動
npm run dev
```

### 本番環境

詳細は [`docs/SETUP.md`](./docs/SETUP.md) を参照。

```bash
# 1. 依存関係インストール
npm ci

# 2. マイグレーション実行
npx prisma migrate deploy

# 3. ビルド
npm run build

# 4. 起動
npm start
```

## 環境変数

```bash
# データベース
DATABASE_URL="postgresql://user:password@localhost:5432/gamestats_db"

# NextAuth
NEXTAUTH_URL="https://api.gamestats.win"
NEXTAUTH_SECRET="openssl rand -base64 32"
MOBILE_JWT_SECRET="openssl rand -base64 32"

# CORS（モバイルアプリ用）
# 本番: 自ドメインのみ。開発時に限り localhost/Capacitor を追加
ALLOWED_ORIGINS="https://gamestats.win,https://api.gamestats.win,capacitor://localhost"

# API URL
NEXT_PUBLIC_API_URL="https://api.gamestats.win"

# OAuth（使用するプロバイダのみ）
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
DISCORD_CLIENT_ID=""
DISCORD_CLIENT_SECRET=""
LINE_CLIENT_ID=""
LINE_CLIENT_SECRET=""
STEAM_SECRET=""

# 管理者
ADMIN_EMAILS="admin@example.com"

# CRON認証
CRON_SECRET="openssl rand -base64 32"
```

### 本番チェックリスト（要対応）
- `NEXTAUTH_SECRET` を強力な乱数で設定（必須）
- `MOBILE_JWT_SECRET` を強力な乱数で設定（必須）
- OAuth 資格情報（Google/Discord/LINE/Steam）を本番値で設定
- `NEXTAUTH_URL="https://api.gamestats.win"` を設定済みであること
- `ALLOWED_ORIGINS` は本番オリジンのみに絞る（必要時のみ localhost/Capacitor を追加）
- レートリミットは本番で Redis/Upstash 等の永続ストアを使用（インメモリは開発用）
- DB は localhost bind のまま外部到達不可を確認

## ドキュメント

| ドキュメント | 説明 |
|------------|------|
| [`docs/SETUP.md`](./docs/SETUP.md) | 本番環境セットアップ（Ubuntu + Cloudflare Tunnel） |
| [`docs/API.md`](./docs/API.md) | API エンドポイント一覧 |
| [`docs/ADMIN.md`](./docs/ADMIN.md) | 管理画面ガイド |
| [`steam-data-publisher/`](./steam-data-publisher/) | Steamデータパブリッシャー（サブプロジェクト） |

## セキュリティ

### 必須事項

- [ ] `NEXTAUTH_SECRET` を強力なランダム文字列に設定
- [ ] `CRON_SECRET` を設定
- [ ] `.env` の権限を `600` に設定
- [ ] PostgreSQL を localhost のみリッスン
- [ ] Cloudflare SSL/TLS を Full (strict) に設定

### OAuth コールバックURL

| プロバイダ | URL |
|----------|-----|
| Google | `https://api.gamestats.win/api/auth/callback/google` |
| Discord | `https://api.gamestats.win/api/auth/callback/discord` |
| LINE | `https://api.gamestats.win/api/auth/callback/line` |
| Steam | `https://api.gamestats.win` |

## 技術スタック

- **Framework**: Next.js 14 (App Router)
- **Database**: PostgreSQL + Prisma ORM
- **Auth**: NextAuth.js
- **Language**: TypeScript
- **Styling**: Tailwind CSS

## ライセンス

MIT License
