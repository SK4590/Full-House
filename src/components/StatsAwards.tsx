"use client";

import React from "react";
import {
  Crown,
  Shield,
  Flame,
  PieChart as PieChartIcon,
  BarChart2,
  Sparkles,
  Zap,
  Target,
  Trophy,
  Swords,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  LeagueBadge,
  PlayerStanding,
  GameTypeData,
  SessionData,
  SemesterChampionship,
} from "@/lib/standings";
import { cn, formatWinRate } from "@/lib/utils";

interface StatsAwardsProps {
  badges: LeagueBadge[];
  standings: PlayerStanding[];
  gameTypes: GameTypeData[];
  sessions: SessionData[];
  championships?: SemesterChampionship[];
  onSelectPlayer: (playerId: string) => void;
  onLoadDemoData?: () => void;
  onOpenAddSession?: () => void;
}

const CHART_COLORS = [
  "#3b82f6", // blue
  "#10b981", // emerald
  "#8b5cf6", // violet
  "#f59e0b", // amber
  "#ec4899", // pink
  "#06b6d4", // cyan
  "#f97316", // orange
  "#64748b", // slate
];

/**
 * Tones down raw neon RGB hex values (like #ff0000 / #0000ff) so charts stay cohesive across themes.
 */
function softenGameColor(hex?: string): string {
  if (!hex) return "#3b82f6";
  const normalized = hex.trim().toLowerCase();
  if (normalized === "#ff0000") return "#d94854";
  if (normalized === "#0000ff") return "#3b6fd8";
  if (normalized === "#00ff00") return "#16a34a";
  return hex;
}

