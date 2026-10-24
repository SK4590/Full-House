# ♠️ Full House — Card Game League Standings & Analytics

> **A Premier League table meets modern sports-analytics for card game nights with friends.**  
> Track Poker, Bluff, Uno, Teen Patti, Rummy, and any custom card game. Nothing is hardcoded; completely configurable through the UI.

![Next.js](https://img.shields.io/badge/Next.js-16.4-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?logo=typescript)
![TailwindCSS](https://img.shields.io/badge/Tailwind-CSS-38bdf8?logo=tailwindcss)
![Prisma](https://img.shields.io/badge/Prisma-SQLite-2D3748?logo=prisma)
![Tests](https://img.shields.io/badge/Unit%20Tests-7%20Passed-emerald)

---

## ✨ Features

### 🏆 1. Premier League Overall Table (Hero View)
- **Top 3 Podium**: Gold, Silver, and Bronze accents with animated medals and champion crowns.
- **Full Table Columns**: `Pos | Player (Avatar + Name) | Played | Won | 2nd | 3rd | Lost | Points | Win % | Form (Last 5 W/P/L)`
- **Live Movement Arrows**: Position change vs. previous week (`▲ +2`, `▼ -1`, `➖`, or `NEW`).
- **Zone Highlights**: Champions Zone (top 3 with subtle gold glow) and Relegation Zone (bottom 2 with subtle rose tint, togglable in Settings).
- **Date & Season Filters**: Switch seasons or filter by All Time / This Season / This Month.
- **Mobile Responsive**: Tables seamlessly collapse into stacked cards with zero horizontal overflow.

### 🃏 2. Per-Game Standings
- Filterable game tabs with custom accent colors and emojis.
- Hero card showing scoring rules (e.g. `1st: 5pt, 2nd: 3pt, 3rd: 1pt`), dominant player, and longest win streak.
- **Interactive Points Progression Chart**: Multi-line Recharts chart tracking competitors over time.
- **Add New Game Type**: Custom icon, color picker, and configurable points distribution (Podium mode or Win/Loss only).

### ⚡ 3. Add Session / Record Result Flow
- **Universal Floating '+' Button**: Available on every screen.
- **Step-by-step Flow**:
  1. Pick Game Type & Date.
  2. Multi-select participants (searchable + inline "+ Quick Add Friend").
  3. Reorder finishing positions with one-click Up/Down controls.
  4. Optional raw score/chips input (e.g. Poker chips `+350`, `-150`).
  5. **Real-time Live Points Preview**: Preview points earned by each player before saving.
  6. **Celebratory Confetti**: Interactive firework confetti upon match submission.

### 👤 4. Comprehensive Player Profiles
- Click any player to open their analytics modal.
- Cumulative points over time line chart.
- Form guide (last 5 matches) and active/longest win streaks.
- **Head-to-Head Matchup Engine**: Select any rival player to compare matches played together, direct wins, finish superiority, and head-to-head point differentials.
- Filterable match history list.

### 📜 5. Match History & Activity Feed
- Chronological cards of all recorded game nights.
- Podium badges (1st, 2nd, 3rd) with player avatars and chips/scores.
- Filter by card game and by player.
- Edit and delete past sessions (standings automatically recalculate in real-time).

### 🎖️ 6. Stats & Awards (Hall of Fame)
- **Dynamic Auto-Generated Badges**:
  - ♠️ **Poker Face**: Most Texas Hold'em wins.
  - 🔥 **Hot Streak**: Longest active win streak.
  - 🎭 **Bluff Master**: Most Bluff/Cheat wins.
  - 🎯 **Mr. Consistent**: Highest top-3 podium finish rate.
  - 🥄 **Wooden Spoon**: Most finishes outside the podium.
  - 👑 **Comeback King**: Surging recent form.
- **Leaderboards**: Highest Win Rate, Ironman (Most Played), Longest Streak.
- **Analytics Visuals**: Win Share Donut Chart and Game Popularity Bar Chart.

### ⚙️ 7. Settings & Admin
- **One-Click Demo Data**: Seed 8 realistic players, 4 game types, and 40 match sessions with one click.
- **Clear All Data**: Reset to an empty state at any time.
- **Optional Admin PIN**: Protect adding/editing with a 4-digit PIN while allowing friends to freely view standings.
- **Export & Import**: Download JSON backups or CSV spreadsheets; restore complete leagues with JSON upload.
- **Theme Switcher**: Luxury Casino Dark Lounge (default) & Polished Light Theme.

---

## 🧮 Standings & Tiebreaker Rules

The standings engine (`src/lib/standings.ts`) is a side-effect-free, pure TypeScript module covered by unit tests.

### Configurable Scoring Rules
- **Podium Points (Default)**: 1st = 3 pts, 2nd = 2 pts, 3rd = 1 pt (configurable per game).
- **Win/Loss Only**: 1st = 3 pts, rest = 0.
- **Optional Raw Score**: Chip counts or score margins used as tiebreakers.

### Deterministic Tiebreaker Priority
1. **Total Points** (descending)
2. **Total Wins** (descending)
3. **Win Rate %** (descending)
4. **Raw Score / Chip Differential** (descending)
5. **Head-to-Head Finishes** in shared matches
6. **Alphabetical Name** (ascending)

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org) v18+ (tested on Node v20/v24)
- npm or yarn

### 1. Installation
```bash
# Clone the repository
git clone <repo-url>
cd "Full House"

# Install dependencies
npm install
```

### 2. Database Initialization
```bash
# Push Prisma schema to SQLite
npx prisma db push

# (Optional) Seed demo data via CLI
npm run seed
```

### 3. Run Unit Tests
```bash
npm test
```

### 4. Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📦 Deployment to Vercel

1. Push your repository to GitHub.
2. Import the project into [Vercel](https://vercel.com).
3. If using SQLite, the database operates in `./dev.db`. For serverless persistent storage in production:
   - Connect [Prisma Postgres](https://www.prisma.io/postgres) or [Supabase Postgres](https://supabase.com).
   - In `prisma/schema.prisma`, update the datasource:
     ```prisma
     datasource db {
       provider = "postgresql"
       url      = env("DATABASE_URL")
     }
     ```
   - Set the `DATABASE_URL` environment variable in Vercel project settings.
4. Deploy!

---

## 🛠️ Tech Stack
- **Framework**: Next.js 16 (App Router) + React 19
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS + Glassmorphism design tokens
- **Typography**: Google Fonts (`Outfit` display + `Inter` body with tabular numbers)
- **Database**: SQLite via Prisma ORM
- **Charts**: Recharts
- **Celebrations**: Canvas-Confetti
- **Icons**: Lucide React
