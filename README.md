<div align="center">

# ♠️ FULL HOUSE ♠️
### *Premier League Standings & Sports Analytics for Card Game Nights*

A high-performance, broadcast-grade league table and analytics engine tailored for competitive card games, tabletop strategy leagues, and social game nights. Zero hardcoded rules — fully dynamic, mathematically deterministic, and optimized for both desktop and mobile.

<br/>

[![Next.js](https://img.shields.io/badge/Next.js-16.4.3-black?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3.0-20232A?style=flat-square&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)  
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Prisma](https://img.shields.io/badge/Prisma-PostgreSQL-2D3748?style=flat-square&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![Tests](https://img.shields.io/badge/Unit_Tests-7_Passing-10B981?style=flat-square&logo=vitest&logoColor=white)](https://nodejs.org/)

<br/>

[ 🌐 Overview ](#-overview) • [ ✨ Features ](#-features) • [ 🧮 Tiebreaker Engine ](#-standings--tiebreaker-rules)  
[ 📱 Mobile & Themes ](#-responsive-design--theme-engine) • [ 🚀 Quickstart ](#-getting-started) • [ 🛠️ Tech Stack ](#️-technology-stack)

---

</div>

<br/>

## 🌐 Overview

**Full House** brings the prestige, visual flair, and analytical depth of top-tier sports leagues (Premier League, Formula 1) to personal game nights. 

Whether tracking weekly card leagues, strategic tournaments, or casual tabletop game nights with friends, **Full House** handles points allocation, rank movements, head-to-head match histories, multi-player form guides, dynamic award ceremonies, and exportable backups in real time.

```
                 ♠️ FULL HOUSE ♠️
       ┌────────────────┼────────────────┐
       ▼                ▼                ▼
  🏆 LEAGUE        📊 ANALYTICS     ⚡ MATCHES
  • Overall Table  • Recharts Line  • Quick Entry
  • Podium Ranks   • H2H Matrix     • Exact Times
  • 6-Tier Rules   • Hall of Fame   • Live Preview
```

---

## ✨ Features

### 🏆 Core League Experience

| Feature | Capabilities & Highlights |
| :--- | :--- |
| **Premier League Table** | Live overall leaderboard with top-3 podium spotlight, Gold/Silver/Bronze crowns, form guide (last 5 W/P/L), and rank velocity (`▲ +2`, `▼ -1`, `➖`, `NEW`). |
| **Zonal Recognition** | Champions Zone (top-3 gold glow) & Relegation Danger Zone (bottom-2 rose tint, togglable in Settings). |
| **Per-Game Standings** | Dedicated leaderboards per title, custom accent palettes, longest win streaks, and dominant champion callouts. |
| **Progression Charts** | Interactive multi-line analytics powered by Recharts comparing points trajectories over custom dates and semesters. |

<br/>

### ⚡ Session Recording & Match Feed

| Feature | Capabilities & Highlights |
| :--- | :--- |
| **Quick Record Flow** | Universal floating `+` button accessible on every screen, inline friend addition, and 1-click position reordering. |
| **Exact Match Time** | Explicit match time inputs (`HH:mm`) with auto-sort precision. Same-day matches resolve reverse-chronologically with formatted timestamps (`Nov 5, 11:42 PM`). |
| **Live Points Preview** | Real-time calculation feedback displaying exact points earned per player based on game rules before saving. |
| **Celebratory Feedback** | Interactive celebration animation with canvas-confetti firework bursts celebrating game night victors. |
| **Match History Feed** | Chronological ledger of all recorded game nights with podium cards, score differentials, and inline edit/delete controls. |

<br/>

### 👤 Analytics, Profiles & Hall of Fame

| Feature | Capabilities & Highlights |
| :--- | :--- |
| **Player Dossiers** | Deep-dive statistical profiles with cumulative points curve, win rate %, active streak, longest streak, and complete match list. |
| **Head-to-Head Engine** | Direct rival comparator comparing shared matches, head-to-head wins, finish superiority %, and net score differentials. |
| **Dynamic Hall of Fame** | Automated badge engine honoring player playstyles: ♠️ *Poker Face*, 🔥 *Hot Streak*, 🎭 *Bluff Master*, 🎯 *Mr. Consistent*, 🥄 *Wooden Spoon*, 👑 *Comeback King*. |
| **League Distribution** | Visual breakdown of overall game participation with win-share distribution charts and game popularity analysis. |

<br/>

### ⚙️ Administration & Security

| Feature | Capabilities & Highlights |
| :--- | :--- |
| **Admin PIN Protection** | Secure state-mutating actions (adding sessions, creating games, resets) behind a 4-digit PIN while allowing friends to view freely. |
| **Instant Demo Seeding** | 1-click sandbox deployment generating 8 realistic players, 4 game types, and 40 match records for immediate demonstration. |
| **Data Portability** | Export complete league database as JSON or download CSV spreadsheets; restore entire leagues via JSON upload. |
| **Zero-Lag Reset** | Clear all sessions or perform complete system resets with confirmation safety checks and automated state refresh. |

---

## 🧮 Standings & Tiebreaker Rules

The standings engine (`src/lib/standings.ts`) is an **isolated, side-effect-free, purely functional calculation core** verified by automated unit tests.

### Configurable Scoring Systems
- **Standard Podium**: 1st = 3 pts, 2nd = 2 pts, 3rd = 1 pt (fully customizable per game type).
- **Binary Win/Loss**: 1st = 3 pts, remaining participants = 0 pts.
- **Raw Score Differential**: Optional score differentials (e.g., points margin `+350`, `-150`) or margin of victory.

### Deterministic 6-Tier Tiebreaker Order

```
Tier 1: Total Points ──▶ Tier 2: Total Wins
                              │
Tier 3: Win Rate %   ◀────────┘
      │
      └──▶ Tier 4: Score Diff ──▶ Tier 5: Head-to-Head ──▶ Tier 6: Name
```

| Priority | Metric | Sort & Rules |
| :---: | :--- | :--- |
| **#1** | **Total League Points** | `DESC` • Primary currency earned across all recorded matches |
| **#2** | **Total Wins** | `DESC` • Rewards outright victories when total points are equal |
| **#3** | **Win Rate Percentage** | `DESC` • Favors efficiency for players with fewer total appearances |
| **#4** | **Score Differential** | `DESC` • Margin of victory / points diff in games with score tracking |
| **#5** | **Head-to-Head Margin** | `DESC` • Higher average finish position across shared matches |
| **#6** | **Alphabetical Name** | `ASC` • Fully deterministic fallback ensuring consistent table order |

---

## 📱 Responsive Design & Theme Engine

Full House is engineered from the ground up to look stunning on both high-resolution desktop monitors and mobile devices.

| Viewport / Theme | Design Specifications |
| :--- | :--- |
| **Desktop Layout** | Immersive multi-column dashboard, sticky navigation header, high-density data tables, and expandable slide-over modals. |
| **Mobile Experience** | 2-column podium spotlight (1st place hero + 2nd/3rd compact row), 2-column Date & Time pickers, thumb-friendly safe-area bottom sheets, zero horizontal scroll. |
| **♠️ Midnight Emerald Dark** | Deep obsidian canvas (`#0b0f17`), emerald and gold highlights, frosted glass cards, and high-contrast glow states. |
| **☀️ Calm Slate Light** | Glare-free `#f1f5f9` (Slate-100) canvas, layered `#ffffff` cards, recessed `#f8fafc` wells, and balanced high-contrast typography. |

---

## 🏗️ Project Architecture

```
Full House/
├── prisma/
│   └── schema.prisma              # PostgreSQL schema (Player, GameType, Season, Session, Result)
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── config/            # Admin PIN & league preferences
│   │   │   ├── demo/              # 1-click realistic demo seeding & reset
│   │   │   ├── game-types/        # CRUD for custom game rules & palettes
│   │   │   ├── league/            # Aggregated standings & analytics API
│   │   │   ├── players/           # Player profile & dossier management
│   │   │   ├── seasons/           # League semester creation & tracking
│   │   │   └── sessions/          # Match recording with timestamp precision
│   │   ├── globals.css            # Design tokens, theme variables & animations
│   │   ├── layout.tsx             # Root layout with fonts & metadata
│   │   └── page.tsx               # Main league dashboard container
│   ├── components/
│   │   ├── AddSessionModal.tsx    # Match logger with live points preview & time inputs
│   │   ├── GameStandings.tsx      # Per-game standings, charts & game creation wizard
│   │   ├── LeagueTable.tsx        # Hero Premier League table & form guide
│   │   ├── MatchHistoryFeed.tsx   # Chronological match cards with podium display
│   │   ├── Navigation.tsx         # Responsive navbar & mobile bottom sheet
│   │   ├── PlayerProfileModal.tsx # Head-to-Head comparator & dossier
│   │   ├── Podium.tsx             # Gold/Silver/Bronze hero podium spotlight
│   │   ├── SettingsModal.tsx      # PIN security, data backup, and theme controls
│   │   └── StatsAwards.tsx        # Hall of Fame, dynamic badges & win shares
│   ├── lib/
│   │   ├── prisma.ts              # Global Prisma client instance
│   │   ├── standings.ts           # Pure calculation & tiebreaker engine
│   │   ├── standings.test.ts      # Automated unit test suite
│   │   └── utils.ts               # Date/time formatters, clsx & badge helpers
│   └── scripts/
│       └── seed.ts                # Standalone database seed script
└── package.json                   # Next.js 16, React 19, Tailwind v4, Prisma
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: v18.0.0 or higher (tested on Node v20 / v24)
- **Database**: PostgreSQL (Prisma Postgres, Supabase, Neon, or local instance)
- **Package Manager**: `npm`, `pnpm`, or `yarn`

### 1. Clone & Install
```bash
# Clone the repository
git clone https://github.com/SK4590/Full-House.git
cd "Full-House"

# Install all dependencies
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the project root:
```env
# PostgreSQL connection string
DATABASE_URL="postgresql://user:password@host:5432/fullhouse?sslmode=require"
```

### 3. Initialize Database Schema
```bash
# Push Prisma schema to your PostgreSQL database
npx prisma db push

# (Optional) Seed realistic demo players, games, and match records
npm run seed
```

### 4. Run Unit Tests & Launch
```bash
# Verify the pure calculation engine
npm test

# Start the local development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to explore the league dashboard.

---

## 🛠️ Technology Stack

| Layer | Tech & Version | Role |
| :--- | :--- | :--- |
| **Framework** | [Next.js](https://nextjs.org/) `16.4.3` | App Router, React Server Components & API routes |
| **Runtime** | [React](https://react.dev/) `19.3.0` | Declarative UI, state management & client modals |
| **Language** | [TypeScript](https://www.typescriptlang.org/) `5.x` | End-to-end static type safety across client and server |
| **Database ORM** | [Prisma](https://www.prisma.io/) `6.19.3` | Type-safe queries, relational integrity & migrations |
| **Database** | [PostgreSQL](https://www.postgresql.org/) `15+` | Relational storage for sessions, results & players |
| **Styling** | [Tailwind CSS](https://tailwindcss.com/) `v4` | Modern utility styling with glassmorphism tokens |
| **Data Visuals** | [Recharts](https://recharts.org/) `3.10.1` | Points progression lines & win-share donuts |
| **Motion** | [Framer Motion](https://www.framer.com/motion/) `14.6.0` | Fluid layout transitions & modal enter/exit |
| **Icons** | [Lucide React](https://lucide.dev/) `1.61.0` | Clean, modern vector icon suite |
| **Celebrations** | [Canvas Confetti](https://www.npmjs.com/package/canvas-confetti) `1.9.4` | Interactive fireworks on match submission |
| **Test Runner** | [Node Native Test + TSX](https://nodejs.org/) | Fast, zero-config pure calculation engine test suite |

---

## 📦 Deployment to Vercel

1. Push your repository to GitHub.
2. Import the project into [Vercel](https://vercel.com).
3. Set your production `DATABASE_URL` in **Project Settings > Environment Variables**.
4. The `postinstall` script (`prisma generate`) automatically prepares the Prisma Client during build.
5. Hit **Deploy** and your league is live with global CDN distribution!

---

<div align="center">

**♠️ FULL HOUSE • CRAFTED FOR UNFORGETTABLE GAME NIGHTS ♠️**  
*Play hard. Keep score. Settle the debates.*

</div>
