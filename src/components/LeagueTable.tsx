"use client";

import React, { useState } from "react";
import {
  ArrowUp,
  ArrowDown,
  Minus,
  Sparkles,
  Flame,
  ChevronRight,
  Calendar,
  Filter,
  AlertTriangle,
} from "lucide-react";
import { PlayerStanding, FormItem } from "@/lib/standings";
import { cn, formatWinRate } from "@/lib/utils";

interface LeagueTableProps {
  standings: PlayerStanding[];
  onSelectPlayer: (playerId: string) => void;
  showRelegation?: boolean;
  relegationCount?: number;
  onToggleRelegation?: () => void;
  seasons: { id: string; name: string; isActive: boolean }[];
  selectedSeasonId: string | null;
  onSelectSeason: (seasonId: string | null) => void;
  dateFilter: "all" | "month" | "season";
  onChangeDateFilter: (filter: "all" | "month" | "season") => void;
  onOpenAddSession: () => void;
  onLoadDemoData: () => void;
  isLoading?: boolean;
}

export function LeagueTable({
  standings,
  onSelectPlayer,
  showRelegation = true,
  relegationCount = 2,
  onToggleRelegation,
  seasons,
  selectedSeasonId,
  onSelectSeason,
  dateFilter,
  onChangeDateFilter,
  onOpenAddSession,
  onLoadDemoData,
  isLoading,
}: LeagueTableProps) {
  const [hoveredForm, setHoveredForm] = useState<FormItem | null>(null);

  const totalPlayers = standings.length;
  const championsZoneCount = 3;

  // Effective relegation calculation:
  // - If 3 players: bottom 1 is in relegation
  // - If 4 players: bottom 2 (or 1) is in relegation
  // - If 5+ players: bottom relegationCount (default 2)
  const effectiveRelegationCount = totalPlayers <= 3
    ? 1
    : Math.min(relegationCount, Math.max(1, totalPlayers - 2));

  return (
    <div className="space-y-4">
      {/* Filters & Season Control Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-900/60 p-3 sm:p-4 rounded-2xl border border-slate-800/80 backdrop-blur-md">
        {/* Season Selector */}
        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <Calendar className="w-4 h-4 text-amber-400" />
          <select
            value={selectedSeasonId || "all"}
            onChange={(e) => onSelectSeason(e.target.value === "all" ? null : e.target.value)}
            className="bg-slate-950 border border-slate-700/80 text-slate-200 text-xs sm:text-sm rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-amber-500/50 cursor-pointer font-medium"
          >
            <option value="all">All Seasons & Matches</option>
            {seasons.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} {s.isActive ? " (Active)" : ""}
              </option>
            ))}
          </select>
        </div>

        {/* Action Pills & Toggles */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
          {/* Relegation Toggle Pill */}
          {onToggleRelegation && (
            <button
              type="button"
              onClick={onToggleRelegation}
              className={cn(
                "px-3 py-1.5 rounded-xl text-xs font-bold transition-all border flex items-center justify-center space-x-1.5 cursor-pointer shadow-sm active:scale-95 min-h-[36px]",
                showRelegation
                  ? "bg-rose-950/70 border-rose-500/60 text-rose-300 shadow-rose-950/30"
                  : "bg-slate-950 border-slate-800 text-slate-500 hover:text-slate-300"
              )}
              title="Toggle Premier League Relegation Zone Styling"
            >
              <span>🔻 Relegation:</span>
              <span className="font-mono uppercase">{showRelegation ? "Active" : "Off"}</span>
            </button>
          )}

          {/* Date Scope Filter Tabs */}
          <div className="flex items-center space-x-1 bg-slate-950/80 p-1 rounded-xl border border-slate-800 w-full sm:w-auto">
            <button
              onClick={() => onChangeDateFilter("all")}
              className={cn(
                "flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer text-center min-h-[34px] flex items-center justify-center active:scale-95",
                dateFilter === "all"
                  ? "bg-amber-500 text-slate-950 shadow-sm font-bold"
                  : "text-slate-400 hover:text-slate-200"
              )}
            >
              All Time
            </button>
            <button
              onClick={() => onChangeDateFilter("season")}
              className={cn(
                "flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer text-center min-h-[34px] flex items-center justify-center active:scale-95",
                dateFilter === "season"
                  ? "bg-amber-500 text-slate-950 shadow-sm font-bold"
                  : "text-slate-400 hover:text-slate-200"
              )}
            >
              This Season
            </button>
            <button
              onClick={() => onChangeDateFilter("month")}
              className={cn(
                "flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer text-center min-h-[34px] flex items-center justify-center active:scale-95",
                dateFilter === "month"
                  ? "bg-amber-500 text-slate-950 shadow-sm font-bold"
                  : "text-slate-400 hover:text-slate-200"
              )}
            >
              This Month
            </button>
          </div>
        </div>
      </div>

      {/* Empty State if no standings */}
      {standings.length === 0 && !isLoading && (
        <div className="text-center py-16 px-4 bg-slate-900/40 rounded-3xl border border-dashed border-slate-800 space-y-4">
          <div className="w-16 h-16 rounded-full bg-slate-800/80 flex items-center justify-center text-3xl mx-auto shadow-inner text-amber-400">
            ♠️
          </div>
          <div className="space-y-1">
            <h3 className="text-xl font-bold font-display text-white">No Standings Yet</h3>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              Your league table is currently empty. Record your first game night or load realistic demo data to see the Premier League table in action!
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={onOpenAddSession}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2 rounded-xl text-sm transition cursor-pointer"
            >
              + Record First Match
            </button>
            <button
              onClick={onLoadDemoData}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-4 py-2 rounded-xl text-sm border border-slate-700 transition cursor-pointer"
            >
              🎲 Load Demo Data
            </button>
          </div>
        </div>
      )}

      {/* Desktop & Tablet Table (>= md screens) */}
      {standings.length > 0 && (
        <div className="hidden md:block overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/70 backdrop-blur-md shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              {/* Sticky Table Header */}
              <thead className="bg-slate-950/90 text-[11px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800/80 sticky top-0 z-20 backdrop-blur-md">
                <tr>
                  <th className="py-3.5 px-4 w-16 text-center">Pos</th>
                  <th className="py-3.5 px-4">Player</th>
                  <th className="py-3.5 px-3 text-center w-14">P</th>
                  <th className="py-3.5 px-3 text-center w-14 text-emerald-400">W</th>
                  <th className="py-3.5 px-3 text-center w-14 text-slate-300">2nd</th>
                  <th className="py-3.5 px-3 text-center w-14 text-amber-600">3rd</th>
                  <th className="py-3.5 px-3 text-center w-14 text-slate-500">L</th>
                  <th className="py-3.5 px-4 text-center w-20 text-amber-400 font-black">Pts</th>
                  <th className="py-3.5 px-4 text-center w-20">Win %</th>
                  <th className="py-3.5 px-4 text-center w-40">Form (Last 5)</th>
                </tr>
              </thead>

              {/* Table Body */}
              <tbody className="divide-y divide-slate-800/50 text-sm">
                {standings.map((item, index) => {
                  const isTop3 = index < championsZoneCount;
                  const isRelegation =
                    showRelegation &&
                    totalPlayers >= 3 &&
                    index >= totalPlayers - effectiveRelegationCount;

                  const isFirstRelegationRow =
                    isRelegation && index === totalPlayers - effectiveRelegationCount;

                  return (
                    <React.Fragment key={item.player.id}>
                      {/* Premier League Red Dividing Line */}
                      {isFirstRelegationRow && (
                        <tr className="bg-rose-950/40 border-t-2 border-rose-500/80 shadow-[0_-2px_12px_rgba(244,63,94,0.3)]">
                          <td colSpan={10} className="py-1.5 px-4 text-[10px] font-black uppercase tracking-widest text-rose-300 bg-gradient-to-r from-rose-950/90 via-red-950/70 to-slate-900 border-b border-rose-500/40">
                            <div className="flex items-center space-x-2">
                              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                              <span className="font-display">🔻 PREMIER LEAGUE RELEGATION DANGER ZONE (BOTTOM {effectiveRelegationCount})</span>
                            </div>
                          </td>
                        </tr>
                      )}

                      <tr
                        onClick={() => onSelectPlayer(item.player.id)}
                        className={cn(
                          "group transition-all duration-150 cursor-pointer hover:bg-slate-800/60",
                          isTop3 && "bg-amber-500/[0.03]",
                          isRelegation && "bg-rose-950/20 hover:bg-rose-900/30 border-l-4 border-l-rose-500 shadow-inner"
                        )}
                      >
                        {/* Position & Delta Arrow */}
                        <td className="py-3.5 px-4 text-center font-display font-bold">
                          <div className="flex items-center justify-center space-x-1.5">
                            <span
                              className={cn(
                                "w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black",
                                index === 0 && "bg-amber-400 text-slate-950 shadow-sm shadow-amber-400/50",
                                index === 1 && "bg-slate-300 text-slate-950",
                                index === 2 && "bg-amber-700 text-amber-100",
                                isRelegation && "bg-rose-950 text-rose-300 border border-rose-500/70 shadow-sm",
                                !isTop3 && !isRelegation && "text-slate-400"
                              )}
                            >
                              {isRelegation ? `🔻${item.rank}` : item.rank}
                            </span>

                            {/* Rank Delta Indicator */}
                            <div className="w-4 flex items-center justify-center">
                              {item.previousRank === null ? (
                                <span className="text-[9px] font-bold text-emerald-400 tracking-tighter">
                                  NEW
                                </span>
                              ) : item.rankChange > 0 ? (
                                <span
                                  className="flex items-center text-[11px] font-bold text-emerald-400"
                                  title={`Up ${item.rankChange} spots`}
                                >
                                  <ArrowUp className="w-3 h-3 stroke-[3]" />
                                  {item.rankChange > 1 && item.rankChange}
                                </span>
                              ) : item.rankChange < 0 ? (
                                <span
                                  className="flex items-center text-[11px] font-bold text-rose-400"
                                  title={`Down ${Math.abs(item.rankChange)} spots`}
                                >
                                  <ArrowDown className="w-3 h-3 stroke-[3]" />
                                  {Math.abs(item.rankChange) > 1 && Math.abs(item.rankChange)}
                                </span>
                              ) : (
                                <Minus className="w-3 h-3 text-slate-600 stroke-[2]" />
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Player Avatar & Name */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center space-x-3">
                            <div
                              className="w-9 h-9 rounded-xl flex items-center justify-center text-lg border border-slate-700/80 shadow-sm group-hover:scale-105 transition-transform"
                              style={{ backgroundColor: `${item.player.color}25` }}
                            >
                              {item.player.avatar || "🃏"}
                            </div>
                            <div>
                              <div className="font-display font-bold text-slate-100 group-hover:text-amber-400 transition-colors flex items-center gap-1.5">
                                <span>{item.player.name}</span>
                                {item.currentStreak >= 2 && (
                                  <span className="inline-flex items-center text-[10px] bg-red-950/80 text-red-400 border border-red-500/30 px-1.5 py-0.2 rounded-full font-bold">
                                    <Flame className="w-2.5 h-2.5 mr-0.5 fill-red-400" />
                                    {item.currentStreak}
                                  </span>
                                )}
                              </div>
                              {isTop3 && (
                                <span className="text-[10px] text-amber-400/80 font-medium">
                                  {index === 0 ? "League Leader" : "Podium"}
                                </span>
                              )}
                              {isRelegation && (
                                <span className="text-[10px] bg-rose-950/90 text-rose-300 border border-rose-500/40 px-2 py-0.5 rounded-full font-bold inline-flex items-center gap-1 mt-0.5 shadow-sm">
                                  🔻 Relegation Zone
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Matches Played */}
                        <td className="py-3.5 px-3 text-center text-slate-400 font-medium tabular-nums">
                          {item.played}
                        </td>

                        {/* Wins */}
                        <td className="py-3.5 px-3 text-center font-bold text-emerald-400 tabular-nums">
                          {item.won}
                        </td>

                        {/* 2nd places */}
                        <td className="py-3.5 px-3 text-center text-slate-300 tabular-nums">
                          {item.second}
                        </td>

                        {/* 3rd places */}
                        <td className="py-3.5 px-3 text-center text-amber-600 tabular-nums">
                          {item.third}
                        </td>

                        {/* Losses */}
                        <td className="py-3.5 px-3 text-center text-slate-500 tabular-nums">
                          {item.lost}
                        </td>

                        {/* Points */}
                        <td className="py-3.5 px-4 text-center font-display font-black text-base text-amber-400 tabular-nums">
                          {item.points}
                        </td>

                        {/* Win % */}
                        <td className="py-3.5 px-4 text-center text-xs font-semibold text-slate-300 tabular-nums">
                          {formatWinRate(item.winRate)}
                        </td>

                        {/* Form Dots (Last 5) */}
                        <td className="py-3.5 px-4 text-center">
                          <div className="flex items-center justify-center space-x-1.5">
                            {item.form.length === 0 && (
                              <span className="text-xs text-slate-600">-</span>
                            )}
                            {item.form.map((f, fIdx) => (
                              <span
                                key={fIdx}
                                title={`${f.result === "W" ? "Win (1st)" : f.result === "P" ? `Podium (${f.position})` : `Loss (${f.position}th)`} on ${new Date(f.date).toLocaleDateString()}`}
                                className={cn(
                                  "w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-black uppercase shadow-xs transition-transform hover:scale-125 cursor-help",
                                  f.result === "W" &&
                                    "bg-emerald-500 text-slate-950 shadow-emerald-500/30",
                                  f.result === "P" &&
                                    "bg-amber-500/80 text-slate-950 shadow-amber-500/20",
                                  f.result === "L" && "bg-slate-800 text-slate-400 border border-slate-700"
                                )}
                              >
                                {f.result}
                              </span>
                            ))}
                          </div>
                        </td>
                      </tr>
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Table Legend */}
          <div className="px-4 py-3 bg-slate-950/80 border-t border-slate-800 text-xs text-slate-400 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center space-x-4">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span>Champions Zone (Top 3)</span>
              </span>
              {showRelegation && totalPlayers >= 3 && (
                <span className="flex items-center gap-1.5 font-semibold text-rose-300">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                  <span>Relegation Zone (Bottom {effectiveRelegationCount})</span>
                </span>
              )}
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-slate-500">Form:</span>
              <span className="text-emerald-400 font-bold">W = Win</span>
              <span className="text-amber-400 font-bold">P = Podium</span>
              <span className="text-slate-400 font-bold">L = Loss</span>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Stacked Card View (< md screens) */}
      {standings.length > 0 && (
        <div className="md:hidden space-y-3">
          {standings.map((item, index) => {
            const isTop3 = index < championsZoneCount;
            const isRelegation =
              showRelegation &&
              totalPlayers >= 3 &&
              index >= totalPlayers - effectiveRelegationCount;

            return (
              <div
                key={item.player.id}
                onClick={() => onSelectPlayer(item.player.id)}
                className={cn(
                  "p-3.5 rounded-2xl border transition-all cursor-pointer backdrop-blur-md relative overflow-hidden",
                  isTop3
                    ? "bg-gradient-to-r from-amber-500/10 via-slate-900 to-slate-900 border-amber-500/40"
                    : isRelegation
                    ? "bg-gradient-to-r from-rose-950/40 via-slate-900 to-slate-900 border-rose-500/70 border-l-4 border-l-rose-500 shadow-lg shadow-rose-950/20"
                    : "bg-slate-900/80 border-slate-800 hover:border-slate-700"
                )}
              >
                {/* Mobile Relegation Zone Header Banner */}
                {isRelegation && (
                  <div className="text-[10px] uppercase font-black tracking-wider text-rose-300 bg-rose-950/90 px-2.5 py-0.5 rounded-md border border-rose-500/40 inline-flex items-center gap-1 mb-2">
                    <span>🔻 RELEGATION ZONE</span>
                  </div>
                )}

                <div className="flex items-center justify-between mb-2.5">
                  {/* Rank & Player Info */}
                  <div className="flex items-center space-x-3">
                    <span
                      className={cn(
                        "w-7 h-7 rounded-xl flex items-center justify-center text-xs font-black font-display",
                        index === 0 && "bg-amber-400 text-slate-950 font-black",
                        index === 1 && "bg-slate-300 text-slate-950",
                        index === 2 && "bg-amber-700 text-amber-100",
                        isRelegation && "bg-rose-950 text-rose-300 border border-rose-500/70",
                        !isTop3 && !isRelegation && "bg-slate-800 text-slate-300"
                      )}
                    >
                      {item.rank}
                    </span>
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-lg border border-slate-700"
                      style={{ backgroundColor: `${item.player.color}25` }}
                    >
                      {item.player.avatar || "🃏"}
                    </div>
                    <div>
                      <div className="font-display font-bold text-slate-100 text-sm flex items-center gap-1">
                        <span>{item.player.name}</span>
                        {item.currentStreak >= 2 && (
                          <span className="text-[10px] bg-red-950 text-red-400 px-1 rounded flex items-center">
                            🔥 {item.currentStreak}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-400">
                        {item.won}W - {item.second}S - {item.lost}L ({formatWinRate(item.winRate)})
                      </span>
                    </div>
                  </div>

                  {/* Points Badge */}
                  <div className="text-right">
                    <span className="text-lg font-black font-display text-amber-400 tabular-nums">
                      {item.points}
                    </span>
                    <span className="text-[10px] text-slate-400 block font-bold">PTS</span>
                  </div>
                </div>

                {/* Form Dots & Movement Delta */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs">
                  <div className="flex items-center space-x-1">
                    <span className="text-[10px] text-slate-500 font-semibold mr-1">Form:</span>
                    {item.form.length === 0 && <span className="text-slate-600">-</span>}
                    {item.form.map((f, fIdx) => (
                      <span
                        key={fIdx}
                        className={cn(
                          "w-5 h-5 rounded flex items-center justify-center text-[9px] font-bold uppercase",
                          f.result === "W" && "bg-emerald-500 text-slate-950",
                          f.result === "P" && "bg-amber-500 text-slate-950",
                          f.result === "L" && "bg-slate-800 text-slate-400 border border-slate-700"
                        )}
                      >
                        {f.result}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center space-x-2 text-slate-400 text-xs">
                    {item.rankChange > 0 && (
                      <span className="text-emerald-400 font-bold flex items-center">
                        <ArrowUp className="w-3 h-3 mr-0.5" /> +{item.rankChange}
                      </span>
                    )}
                    {item.rankChange < 0 && (
                      <span className="text-rose-400 font-bold flex items-center">
                        <ArrowDown className="w-3 h-3 mr-0.5" /> {item.rankChange}
                      </span>
                    )}
                    <ChevronRight className="w-4 h-4 text-slate-500" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
