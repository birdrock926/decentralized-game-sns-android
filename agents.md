# GameStats – Server Guide (2025-11)

## Overview

- **Repo**: `suisen/` (Next.js 14 App Router + Prisma)
- **Branch**: `claude/fix-steam-cors-errors-011k2xc2s4i8zPBS4dX81YHL`
- **Domain**: `api.gamestats.win` (Cloudflare Tunnel)
- **Purpose**: モバイルアプリ（Android/iOS）向けバックエンドAPIサーバー

## Architecture

```
┌─────────────────────────────────────────┐
│  Mobile App (Android/iOS - Capacitor)   │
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
│  Ubuntu Server (自宅)                    │
│  ├── Next.js API Server (port 3000)     │
│  ├── PostgreSQL                         │
│  └── Admin Panel (/admin/*)             │
└─────────────────────────────────────────┘
```

## Stack

- **Framework**: Next.js 14, TypeScript, Tailwind CSS
- **Database**: PostgreSQL (prod) / SQLite (dev) + Prisma 5
- **Auth**: NextAuth.js 4 (Google, Discord, LINE, Steam)
- **API**: Next.js API Routes
- **State**: React Query
- **Conventions**:
  - 共通レスポンス/バリデーション（`lib/api-response.ts`, `lib/validators/pagination.ts`）を必ず使用
  - 安定性向上のための追加ガイド
    - 破壊的変更は「追加→移行期間→削除」の3ステップ、必要なら `/api/v2/*` を併設
    - 大規模マイグレーションは nullable/default で先に適用し、後から NOT NULL/unique を締める
    - インデックス追加は必要に応じて SQL migration で `CREATE INDEX CONCURRENTLY`
    - レスポンスは `jsonOk/jsonError` で統一し、`code` を必ず付与（監視・クライアント処理向上）
    - 新規一覧系はページング必須、`limit` 上限100を守る
    - ロールバック運用: `prisma migrate deploy` → 不具合時は `prisma migrate resolve --rolled-back <id>` で整合

## Key Features

### API Endpoints
- Auth: OAuth 2.0 (Google, Discord, LINE, Steam)
- Posts: CRUD, likes, reactions
- Notifications: Real-time SSE stream
- Follow: User follow system
- Reports: Post reporting
- Contact: User inquiries
- Wishlist: Game wishlist

### Admin Panel (`/admin/*`)
- `/admin` - Dashboard with real-time stats (30s auto-refresh)
- `/admin/posts` - Post management (list, search, filter, delete, restore)
- `/admin/users` - User management (list, search, BAN, unban)
- `/admin/reports` - Report handling (resolve, dismiss)
- `/admin/contact` - Contact request handling
- `/admin/notifications` - Notification sending

## Environment Variables (Production)

```bash
# Database
DATABASE_URL="postgresql://gamestats_user:PASSWORD@localhost:5432/gamestats_db"

# NextAuth
NEXTAUTH_URL="https://api.gamestats.win"
NEXTAUTH_SECRET="openssl rand -base64 32"
MOBILE_JWT_SECRET="openssl rand -base64 32"

# CORS (Mobile app)
ALLOWED_ORIGINS="capacitor://localhost"

# API URL
NEXT_PUBLIC_API_URL="https://api.gamestats.win"

# OAuth (as needed)
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
DISCORD_CLIENT_ID=""
DISCORD_CLIENT_SECRET=""
LINE_CLIENT_ID=""
LINE_CLIENT_SECRET=""
STEAM_SECRET=""

# Admin
ADMIN_EMAILS="admin@example.com"

# CRON
CRON_SECRET="openssl rand -base64 32"
```

## OAuth Callback URLs

| Provider | URL |
|----------|-----|
| Google | `https://api.gamestats.win/api/auth/callback/google` |
| Discord | `https://api.gamestats.win/api/auth/callback/discord` |
| LINE | `https://api.gamestats.win/api/auth/callback/line` |
| Steam | `https://api.gamestats.win` |

## Setup

### Development
```bash
cp .env.example .env
npm install
npx prisma migrate dev
npm run dev
```

### Production
```bash
npm ci
npx prisma migrate deploy
npm run build
npm start
```

## Documentation

| File | Description |
|------|-------------|
| `README.md` | Project overview |
| `docs/SETUP.md` | Production setup (Ubuntu + Cloudflare Tunnel) |
| `docs/API.md` | API endpoint reference |
| `docs/ADMIN.md` | Admin panel guide |

## User Roles

| Role | 権限 |
|------|------|
| `USER` | 一般ユーザー（デフォルト） |
| `ADMIN` | 管理者（全機能アクセス可） |
| `MODERATOR` | モデレーター（モデレーション・画像アップロード可） |

### 管理者の設定方法

新規ユーザーは全て `USER` ロールで登録されます。管理者を設定するにはデータベースを直接更新：

```bash
# PostgreSQL に接続
sudo -u postgres psql -d gamestats_db

# ユーザーを管理者に昇格（メールアドレスで指定）
UPDATE "User" SET role = 'ADMIN' WHERE email = 'your-email@example.com';

# 確認
SELECT id, email, name, role FROM "User" WHERE role = 'ADMIN';

# 終了
\q
```

### 開発環境（SQLite）

```bash
# Prisma Studio で GUI から変更
npx prisma studio
# http://localhost:5555 → User テーブル → role を編集
```

## User ID・アカウント連携

### ユーザーID

- **自動生成**: `@default(cuid())` - Prismaが自動でCUIDを生成
- **例**: `clwx1234abcd5678efgh`
- **タイミング**: OAuth初回ログイン時に自動作成

### アカウント連携の仕組み

```
OAuth ログイン
     │
     ▼
NextAuth が email で User 検索
     │
     ├─ 存在しない → 新規 User + Account 作成
     │
     └─ 存在する → 既存 User に Account 追加（連携）
```

### 連携時に保存されるデータ

| Provider | User テーブル |
|----------|---------------|
| Steam | `steamId`, `steamProfileUrl` |
| Discord | `discordId`, `discordUsername` |
| LINE | `lineId`, `lineDisplayName` |
| Google | （Account テーブルのみ） |

### 連携解除

- `DELETE /api/user/connections/[provider]`
- 最低1つのログイン方法は必須（最後の1つは解除不可）
- 解除時に User テーブルの関連フィールドもクリア

### 同一メールアドレスの扱い

- 複数プロバイダで同じメールアドレス → 同一ユーザーに紐付く
- 例: Google と Discord で同じメールなら1つのアカウントに統合

## Security Notes

- `NEXTAUTH_URL` required for Steam auth to work
- `.env` permission: `chmod 600`
- PostgreSQL: localhost only
- Secrets only in `.env`, never in `NEXT_PUBLIC_*`
- Steam profile visibility default OFF (opt-in)

## Recent Changes (2025-11, in progress)

1. SteamDB/トップセラー用の静的JSON配信用サブプロジェクトを `steam-data-publisher/` として親ディレクトリ直下に追加。GitHub Actions + Cloudflare Pages で `top_sellers.json` / `trending_games.json` を生成・配信する構成に移行予定（まだ本番組み込み前）。
2. そのサブプロジェクトでは Playwright で SteamDB Trending / Most Played をスクレイプする実装に変更済み（検索APIは使わない）。Actions の雛形は `.github/workflows/steam-data-publish.yml` にテンプレートとして配置。
3. モバイルアプリ側はまだ Pages の JSON を優先取得する実装に切り替えていない（切り替える場合は Pages の公開URLが必要）。

## When unsure

- Follow code over docs
- Update this guide if you spot drift
