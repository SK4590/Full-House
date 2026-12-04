<div align="center">

# Full House

### Championship Standings & Analytics Platform for Competitive Card Leagues

A full-stack Next.js and PostgreSQL league platform built for multi-semester card tournaments, per-game leaderboards, and head-to-head statistical analysis — backed by a deterministic tiebreaker engine and server-enforced commissioner authentication.

<br/>

[![Next.js](https://img.shields.io/badge/Next.js-16.4.6-000000?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3.0-20232A?style=flat-square&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Prisma](https://img.shields.io/badge/Prisma-PostgreSQL-2D3748?style=flat-square&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![Tests](https://img.shields.io/badge/Tests-15_Passing-10B981?style=flat-square)](./src/lib/standings.test.ts)

<br/>

[Overview](#overview) · [Features](#features) · [Scoring & Tiebreakers](#scoring--tiebreaker-engine) · [Security](#security-architecture) · [Architecture](#project-architecture) · [Getting Started](#getting-started)

</div>

---

## Overview

**Full House** brings broadcast-style standings, season history, and analytics to recurring card leagues — supporting classic formats such as **Texas Hold'em**, **Omaha Hold'em**, **Blackjack**, **Bridge**, **Spades**, and **Hearts**.

The platform separates **public read-only viewing** from **PIN-authenticated commissioner administration**, allowing any player to inspect live tables, semester champions, and head-to-head matchups from desktop or mobile while locking all write operations behind server-verified sessions.

---

## Features

### League & Season Standings
- **Semester & All-Time Views:** Filter standings across active semesters, archived semesters, or all-time records. Players with zero matches in a given semester or game are automatically omitted from that table.
- **Completed Season Champion Spotlight:** Past semester winners (`rank #1` in completed semesters) are highlighted with a full-row championship spotlight banner while preserving table geometry across viewports.
- **Form & Movement Tracking:** Displays last-5 match badges (`W` / `P` / `L`), active win streaks, and rank deltas (`▲` / `▼`) computed against rolling prior snapshots.
- **Relegation Zone Indicator:** Configurable bottom-table danger zone markers managed from League Settings.

### Per-Game Leaderboards & Match Ledger
- **Custom Game Rulesets:** Define custom card games with podium point distributions (e.g., `5 / 3 / 1` or `3 / 2 / 1`), winner-takes-all scoring, and optional chip/raw-score tiebreakers.
- **Interactive Points Progression:** Multi-player cumulative point curves and per-game dominance stats powered by Recharts.
- **Timestamped Match Feed:** Chronological session history with participant rankings, chip margins, match notes, and edit/delete controls.

### Player Profiles & Awards
- **Player Dossiers:** Cumulative points chart, win rate, podium rate, active/best win streaks, per-game breakdowns, and a **Championships** counter listing every won semester title.
- **Head-to-Head Matrix:** Direct 1v1 comparison showing shared matches, higher-finish counts, and head-to-head points earned.
- **Awards & Stats:** Features the current **Defending Champion** spotlight banner alongside seasonal accolade cards, top-3 category pillars, win-share distribution, and game-popularity charts.

### Mobile-First & Theme Support
- **Responsive Phone & Desktop Layouts:** Desktop sidebar navigation, thumb-friendly mobile bottom bar with safe-area padding, switchable **Table** / **Cards** mobile standings modes, and zero-horizontal-scroll layouts tested down to `360px` viewports.
- **Dark & Light Themes:** Dual theme system switching seamlessly between obsidian dark mode and high-contrast slate light mode.

---

## Scoring & Tiebreaker Engine

All ranking logic lives in a pure, side-effect-free TypeScript module ([src/lib/standings.ts](./src/lib/standings.ts)) covered by automated unit tests ([src/lib/standings.test.ts](./src/lib/standings.test.ts)).

| Priority | Criterion | Direction | Description |
| :---: | :--- | :---: | :--- |
| **1** | **Total Points** | `DESC` | Primary points accumulated under each game's scoring rule |
| **2** | **Total Wins** | `DESC` | Total 1st-place finishes across the selected scope |
| **3** | **Win Rate %** | `DESC` | Percentage of matches won (`won / played`) |
| **4** | **Score Differential** | `DESC` | Cumulative raw score / chip total for games enabling chip tiebreakers |
| **5** | **Head-to-Head** | `DESC` | Direct finish superiority across matches played together |
| **6** | **Player Name** | `ASC` | Deterministic alphabetical fallback |

---

## Security Architecture

Full House enforces security server-side in [src/lib/auth.ts](./src/lib/auth.ts) across all API handlers:

- **Authenticated Write Endpoints:** All `POST`, `PUT`, and `DELETE` routes (`/api/sessions`, `/api/players`, `/api/games`, `/api/seasons`, `/api/semesters`, `/api/seed`, `/api/export` import, and `/api/config` settings updates) require a verified admin session and return `401 Unauthorized` otherwise.
- **Signed `HttpOnly` Session Cookies:** Admin authentication issues an HMAC-SHA256 signed `HttpOnly`, `SameSite=Strict` cookie bound to the server secret and current PIN hash fingerprint. Changing or removing the PIN invalidates all previously issued sessions immediately.
- **Salted `scrypt` PIN Storage:** Admin PINs (4–16 characters) are salted and hashed with `crypto.scryptSync` and verified via constant-time comparison (`crypto.timingSafeEqual`). Raw PIN values are never returned in API responses.
- **Distributed Brute-Force Protection:** Failed PIN verification and PIN-change attempts are rate-limited both per IP (`5` attempts / 5 min) and globally in PostgreSQL (`8` attempts / 10 min → 5 min `429 Too Many Requests` lockout across serverless instances).
- **CSRF & Transport Hardening:** Origin / `Sec-Fetch-Site` validation rejects cross-site mutating requests (`403 Forbidden`), CSV exports neutralize spreadsheet formula prefixes, and [next.config.ts](./next.config.ts) sets `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Permissions-Policy` headers.

---

## Project Architecture

```text
.
├── prisma/
│   └── schema.prisma               # PostgreSQL models: Player, GameType, Season, Session, Result, AppConfig
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── config/route.ts     # PIN auth, logout, hashing, rate limiting & league preferences
│   │   │   ├── export/route.ts     # Safe CSV/JSON export & admin-only JSON restore
│   │   │   ├── games/route.ts      # Card game ruleset CRUD & archiving
│   │   │   ├── league/route.ts     # Aggregated standings, badges, championships & session data
│   │   │   ├── players/route.ts    # Player roster CRUD & archiving
│   │   │   ├── seasons/route.ts    # Semester management & active season switching
│   │   │   ├── semesters/route.ts  # Semester route alias
│   │   │   ├── seed/route.ts       # Admin-gated demo seed & database reset
│   │   │   └── sessions/route.ts   # Transactional match & result CRUD
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx                # Dashboard shell & client state coordinator
│   ├── components/
│   │   ├── AddSessionModal.tsx     # Match recording modal with live points preview
│   │   ├── AvatarPicker.tsx        # Categorized suit & emblem selector
│   │   ├── GameStandings.tsx       # Per-game leaderboards & progression charts
│   │   ├── LeagueTable.tsx         # Standings table, mobile cards & champion spotlight
│   │   ├── MatchHistoryFeed.tsx    # Filterable chronological match feed
│   │   ├── Navigation.tsx          # Responsive desktop sidebar & mobile bottom navigation
│   │   ├── PinUnlockModal.tsx      # Admin PIN prompt with lockout feedback
│   │   ├── PlayerProfileModal.tsx  # Player dossier, H2H comparator & Championships column
│   │   ├── Podium.tsx              # Top-3 podium display
│   │   ├── SettingsModal.tsx       # Roster, games, semesters, security & backup controls
│   │   └── StatsAwards.tsx         # Defending champion banner, accolades & distribution charts
│   ├── lib/
│   │   ├── auth.ts                 # scrypt hashing, HMAC cookies, CSRF & DB rate limiting
│   │   ├── auth.test.ts            # Unit tests for auth & security primitives
│   │   ├── constants.ts            # Suit & player color palettes
│   │   ├── prisma.ts               # Singleton Prisma Client
│   │   ├── seed.ts                 # Sample league data generator
│   │   ├── standings.ts            # Pure standings, badges, H2H & championships engine
│   │   ├── standings.test.ts       # Unit tests for scoring, tiebreakers & championships
│   │   └── utils.ts                # Formatting & Tailwind class helpers
│   └── scripts/
│       └── seed.ts                 # CLI seed runner
└── next.config.ts
```

---

## Getting Started

### Prerequisites
- **Node.js** `18+` (tested on Node `20` / `24`)
- **PostgreSQL** `15+` (Neon, Supabase, Prisma Postgres, or local instance)

### 1. Clone & Install
```bash
git clone https://github.com/SK4590/Full-House.git
cd Full-House
npm install
```

### 2. Configure Environment
Create a `.env` file in the repository root:

```env
DATABASE_URL="postgresql://user:password@host:5432/fullhouse?sslmode=require"

# Optional dedicated secret for signing admin session cookies
# (defaults to an HMAC key derived from DATABASE_URL)
ADMIN_SESSION_SECRET="replace-with-a-random-32-byte-secret"
```

### 3. Initialize Database & Run Locally
```bash
# Sync Prisma schema to PostgreSQL
npx prisma db push

# (Optional) Populate sample players, games, and matches
npm run seed

# Run unit tests (standings + auth security)
npm test

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js `16.4.6` (App Router, Turbopack) |
| **UI & Language** | React `19.3.0`, TypeScript `5`, Tailwind CSS `v4` |
| **Database & ORM** | PostgreSQL, Prisma `6.19.3` |
| **Visualizations** | Recharts `3.10.1`, Lucide Icons, Canvas Confetti |
| **Testing** | Node.js Test Runner (`node:test`) via `tsx` |

---

## Deployment (Vercel)

1. Push the repository to GitHub and import it into **Vercel**.
2. Configure `DATABASE_URL` (and optionally `ADMIN_SESSION_SECRET`) in **Project Settings → Environment Variables**.
3. `npm install` automatically triggers `prisma generate` via `postinstall`, and `next build` builds the production bundle.
