"use client";

import React from "react";
import {
  Award,
  Crown,
  Flame,
  PieChart as PieChartIcon,
  BarChart2,
  TrendingUp,
  Sparkles,
  Zap,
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
}

export function StatsAwards({
  badges,
  standings,
  gameTypes,
  sessions,
  onSelectPlayer,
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
  }));

  const COLORS = ["#f59e0b", "#10b981", "#6366f1", "#ec4899", "#8b5cf6", "#06b6d4", "#f97316", "#eab308"];

  return (
    <div className="space-y-8">
      {/* 1. Trophy & Badges Showcase */}
      <div className="space-y-3">
        <div className="flex items-center space-x-2">
          <Award className="w-5 h-5 text-amber-400" />
          <h3 className="font-display font-black text-lg text-white">
            Hall of Fame & Player Badges
          </h3>
        </div>
        <p className="text-xs text-slate-400">
          Dynamically awarded accolades based on ongoing league analytics and match moments.
        </p>

        {badges.length === 0 ? (
          <div className="p-8 text-center bg-slate-900/40 rounded-2xl border border-dashed border-slate-800 text-xs text-slate-500">
            Play more matches to unlock dynamic league awards!
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {badges.map((badge) => (
              <div
                key={badge.id}
                onClick={() => onSelectPlayer(badge.playerId)}
                className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800/80 hover:border-amber-400/50 hover:shadow-lg hover:shadow-amber-500/10 transition-all cursor-pointer group flex items-start space-x-3.5"
              >
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500/20 to-slate-800 border border-amber-500/30 flex items-center justify-center text-2xl shadow-inner shrink-0 group-hover:scale-110 transition-transform">
                  {badge.icon}
                </div>
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="font-display font-bold text-sm text-white group-hover:text-amber-400 transition-colors truncate">
                      {badge.title}
                    </h4>
                    <span className="text-[10px] font-black text-amber-400 bg-amber-950/80 px-2 py-0.5 rounded-full border border-amber-500/30 shrink-0">
                      {badge.metric}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-snug">
                    {badge.description}
                  </p>
                  <div className="flex items-center space-x-1.5 pt-1 text-xs text-slate-300">
                    <span>{badge.playerAvatar}</span>
                    <span className="font-semibold text-slate-200">
                      {badge.playerName}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2. Mini Leaderboards */}
      <div className="space-y-3">
        <div className="flex items-center space-x-2">
          <Zap className="w-5 h-5 text-amber-400" />
          <h3 className="font-display font-black text-lg text-white">
            League Leaderboards
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Win Rate */}
          <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 backdrop-blur-md space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 block">
              Highest Win Rate (Min 3 P)
            </span>
            <div className="space-y-2">
              {winRateLeaderboard.map((item, idx) => (
                <div
                  key={item.player.id}
                  onClick={() => onSelectPlayer(item.player.id)}
                  className="flex items-center justify-between p-2 rounded-xl bg-slate-950/60 hover:bg-slate-800/80 transition cursor-pointer text-xs"
                >
                  <div className="flex items-center space-x-2">
                    <span className="w-5 text-center font-bold text-slate-500">
                      #{idx + 1}
                    </span>
                    <span>{item.player.avatar}</span>
                    <span className="font-semibold text-slate-200">
                      {item.player.name}
                    </span>
                  </div>
                  <span className="font-bold text-emerald-400 tabular-nums">
                    {formatWinRate(item.winRate)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Most Played */}
          <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 backdrop-blur-md space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400 block">
              Ironman (Most Played)
            </span>
            <div className="space-y-2">
              {mostPlayedLeaderboard.map((item, idx) => (
                <div
                  key={item.player.id}
                  onClick={() => onSelectPlayer(item.player.id)}
                  className="flex items-center justify-between p-2 rounded-xl bg-slate-950/60 hover:bg-slate-800/80 transition cursor-pointer text-xs"
                >
                  <div className="flex items-center space-x-2">
                    <span className="w-5 text-center font-bold text-slate-500">
                      #{idx + 1}
                    </span>
                    <span>{item.player.avatar}</span>
                    <span className="font-semibold text-slate-200">
                      {item.player.name}
                    </span>
                  </div>
                  <span className="font-bold text-amber-400 tabular-nums">
                    {item.played} matches
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Longest Streak */}
          <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 backdrop-blur-md space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-red-400 block">
              Longest Win Streak
            </span>
            <div className="space-y-2">
              {longestStreakLeaderboard.map((item, idx) => (
                <div
                  key={item.player.id}
                  onClick={() => onSelectPlayer(item.player.id)}
                  className="flex items-center justify-between p-2 rounded-xl bg-slate-950/60 hover:bg-slate-800/80 transition cursor-pointer text-xs"
                >
                  <div className="flex items-center space-x-2">
                    <span className="w-5 text-center font-bold text-slate-500">
                      #{idx + 1}
                    </span>
                    <span>{item.player.avatar}</span>
                    <span className="font-semibold text-slate-200">
                      {item.player.name}
                    </span>
                  </div>
                  <span className="font-bold text-red-400 tabular-nums">
                    🔥 {item.longestStreak} in a row
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Visual Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Win Share Donut Chart */}
        <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 backdrop-blur-md space-y-3">
          <div className="flex items-center space-x-2">
            <PieChartIcon className="w-4 h-4 text-amber-400" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              League Win Distribution
            </h4>
          </div>

          <div className="h-60 w-full flex items-center justify-center">
            {winShareData.length === 0 ? (
              <span className="text-xs text-slate-500">No wins recorded yet</span>
            ) : (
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
                      backgroundColor: "#0f172a",
                      border: "1px solid #334155",
                      borderRadius: "12px",
                      fontSize: "11px",
                    }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    iconSize={8}
                    formatter={(val) => <span className="text-[10px] text-slate-300">{val}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Game Popularity Bar Chart */}
        <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 backdrop-blur-md space-y-3">
          <div className="flex items-center space-x-2">
            <BarChart2 className="w-4 h-4 text-emerald-400" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Game Type Popularity (Sessions)
            </h4>
          </div>

          <div className="h-60 w-full">
            {gamePopularityData.length === 0 ? (
              <span className="text-xs text-slate-500">No games created</span>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={gamePopularityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      border: "1px solid #334155",
                      borderRadius: "12px",
                      fontSize: "11px",
                    }}
                  />
                  <Bar dataKey="sessions" radius={[8, 8, 0, 0]}>
                    {gamePopularityData.map((entry, index) => (
                      <Cell key={`bar-${index}`} fill={entry.fill || "#3b82f6"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