export function StatsAwards({
  standings,
  gameTypes,
  sessions,
  championships = [],
  onSelectPlayer,
  onLoadDemoData,
  onOpenAddSession,
}: StatsAwardsProps) {
  const hasMatches = sessions.length > 0 && standings.length > 0;
  const defendingChampion = championships[0] || null;

  // 1. Top Accolade Holders
  // League Champion (most points)
  const topPoints = standings[0] || null;

  // Most Wins
  const topWins = [...standings].sort((a, b) => b.won - a.won || b.points - a.points)[0] || null;

  // Best Win Rate (min 2 matches, fallback to 1)
  const qualifiedForWinRate = standings.filter((s) => s.played >= 2);
  const bestWinRate =
    (qualifiedForWinRate.length > 0 ? qualifiedForWinRate : standings)
      .filter((s) => s.played > 0)
      .sort((a, b) => b.winRate - a.winRate || b.won - a.won)[0] || null;

  // Longest Streak
  const bestStreak =
    [...standings]
      .filter((s) => s.longestStreak > 0)
      .sort((a, b) => b.longestStreak - a.longestStreak || b.currentStreak - a.currentStreak)[0] || null;

  const keyAwards = [
    {
      id: "leader",
      title: "League Leader",
      icon: "👑",
      badgeIcon: Crown,
      badgeColor: "text-amber-400 bg-amber-400/10 border-amber-400/30",
      player: topPoints?.player,
      metric: topPoints ? `${topPoints.points} pts` : "--",
      subtitle: topPoints ? `Rank 1 • ${topPoints.won} wins` : "Awaiting matches",
      playerId: topPoints?.player.id,
    },
    {
      id: "wins",
      title: "Most Victories",
      icon: "🏆",
      badgeIcon: Trophy,
      badgeColor: "text-blue-400 bg-blue-400/10 border-blue-400/30",
      player: topWins?.player,
      metric: topWins && topWins.won > 0 ? `${topWins.won} wins` : "--",
      subtitle: topWins && topWins.won > 0 ? `${formatWinRate(topWins.winRate)} win rate` : "No wins yet",
      playerId: topWins?.player.id,
    },
    {
      id: "winrate",
      title: "Best Win Rate",
      icon: "🎯",
      badgeIcon: Target,
      badgeColor: "text-emerald-400 bg-emerald-400/10 border-emerald-400/30",
      player: bestWinRate?.player,
      metric: bestWinRate && bestWinRate.won > 0 ? formatWinRate(bestWinRate.winRate) : "--",
      subtitle: bestWinRate ? `${bestWinRate.played} matches played` : "Min. 2 matches",
      playerId: bestWinRate?.player.id,
    },
    {
      id: "streak",
      title: "Longest Streak",
      icon: "🔥",
      badgeIcon: Flame,
      badgeColor: "text-rose-400 bg-rose-400/10 border-rose-400/30",
      player: bestStreak?.player,
      metric: bestStreak ? `${bestStreak.longestStreak} in a row` : "--",
      subtitle: bestStreak ? `Consecutive 1st places` : "Win 2 in a row",
      playerId: bestStreak?.player.id,
    },
  ];

  // 2. Stat Leaders (Top 3 per category)
  const leadersByPoints = [...standings].sort((a, b) => b.points - a.points).slice(0, 3);
  const leadersByWins = [...standings].sort((a, b) => b.won - a.won || b.points - a.points).slice(0, 3);
  const leadersByWinRate = [...qualifiedForWinRate]
    .sort((a, b) => b.winRate - a.winRate || b.won - a.won)
    .slice(0, 3);
  const leadersByPlayed = [...standings].sort((a, b) => b.played - a.played).slice(0, 3);

  // 3. Chart Data
  const winners = standings.filter((s) => s.won > 0);
  const allSameColor =
    winners.length > 1 &&
    winners.every((s) => s.player.color?.toLowerCase() === winners[0].player.color?.toLowerCase());
  const assignedColors = new Set<string>();

  const winShareData = winners.map((s, idx) => {
    let color = s.player.color;
    if (allSameColor || !color || assignedColors.has(color.toLowerCase())) {
      const available = CHART_COLORS.find((c) => !assignedColors.has(c.toLowerCase()));
      color = available || CHART_COLORS[idx % CHART_COLORS.length];
    }
    assignedColors.add(color.toLowerCase());
    return {
      name: s.player.name,
      avatar: s.player.avatar,
      value: s.won,
      color,
    };
  });

  const gamePopularityData = gameTypes
    .map((g) => ({
      name: g.name.length > 12 ? g.name.substring(0, 10) + "…" : g.name,
      fullName: g.name,
      sessions: sessions.filter((s) => s.gameTypeId === g.id).length,
      icon: g.icon,
      fill: softenGameColor(g.accentColor),
    }))
    .filter((g) => g.sessions > 0)
    .sort((a, b) => b.sessions - a.sessions);

  const maxGameSessions = Math.max(1, ...gamePopularityData.map((g) => g.sessions));

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header (matches STANDINGS header bar across the app) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 bg-white/90 dark:bg-slate-900/75 p-3 sm:p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800/80 backdrop-blur-xl fh-surface transition-colors">
        <div className="flex items-center justify-between gap-2.5 min-w-0">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <div
              className="w-1.5 h-5 sm:h-6 rounded-full shrink-0 shadow-xs"
              style={{ background: "linear-gradient(to bottom, #f59e0b, #d97706)" }}
            />
            <h1 className="text-xl sm:text-2xl font-black font-display tracking-tight text-slate-900 dark:text-white uppercase leading-none">
              Awards &amp; Stats
            </h1>
          </div>

          <span className="sm:hidden text-[10px] font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 px-2 py-1 rounded-lg tabular-nums shrink-0">
            {sessions.length} {sessions.length === 1 ? "Match" : "Matches"}
          </span>
        </div>

        <div className="hidden sm:flex items-center justify-end gap-2 shrink-0">
          <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 px-2.5 py-1 rounded-xl tabular-nums">
            {sessions.length} {sessions.length === 1 ? "Match" : "Matches"} Logged
          </span>

          {!hasMatches && onLoadDemoData && (
            <button
              onClick={onLoadDemoData}
              className="px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-blue-600 dark:text-blue-400 border border-slate-200 dark:border-slate-700 transition cursor-pointer flex items-center gap-1.5 shadow-2xs"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Load Demo Data</span>
            </button>
          )}
        </div>
      </div>

      {/* Empty State Banner when 0 matches */}
      {!hasMatches && (
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700/80 flex items-center justify-center text-xl shrink-0">
              🏆
            </div>
            <div>
              <h4 className="font-semibold text-xs text-white">
                No league matches recorded yet
              </h4>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Record your card game sessions or load sample data to unlock live statistics.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {onLoadDemoData && (
              <button
                onClick={onLoadDemoData}
                className="flex-1 sm:flex-none px-3 py-1.5 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition cursor-pointer shadow-sm"
              >
                Load Sample League
              </button>
            )}
            {onOpenAddSession && (
              <button
                onClick={onOpenAddSession}
                className="flex-1 sm:flex-none px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition cursor-pointer"
              >
                + Record Match
              </button>
            )}
          </div>
        </div>
      )}

      {/* DEFENDING CHAMPION SPOTLIGHT (Styled consistently with League & Awards cards) */}
      <div
        onClick={() => {
          if (defendingChampion?.champion.id) onSelectPlayer(defendingChampion.champion.id);
        }}
        className={cn(
          "p-3.5 sm:p-4 rounded-2xl border border-l-4 transition-all duration-150 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white/90 dark:bg-slate-900/75 backdrop-blur-xl fh-surface",
          defendingChampion
            ? "border-slate-200/90 dark:border-slate-800/80 border-l-amber-500 dark:border-l-amber-400 hover:border-slate-300 dark:hover:border-slate-700 cursor-pointer active:scale-[0.99]"
            : "border-slate-200/90 dark:border-slate-800/80 border-l-slate-300 dark:border-l-slate-700"
        )}
      >
        <div className="flex items-center gap-3 min-w-0 w-full sm:w-auto">
          <div
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-xl shrink-0 border border-slate-200 dark:border-slate-700/80 ring-1 ring-amber-400/40 shadow-xs"
            style={{
              backgroundColor: defendingChampion?.champion.color
                ? `${defendingChampion.champion.color}24`
                : undefined,
            }}
          >
            {defendingChampion ? defendingChampion.champion.avatar || "♠️" : "🛡️"}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center flex-wrap gap-1.5 sm:gap-2">
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 flex items-center gap-1">
                <Shield className="w-3.5 h-3.5 shrink-0" />
                <span>Defending Champion</span>
              </span>
              {defendingChampion && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-400/10 text-amber-700 dark:text-amber-400 border border-amber-400/30 shrink-0">
                  {defendingChampion.seasonName}
                </span>
              )}
            </div>
            {defendingChampion ? (
              <div className="flex items-baseline flex-wrap gap-x-2 gap-y-0.5 mt-0.5">
                <span className="text-base sm:text-lg font-black font-display text-slate-900 dark:text-white truncate max-w-full">
                  {defendingChampion.champion.name}
                </span>
                <span className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 shrink-0">
                  {defendingChampion.played} matches played
                </span>
              </div>
            ) : (
              <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5">
                Complete a semester to crown a defending champion
              </span>
            )}
          </div>
        </div>

        {defendingChampion && (
          <div className="grid grid-cols-3 gap-2 w-full sm:w-auto shrink-0 pt-2.5 sm:pt-0 border-t sm:border-t-0 border-slate-200/80 dark:border-slate-800/80">
            <div className="bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800/60 rounded-xl px-2.5 sm:px-3 py-1.5 text-center">
              <span className="text-[9px] uppercase font-bold text-slate-500 dark:text-slate-400 block">Points</span>
              <span className="text-xs sm:text-sm font-black font-display text-amber-600 dark:text-amber-400 tabular-nums">
                {defendingChampion.points}
              </span>
            </div>
            <div className="bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800/60 rounded-xl px-2.5 sm:px-3 py-1.5 text-center">
              <span className="text-[9px] uppercase font-bold text-slate-500 dark:text-slate-400 block">Wins</span>
              <span className="text-xs sm:text-sm font-black font-display text-emerald-600 dark:text-emerald-400 tabular-nums">
                {defendingChampion.won}
              </span>
            </div>
            <div className="bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800/60 rounded-xl px-2.5 sm:px-3 py-1.5 text-center">
              <span className="text-[9px] uppercase font-bold text-slate-500 dark:text-slate-400 block">Win %</span>
              <span className="text-xs sm:text-sm font-black font-display text-slate-800 dark:text-slate-200 tabular-nums">
                {formatWinRate(defendingChampion.winRate)}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* 1. TOP 4 KEY ACCOLADES (Symmetrical 2x2 on Phone/Tablet, 4-col on Desktop) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        {keyAwards.map((award) => {
          const hasWinner = Boolean(award.player && award.metric !== "--");
          return (
            <div
              key={award.id}
              onClick={() => {
                if (award.playerId) onSelectPlayer(award.playerId);
              }}
              className={cn(
                "p-3 sm:p-3.5 rounded-2xl border backdrop-blur-xl fh-surface transition-all duration-150 flex flex-col justify-between gap-2 sm:gap-2.5",
                hasWinner
                  ? "bg-white/90 dark:bg-slate-900/75 border-slate-200/90 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700 cursor-pointer active:scale-[0.98]"
                  : "bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800/80"
              )}
            >
              {/* Header: Uniform single-line label on phone, top-right badge on sm:+ */}
              <div className="flex items-center justify-between gap-1.5">
                <span className="text-[11px] sm:text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1 min-w-0 truncate">
                  <span className="shrink-0">{award.icon}</span>
                  <span className="truncate">{award.title}</span>
                </span>
                <span className={`hidden sm:inline-flex text-[10px] font-bold px-2 py-0.5 rounded-md border shrink-0 ${award.badgeColor}`}>
                  {award.metric}
                </span>
              </div>

              {/* Player / Status */}
              <div>
                {hasWinner && award.player ? (
                  <div className="flex items-center space-x-2">
                    <span className="text-lg sm:text-xl shrink-0">{award.player.avatar}</span>
                    <div className="min-w-0 flex-1">
                      <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white block truncate">
                        {award.player.name}
                      </span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block truncate">
                        {award.subtitle}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div>
                    <span className="text-xs text-slate-500 font-medium block">
                      Awaiting leader
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-600 block truncate">
                      {award.subtitle}
                    </span>
                  </div>
                )}
              </div>

              {/* Consistent bottom badge on phone so all 4 grid cards align symmetrically */}
              <div className="sm:hidden pt-0.5">
                <span className={`inline-flex text-[10px] font-bold px-2 py-0.5 rounded-md border ${award.badgeColor}`}>
                  {award.metric}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* 2. STAT LEADERS PILLARS (Horizontal peek carousel on phone, 4-col grid on desktop) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <Zap className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              League Leaders
            </h3>
          </div>
          <span className="sm:hidden text-[10px] font-medium text-slate-500 dark:text-slate-400">
            Swipe cards →
          </span>
        </div>

        <div className="flex sm:grid sm:grid-cols-2 xl:grid-cols-4 gap-3 overflow-x-auto sm:overflow-visible snap-x snap-mandatory pb-1 sm:pb-0 no-scrollbar touch-scroll-x">
          {/* Points Pillar */}
          <div className="w-[82vw] max-w-[300px] sm:w-auto sm:max-w-none shrink-0 snap-start p-3.5 rounded-2xl bg-white/90 dark:bg-slate-900/75 border border-slate-200/90 dark:border-slate-800/80 backdrop-blur-xl fh-surface space-y-2.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
              Total Points
            </span>
            <div className="space-y-1.5">
              {leadersByPoints.map((item, idx) => (
                <div
                  key={item.player.id}
                  onClick={() => onSelectPlayer(item.player.id)}
                  className="min-h-[42px] flex items-center justify-between px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950/70 hover:bg-slate-100 dark:hover:bg-slate-800/80 active:scale-[0.99] transition cursor-pointer text-xs border border-slate-200/80 dark:border-slate-800/60"
                >
                  <div className="flex items-center space-x-2 min-w-0">
                    <span className="text-[10px] font-bold text-slate-500 w-3.5">{idx + 1}</span>
                    <span>{item.player.avatar}</span>
                    <span className="font-medium text-slate-800 dark:text-slate-200 truncate">{item.player.name}</span>
                  </div>
                  <span className="font-semibold text-slate-700 dark:text-slate-300 tabular-nums shrink-0">{item.points} pts</span>
                </div>
              ))}
              {leadersByPoints.length === 0 && (
                <p className="text-xs text-slate-500 py-3 text-center">No data</p>
              )}
            </div>
          </div>

          {/* Match Wins Pillar */}
          <div className="w-[82vw] max-w-[300px] sm:w-auto sm:max-w-none shrink-0 snap-start p-3.5 rounded-2xl bg-white/90 dark:bg-slate-900/75 border border-slate-200/90 dark:border-slate-800/80 backdrop-blur-xl fh-surface space-y-2.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
              Match Wins
            </span>
            <div className="space-y-1.5">
              {leadersByWins.map((item, idx) => (
                <div
                  key={item.player.id}
                  onClick={() => onSelectPlayer(item.player.id)}
                  className="min-h-[42px] flex items-center justify-between px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950/70 hover:bg-slate-100 dark:hover:bg-slate-800/80 active:scale-[0.99] transition cursor-pointer text-xs border border-slate-200/80 dark:border-slate-800/60"
                >
                  <div className="flex items-center space-x-2 min-w-0">
                    <span className="text-[10px] font-bold text-slate-500 w-3.5">{idx + 1}</span>
                    <span>{item.player.avatar}</span>
                    <span className="font-medium text-slate-800 dark:text-slate-200 truncate">{item.player.name}</span>
                  </div>
                  <span className="font-semibold text-slate-700 dark:text-slate-300 tabular-nums shrink-0">{item.won} wins</span>
                </div>
              ))}
              {leadersByWins.length === 0 && (
                <p className="text-xs text-slate-500 py-3 text-center">No data</p>
              )}
            </div>
          </div>

          {/* Win Rate Pillar */}
          <div className="w-[82vw] max-w-[300px] sm:w-auto sm:max-w-none shrink-0 snap-start p-3.5 rounded-2xl bg-white/90 dark:bg-slate-900/75 border border-slate-200/90 dark:border-slate-800/80 backdrop-blur-xl fh-surface space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                Win Rate
              </span>
              <span className="text-[10px] text-slate-500">Min 2 games</span>
            </div>
            <div className="space-y-1.5">
              {leadersByWinRate.map((item, idx) => (
                <div
                  key={item.player.id}
                  onClick={() => onSelectPlayer(item.player.id)}
                  className="min-h-[42px] flex items-center justify-between px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950/70 hover:bg-slate-100 dark:hover:bg-slate-800/80 active:scale-[0.99] transition cursor-pointer text-xs border border-slate-200/80 dark:border-slate-800/60"
                >
                  <div className="flex items-center space-x-2 min-w-0">
                    <span className="text-[10px] font-bold text-slate-500 w-3.5">{idx + 1}</span>
                    <span>{item.player.avatar}</span>
                    <span className="font-medium text-slate-800 dark:text-slate-200 truncate">{item.player.name}</span>
                  </div>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums shrink-0">
                    {formatWinRate(item.winRate)}
                  </span>
                </div>
              ))}
              {leadersByWinRate.length === 0 && (
                <p className="text-xs text-slate-500 py-3 text-center">Requires 2 matches</p>
              )}
            </div>
          </div>

          {/* Matches Played Pillar */}
          <div className="w-[82vw] max-w-[300px] sm:w-auto sm:max-w-none shrink-0 snap-start p-3.5 rounded-2xl bg-white/90 dark:bg-slate-900/75 border border-slate-200/90 dark:border-slate-800/80 backdrop-blur-xl fh-surface space-y-2.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
              Matches Played
            </span>
            <div className="space-y-1.5">
              {leadersByPlayed.map((item, idx) => (
                <div
                  key={item.player.id}
                  onClick={() => onSelectPlayer(item.player.id)}
                  className="min-h-[42px] flex items-center justify-between px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950/70 hover:bg-slate-100 dark:hover:bg-slate-800/80 active:scale-[0.99] transition cursor-pointer text-xs border border-slate-200/80 dark:border-slate-800/60"
                >
                  <div className="flex items-center space-x-2 min-w-0">
                    <span className="text-[10px] font-bold text-slate-500 w-3.5">{idx + 1}</span>
                    <span>{item.player.avatar}</span>
                    <span className="font-medium text-slate-800 dark:text-slate-200 truncate">{item.player.name}</span>
                  </div>
                  <span className="font-semibold text-slate-700 dark:text-slate-300 tabular-nums shrink-0">{item.played} matches</span>
                </div>
              ))}
              {leadersByPlayed.length === 0 && (
                <p className="text-xs text-slate-500 py-3 text-center">No data</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 3. VISUAL INSIGHTS (Clean Charts Grid) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Win Distribution Donut */}
        <div className="p-4 rounded-2xl bg-white/90 dark:bg-slate-900/75 border border-slate-200/90 dark:border-slate-800/80 backdrop-blur-xl fh-surface space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <PieChartIcon className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>Win Share</span>
            </span>
            {winShareData.length > 0 && (
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {winShareData.reduce((acc, c) => acc + c.value, 0)} total wins
              </span>
            )}
          </div>

          <div className="relative h-48 sm:h-52 w-full flex items-center justify-center">
            {winShareData.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <PieChart>
                    <Pie
                      data={winShareData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={75}
                      paddingAngle={3}
                      dataKey="value"
                      isAnimationActive={false}
                    >
                      {winShareData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#090d16",
                        borderColor: "#1e293b",
                        borderRadius: "10px",
                        fontSize: "11px",
                        color: "#f8fafc",
                      }}
                      formatter={(val: any, name: any) => [`${val} wins`, name]}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-xl font-black font-display text-slate-900 dark:text-white tabular-nums leading-none">
                    {winShareData.reduce((acc, c) => acc + c.value, 0)}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-0.5">
                    Wins
                  </span>
                </div>
              </>
            ) : (
              <div className="text-center py-6 text-xs text-slate-500">
                No match wins recorded yet
              </div>
            )}
          </div>

          {/* Quick Winners Legend (Clean 2-col grid on phone, centered wrap on sm:+) */}
          {winShareData.length > 0 && (
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center sm:justify-center gap-x-3 gap-y-1.5 sm:gap-2 pt-2.5 border-t border-slate-200/80 dark:border-slate-800/60">
              {winShareData.slice(0, 5).map((w) => (
                <div key={w.name} className="flex items-center justify-between sm:justify-start space-x-1.5 text-[11px] text-slate-700 dark:text-slate-300 min-w-0">
                  <span className="flex items-center space-x-1.5 min-w-0">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: w.color }} />
                    <span className="truncate">{w.name}</span>
                  </span>
                  <span className="text-slate-500 tabular-nums shrink-0">({w.value})</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sessions per Game: Clean horizontal bars on phone, full Recharts bar chart on sm:+ */}
        <div className="p-4 rounded-2xl bg-white/90 dark:bg-slate-900/75 border border-slate-200/90 dark:border-slate-800/80 backdrop-blur-xl fh-surface space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <BarChart2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>Matches by Game</span>
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
              {sessions.length} matches logged
            </span>
          </div>

          {gamePopularityData.length > 0 ? (
            <>
              {/* Phone: Crisp horizontal ranked bars (zero clipped X-axis labels) */}
              <div className="sm:hidden space-y-2">
                {gamePopularityData.map((g) => {
                  const barPct = Math.max(8, Math.round((g.sessions / maxGameSessions) * 100));
                  return (
                    <div
                      key={g.fullName}
                      className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800/60 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="flex items-center gap-1.5 min-w-0 font-medium text-slate-800 dark:text-slate-200">
                          <span className="shrink-0">{g.icon}</span>
                          <span className="truncate">{g.fullName}</span>
                        </span>
                        <span className="font-bold text-slate-900 dark:text-white tabular-nums shrink-0">
                          {g.sessions} {g.sessions === 1 ? "match" : "matches"}
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${barPct}%`, backgroundColor: g.fill }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Tablet/Desktop: Vertical Bar Chart + Footer */}
              <div className="hidden sm:block space-y-3">
                <div className="h-52 w-full flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                    <BarChart data={gamePopularityData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94a3b8" strokeOpacity={0.14} />
                      <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} interval={0} />
                      <YAxis stroke="#64748b" fontSize={10} tickLine={false} allowDecimals={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#090d16",
                          borderColor: "#1e293b",
                          borderRadius: "10px",
                          fontSize: "11px",
                          color: "#f8fafc",
                        }}
                        formatter={(val: any) => [`${val} matches`, "Sessions"]}
                      />
                      <Bar dataKey="sessions" radius={[6, 6, 0, 0]} isAnimationActive={false}>
                        {gamePopularityData.map((entry, index) => (
                          <Cell key={`bar-${index}`} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2 border-t border-slate-200/80 dark:border-slate-800/60 text-[11px] text-slate-500 dark:text-slate-400">
                  {gamePopularityData.map((g) => (
                    <div key={g.fullName} className="flex items-center space-x-1">
                      <span>{g.icon}</span>
                      <span className="text-slate-700 dark:text-slate-300">{g.fullName}:</span>
                      <span className="font-semibold text-slate-900 dark:text-white">{g.sessions}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="h-40 sm:h-52 flex items-center justify-center text-center py-6 text-xs text-slate-500">
              No card game matches recorded yet
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
