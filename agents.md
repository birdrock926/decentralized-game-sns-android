# GameStats – Server Guide (2025-11)

## Overview
- Repo: `suisen/` (Next.js 14 App Router + Prisma). Authoritative backend/frontend. Legacy Android code inside is ignore-only.
- Branch: `claude/fix-steam-cors-errors-01RqtoH3FqYkF2mWCxKge8fK`.
- Purpose: Steam game stats sharing, posts/reactions/follows, notifications, ads, admin tools.
- New (2025-11): Contact form + admin triage, OAuth providers Discord/LINE/Steam (Twitter removed), Steam profile visibility toggle (default OFF, requires link).

## Stack
- Frontend: Next.js 14, TS, Tailwind, React Query, RHF, Zod, Framer Motion.
- Backend: Next.js API Routes, Prisma 5, NextAuth 4, SQLite(dev)/PostgreSQL(prod).
- External: Steam Web API.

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

## Production Notes
- Use PostgreSQL; set `DATABASE_URL` before migrate deploy.
- Set `NEXTAUTH_URL` to public origin; keep `NEXTAUTH_SECRET` strong.
- Rate limits in `lib/rate-limit.ts`: contact uses strict preset; adjust if needed.
- Admin-only pages: `/admin`, `/admin/contact`, `/admin/reports`, `/admin/users`.
- Contact data includes UA/IP/locale saved as JSON string; define retention per policy.

## Docs (kept)
- `docs/SETUP.md` (latest concise setup)
- `docs/AD_INTEGRATION.md`
- `docs/ANDROID_APP_GUIDE.md`
Other legacy docs were removed to reduce noise.

## Safety
- Secrets only in `.env`; do not expose via `NEXT_PUBLIC`.
- Steam profile visibility default OFF; only shown if linked & user opted-in.

## When unsure
- Follow code over docs; update this guide if you spot drift.
