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

## Security Notes

- `NEXTAUTH_URL` required for Steam auth to work
- `.env` permission: `chmod 600`
- PostgreSQL: localhost only
- Secrets only in `.env`, never in `NEXT_PUBLIC_*`
- Steam profile visibility default OFF (opt-in)

## Recent Changes (2025-11)

1. **Backend-only refactor**: Removed user-facing pages (feed, games, posts, articles)
2. **Admin panel expansion**: Added `/admin/posts` page and `/api/admin/stats` API
3. **Security fixes**: NEXTAUTH_URL validation for Steam auth
4. **Code cleanup**: Removed unused dependencies and 25+ unused files
5. **Domain setup**: Configured for `gamestats.win`

## When unsure

- Follow code over docs
- Update this guide if you spot drift
