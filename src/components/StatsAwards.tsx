"use client";

import React from "react";
import {
  Award,
  Crown,
  Flame,
  PieChart as PieChartIcon,
  BarChart2,
  Lock,
  Sparkles,
  Zap,
  Target,
  Plus,
  Play,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { LeagueBadge, PlayerStanding, GameTypeData, SessionData } from "@/lib/standings";
import { formatWinRate } from "@/lib/utils";

interface StatsAwardsProps {
  badges: LeagueBadge[];
  standings: PlayerStanding[];
  gameTypes: GameTypeData[];
  sessions: SessionData[];
  onSelectPlayer: (playerId: string) => void;
  onLoadDemoData?: () => void;
  onOpenAddSession?: () => void;
}

// 6 Official Prestige Accolades in Full House League
const TROPHY_CATALOG = [
  {
    id: "poker_face",
    title: "Poker Face",
    icon: "♠️",
    description: "Master of the felt with the most 1st-place Texas Hold'em tournament wins.",
    criteria: "Win the most Texas Hold'em matches",
    color: "#059669",
  },
  {
    id: "hot_streak",
    title: "Hot Streak",
    icon: "🔥",
    description: "Unstoppable momentum: highest consecutive match winning streak.",
    criteria: "Win 2+ consecutive matches",
    color: "#ef4444",
  },
  {
    id: "bluff_master",
    title: "Bluff Master",
    icon: "🎭",
    description: "Supreme deception and tell-reading champion in Bluff / Cheat games.",
    criteria: "Win the most Bluff / Cheat matches",
    color: "#7c3aed",
  },
  {
    id: "mr_consistent",
    title: "Mr. Consistent",
    icon: "🎯",
    description: "Reliability royalty: highest top-3 podium finish percentage across all games.",
    criteria: "Min. 3 matches, highest podium %",
    color: "#f59e0b",
  },
  {
    id: "wooden_spoon",
    title: "Wooden Spoon",
    icon: "🥄",
    description: "The Good Sport Award for enduring character-building defeats with honor.",
    criteria: "Min. 3 matches, most non-podiums",
    color: "#64748b",
  },
  {
    id: "comeback_king",
    title: "Comeback King",
    icon: "👑",
    description: "Hottest form surge: most wins across the last 3 league game nights.",
    criteria: "Surge with wins in recent matches",
    color: "#eab308",
  },
];

export function StatsAwards({
  badges,
  standings,
  gameTypes,
  sessions,
  onSelectPlayer,
  onLoadDemoData,
  onOpenAddSession,
}: StatsAwardsProps) {
  // Leaderboards
  // 1. Highest Win Rate (min 3 games)
  const qualifiedForWinRate = standings.filter((s) => s.played >= 3);
  const winRateLeaderboard = [...qualifiedForWinRate]
    .sort((a, b) => b.winRate - a.winRate)
    .slice(0, 3);

  // 2. Most Matches Played
  const mostPlayedLeaderboard = [...standings]
    .sort((a, b) => b.played - a.played)
    .slice(0, 3);

  // 3. Longest Streak
  const longestStreakLeaderboard = [...standings]
    .filter((s) => s.longestStreak > 0)
    .sort((a, b) => b.longestStreak - a.longestStreak)
    .slice(0, 3);

  // Chart 1: Win Share Pie Data (wins by player)
  const winShareData = standings
    .filter((s) => s.won > 0)
    .map((s) => ({
      name: s.player.name,
      value: s.won,
      color: s.player.color,
    }));

  // Chart 2: Game Popularity Bar Data (sessions per game)
  const gamePopularityData = gameTypes.map((g) => ({
    name: g.name.length > 12 ? g.name.substring(0, 10) + "..." : g.name,
    fullName: g.name,
    sessions: sessions.filter((s) => s.gameTypeId === g.id).length,
    icon: g.icon,
    fill: g.accentColor,
    id: g.id,
  }));

  const hasAnyMatches = sessions.length > 0;
  const hasAnyWins = winShareData.length > 0;
  const COLORS = ["#f59e0b", "#10b981", "#6366f1", "#ec4899", "#8b5cf6", "#06b6d4", "#f97316", "#eab308"];

  return (
    <div className="space-y-8">
      {/* 1. Header & Dynamic Trophy Room */}
      <div className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center text-slate-950 shadow-lg shadow-amber-500/20 font-bold">
              <Award className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <h3 className="font-display font-black text-xl text-white tracking-tight flex items-center gap-2">
                <span>Hall of Fame & League Awards</span>
                <span className="text-[10px] uppercase font-bold text-amber-400 bg-amber-950/80 border border-amber-500/40 px-2.5 py-0.5 rounded-full">
                  6 Accolades
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Dynamic prestige badges calculated in real-time from every match, streak, and podium finish.
              </p>
            </div>
          </div>

          {!hasAnyMatches && onLoadDemoData && (
            <button
              onClick={onLoadDemoData}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/40 transition cursor-pointer flex items-center gap-2 shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>🎲 Load Demo Matches to Unlock Badges</span>
            </button>
          )}
        </div>

        {/* Empty State Banner when 0 matches exist */}
        {!hasAnyMatches && (
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-slate-900 to-emerald-500/10 border border-amber-500/30 backdrop-blur-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-xl shrink-0">
                🏆
              </div>
              <div>
                <h4 className="font-display font-bold text-sm text-white flex items-center gap-2">
                  <span>The Hall of Fame is waiting for its first champions</span>
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Play card games to unlock dynamic trophies, or load realistic demo data to see live badges immediately.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              {onLoadDemoData && (
                <button
                  onClick={onLoadDemoData}
                  className="flex-1 sm:flex-none px-3.5 py-1.5 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 transition cursor-pointer"
                >
                  Load 40 Demo Matches
                </button>
              )}
              {onOpenAddSession && (
                <button
                  onClick={onOpenAddSession}
                  className="flex-1 sm:flex-none px-3.5 py-1.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer"
                >
                  + Record Match
                </button>
              )}
            </div>
          </div>
        )}

        {/* 6 Prestige Badge Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {TROPHY_CATALOG.map((trophy) => {
            const activeBadge = badges.find((b) => b.id === trophy.id);
            const isUnlocked = Boolean(activeBadge);

            return (
              <div
                key={trophy.id}
                onClick={() => {
                  if (activeBadge) {
                    onSelectPlayer(activeBadge.playerId);
                  }
                }}
                className={`p-4 rounded-2xl border transition-all duration-200 relative overflow-hidden flex flex-col justify-between ${
                  isUnlocked
                    ? "bg-gradient-to-br from-slate-900 via-slate-900/90 to-slate-950 border-amber-500/50 hover:border-amber-400 hover:shadow-xl hover:shadow-amber-500/10 cursor-pointer group"
                    : "bg-slate-900/50 border-slate-800/80 hover:border-slate-700/80"
                }`}
              >
                {/* Subtle background glow for unlocked cards */}
                {isUnlocked && (
                  <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
                )}

                <div>
                  {/* Top Bar: Icon, Title, Status */}
                  <div className="flex items-start justify-between gap-3 mb-2.5">
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-inner shrink-0 ${
                          isUnlocked
                            ? "bg-gradient-to-br from-amber-500/25 to-slate-800 border border-amber-500/40 group-hover:scale-105 transition-transform"
                            : "bg-slate-950/80 border border-slate-800 text-slate-500"
                        }`}
                      >
                        {trophy.icon}
                      </div>
                      <div>
                        <h4
                          className={`font-display font-bold text-sm tracking-tight ${
                            isUnlocked
                              ? "text-white group-hover:text-amber-400 transition-colors"
                              : "text-slate-200"
                          }`}
                        >
                          {trophy.title}
                        </h4>
                        <span className="text-[10px] text-slate-400 block mt-0.5">
                          {trophy.criteria}
                        </span>
                      </div>
                    </div>

                    {/* Metric pill */}
                    {isUnlocked ? (
                      <span className="text-[10px] font-black text-amber-400 bg-amber-950/80 px-2 py-0.5 rounded-full border border-amber-500/40 shrink-0">
                        {activeBadge?.metric}
                      </span>
                    ) : (
                      <span className="text-[10px] font-semibold text-slate-400 bg-slate-950 px-2 py-0.5 rounded-full border border-slate-800 flex items-center gap-1 shrink-0">
                        <Lock className="w-2.5 h-2.5" />
                        <span>Awaiting</span>
                      </span>
                    )}
                  </div>

                  {/* Description */}
                  <p className="text-xs text-slate-300 leading-relaxed mb-3">
                    {trophy.description}
                  </p>
                </div>

                {/* Footer: Holder or locked status */}
                <div className="pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  {isUnlocked && activeBadge ? (
                    <div className="flex items-center space-x-2">
                      <span className="text-base">{activeBadge.playerAvatar}</span>
                      <span className="font-bold text-slate-100 group-hover:text-amber-300 transition-colors">
                        {activeBadge.playerName}
                      </span>
                      <span className="text-[10px] text-emerald-400 font-semibold">• Current Holder</span>
                    </div>
                  ) : (
                    <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                      <span>Play league matches to claim this title</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Mini Leaderboards */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Zap className="w-4 h-4" />
          </div>
          <h3 className="font-display font-black text-lg text-white">
            League Leaderboards
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Win Rate */}
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/90 backdrop-blur-md space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5" />
                  <span>Highest Win Rate (Min 3 P)</span>
                </span>
              </div>

              {winRateLeaderboard.length > 0 ? (
                <div className="space-y-2">
                  {winRateLeaderboard.map((item, idx) => (
                    <div
                      key={item.player.id}
                      onClick={() => onSelectPlayer(item.player.id)}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/70 hover:bg-slate-800/80 transition cursor-pointer text-xs border border-slate-800/50"
                    >
                      <div className="flex items-center space-x-2">
                        <span className="w-5 text-center font-bold text-slate-500">
                          #{idx + 1}
                        </span>
                        <span>{item.player.avatar}</span>
                        <span className="font-semibold text-slate-100">
                          {item.player.name}
                        </span>
                      </div>
                      <span className="font-bold text-emerald-400 tabular-nums">
                        {formatWinRate(item.winRate)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-6 text-center space-y-2">
                  <div className="w-9 h-9 rounded-full bg-slate-800/60 flex items-center justify-center mx-auto text-slate-400">
                    <Target className="w-4 h-4" />
                  </div>
                  <p className="text-xs text-slate-300 font-medium">Unlocks after 3 matches</p>
                  <p className="text-[11px] text-slate-400 max-w-[200px] mx-auto">
                    {standings.length > 0
                      ? `${standings.length} players currently competing towards minimum matches.`
                      : "Record matches to calculate win rates."}
                  </p>
                </div>
              )}
            </div>

            <div className="text-[10px] text-slate-400 pt-2 border-t border-slate-800">
              Only players with ≥ 3 matches qualify
            </div>
          </div>

          {/* Most Played (Ironman) */}
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/90 backdrop-blur-md space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                  <Crown className="w-3.5 h-3.5" />
                  <span>Ironman (Most Played)</span>
                </span>
              </div>

              <div className="space-y-2">
                {mostPlayedLeaderboard.slice(0, 3).map((item, idx) => (
                  <div
                    key={item.player.id}
                    onClick={() => onSelectPlayer(item.player.id)}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/70 hover:bg-slate-800/80 transition cursor-pointer text-xs border border-slate-800/50"
                  >
                    <div className="flex items-center space-x-2">
                      <span className="w-5 text-center font-bold text-slate-500">
                        #{idx + 1}
                      </span>
                      <span>{item.player.avatar}</span>
                      <span className="font-semibold text-slate-100">
                        {item.player.name}
                      </span>
                    </div>
                    <span className="font-bold text-amber-400 tabular-nums">
                      {item.played} {item.played === 1 ? "match" : "matches"}
                    </span>
                  </div>
                ))}
                {mostPlayedLeaderboard.length === 0 && (
                  <div className="py-6 text-center text-xs text-slate-400">
                    No active players in league
                  </div>
                )}
              </div>
            </div>

            <div className="text-[10px] text-slate-400 pt-2 border-t border-slate-800">
              Total sessions across all game types
            </div>
          </div>

          {/* Longest Streak */}
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/90 backdrop-blur-md space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5" />
                  <span>Longest Win Streak</span>
                </span>
              </div>

              {longestStreakLeaderboard.length > 0 ? (
                <div className="space-y-2">
                  {longestStreakLeaderboard.map((item, idx) => (
                    <div
                      key={item.player.id}
                      onClick={() => onSelectPlayer(item.player.id)}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/70 hover:bg-slate-800/80 transition cursor-pointer text-xs border border-slate-800/50"
                    >
                      <div className="flex items-center space-x-2">
                        <span className="w-5 text-center font-bold text-slate-500">
                          #{idx + 1}
                        </span>
                        <span>{item.player.avatar}</span>
                        <span className="font-semibold text-slate-100">
                          {item.player.name}
                        </span>
                      </div>
                      <span className="font-bold text-rose-400 tabular-nums flex items-center gap-1">
                        <span>🔥</span>
                        <span>{item.longestStreak} in a row</span>
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-6 text-center space-y-2">
                  <div className="w-9 h-9 rounded-full bg-slate-800/60 flex items-center justify-center mx-auto text-rose-400">
                    <Flame className="w-4 h-4" />
                  </div>
                  <p className="text-xs text-slate-300 font-medium">No streaks active yet</p>
                  <p className="text-[11px] text-slate-400 max-w-[200px] mx-auto">
                    Win 2 consecutive matches to start your streak and take the #1 crown.
                  </p>
                </div>
              )}
            </div>

            <div className="text-[10px] text-slate-400 pt-2 border-t border-slate-800">
              Highest consecutive 1st place wins
            </div>
          </div>
        </div>
      </div>

      {/* 3. Visual Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Win Share Donut Chart */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800/90 backdrop-blur-md space-y-3 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <PieChartIcon className="w-4 h-4 text-amber-400" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                League Win Distribution
              </h4>
            </div>
            {hasAnyWins && (
              <span className="text-[10px] text-slate-400">
                {winShareData.reduce((acc, curr) => acc + curr.value, 0)} total wins
              </span>
            )}
          </div>

          <div className="h-60 w-full flex items-center justify-center">
            {hasAnyWins ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={winShareData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {winShareData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.color || COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#070a13",
                      borderColor: "#334155",
                      borderRadius: "12px",
                      fontSize: "11px",
                      color: "#f8fafc",
                    }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    iconSize={8}
                    formatter={(val) => <span className="text-[10px] text-slate-300">{val}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center py-6 space-y-3">
                <div className="w-14 h-14 rounded-full bg-slate-950 border border-slate-800 flex items-center justify-center text-xl mx-auto shadow-inner">
                  ♠️ ♥️ ♦️ ♣️
                </div>
                <div>
                  <h5 className="text-xs font-bold text-slate-300">No Tournament Wins Yet</h5>
                  <p className="text-[11px] text-slate-400 max-w-xs mx-auto mt-0.5">
                    Win share proportions will appear automatically once match results are recorded.
                  </p>
                </div>
                {onOpenAddSession && (
                  <button
                    onClick={onOpenAddSession}
                    className="px-3 py-1 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-bold transition cursor-pointer"
                  >
                    + Record First Win
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Game Popularity Chart or Game Roster */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800/90 backdrop-blur-md space-y-3 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <BarChart2 className="w-4 h-4 text-emerald-400" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                Game Type Popularity (Sessions)
              </h4>
            </div>
            <span className="text-[10px] text-slate-400">
              {gameTypes.length} Card Games Configured
            </span>
          </div>

          <div className="h-60 w-full flex items-center justify-center">
            {hasAnyMatches && gamePopularityData.some((g) => g.sessions > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={gamePopularityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#070a13",
                      borderColor: "#334155",
                      borderRadius: "12px",
                      fontSize: "11px",
                      color: "#f8fafc",
                    }}
                  />
                  <Bar dataKey="sessions" radius={[8, 8, 0, 0]}>
                    {gamePopularityData.map((entry, index) => (
                      <Cell key={`bar-${index}`} fill={entry.fill || "#3b82f6"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full space-y-2">
                <p className="text-[11px] text-slate-400 text-center mb-3">
                  Select a card game to record the opening match of the season:
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {gameTypes.slice(0, 4).map((game) => (
                    <div
                      key={game.id}
                      onClick={onOpenAddSession}
                      className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-amber-400/50 transition cursor-pointer flex items-center space-x-2 group"
                    >
                      <span className="text-lg">{game.icon}</span>
                      <div className="min-w-0 flex-1">
                        <span className="text-xs font-bold text-slate-200 group-hover:text-amber-400 truncate block">
                          {game.name}
                        </span>
                        <span className="text-[10px] text-slate-400 block">
                          0 matches • Ready
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
