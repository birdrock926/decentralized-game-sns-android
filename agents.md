# GameStats – Server Guide (2025-11)

## Overview
- Repo: `suisen/` (Next.js 14 App Router + Prisma). Authoritative backend API.
- Domain: `api.gamestats.win` (Cloudflare Tunnel)
- Purpose: Steam game stats sharing, posts/reactions/follows, notifications, ads, admin tools.
- New (2025-11): Contact form + admin triage, OAuth providers Discord/LINE/Steam (Twitter removed), Steam profile visibility toggle (default OFF, requires link).

## Stack
- Frontend: Next.js 14, TS, Tailwind, React Query, RHF, Zod, Framer Motion.
- Backend: Next.js API Routes, Prisma 5, NextAuth 4, SQLite(dev)/PostgreSQL(prod).
- External: Steam Web API.

## Architecture
```
Mobile App (Android/iOS)
         │
         ▼
api.gamestats.win (Cloudflare Tunnel)
         │
         ▼
Ubuntu Server (自宅)
├── Next.js API Server (port 3000)
└── PostgreSQL
```

## Key Features / APIs
- Auth: Google, Discord, LINE, Steam (NEXTAUTH). Banned users blocked at sign-in.
- Profile: name/bio/location/website edit; `showSteamProfile` only if Steam linked.
- Contact: POST `/api/contact` (login required). Admin handles at `/admin/contact` and PATCH status.
- Reports: POST `/api/posts/[id]/report`; admin triage at `/admin/reports`.
- Uploads: `/api/upload/image` for admins/editors; image processing via Sharp.

## Setup (dev)
1) `cp .env.example .env`
2) Required env: `DATABASE_URL=file:./dev.db`, `NEXTAUTH_URL=http://localhost:3000`, `NEXTAUTH_SECRET`, `GOOGLE_*`, `DISCORD_*`, `LINE_*`, `STEAM_SECRET`, `ALLOWED_ORIGINS`.
3) Install: `npm install`
4) DB: `npx prisma migrate dev`  (prod: `prisma migrate deploy`)
5) Run: `npm run dev`  | Lint: `npm run lint`  | Build: `npm run build && npm start`
* If installs fail, ensure `HTTP_PROXY/HTTPS_PROXY` are unset.

## Production Setup
- Server: Ubuntu Server 22.04 LTS
- DB: PostgreSQL (localhost only)
- Tunnel: Cloudflare Tunnel → `api.gamestats.win`
- Process: systemd (`suisen.service`)

### Environment Variables (Production)
```bash
DATABASE_URL="postgresql://gamestats_user:PASSWORD@localhost:5432/gamestats_db"
NEXTAUTH_URL="https://api.gamestats.win"
NEXTAUTH_SECRET="openssl rand -base64 32"
CRON_SECRET="openssl rand -base64 32"
ALLOWED_ORIGINS="capacitor://localhost"
NEXT_PUBLIC_API_URL="https://api.gamestats.win"
```

### OAuth Callback URLs
| Provider | URL |
|----------|-----|
| Google | `https://api.gamestats.win/api/auth/callback/google` |
| Discord | `https://api.gamestats.win/api/auth/callback/discord` |
| LINE | `https://api.gamestats.win/api/auth/callback/line` |
| Steam | `https://api.gamestats.win` |

## Docs
- `docs/SETUP.md` (Ubuntu Server + Cloudflare Tunnel setup)
- `docs/AD_INTEGRATION.md`
- `docs/ANDROID_APP_GUIDE.md`

## Safety
- Secrets only in `.env`; do not expose via `NEXT_PUBLIC`.
- Steam profile visibility default OFF; only shown if linked & user opted-in.
- `.env` permission: `chmod 600`
- NEXTAUTH_URL required for Steam auth to work.

## When unsure
- Follow code over docs; update this guide if you spot drift.
