"use client";

import React from "react";
import {
  ArrowUp,
  ArrowDown,
  Minus,
  Check,
  X,
  Sparkles,
  Flame,
  ChevronRight,
  Calendar,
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
  seasons,
  selectedSeasonId,
  onSelectSeason,
  dateFilter,
  onChangeDateFilter,
  onOpenAddSession,
  onLoadDemoData,
  isLoading,
}: LeagueTableProps) {
  const championsZoneCount = 3;

  return (
    <div className="space-y-3.5">
      {/* Google Sports / Premier League Style Header & Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-[#13151b]/90 p-3 sm:p-4 rounded-2xl border border-slate-800/80 backdrop-blur-md">
        {/* Title & Live Badge */}
        <div className="flex items-center space-x-3">
          <h2 className="text-xl font-bold font-display tracking-tight text-white">
            Table
          </h2>
          <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Live Standings
          </span>
        </div>

        {/* Filters Controls */}
        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          {/* Season Selector */}
          <div className="flex items-center space-x-2 bg-slate-900/90 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-300">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-400">Season:</span>
            <select
              value={selectedSeasonId || "all"}
              onChange={(e) =>
                onSelectSeason(e.target.value === "all" ? null : e.target.value)
              }
              className="bg-transparent text-slate-100 font-semibold focus:outline-none cursor-pointer pr-1"
            >
              <option value="all" className="bg-slate-900 text-slate-100">
                2026-27 (All)
              </option>
              {seasons.map((s) => (
                <option key={s.id} value={s.id} className="bg-slate-900 text-slate-100">
                  {s.name} {s.isActive ? " (Active)" : ""}
                </option>
              ))}
            </select>
          </div>

          {/* Date Scope Filter Tabs */}
          <div className="flex items-center space-x-0.5 bg-slate-900/90 p-1 rounded-xl border border-slate-800 text-xs">
            <button
              onClick={() => onChangeDateFilter("all")}
              className={cn(
                "px-3 py-1.5 rounded-lg font-medium transition cursor-pointer text-center active:scale-95",
                dateFilter === "all"
                  ? "bg-amber-500 text-slate-950 font-bold shadow-xs"
                  : "text-slate-400 hover:text-slate-200"
              )}
            >
              All Time
            </button>
            <button
              onClick={() => onChangeDateFilter("season")}
              className={cn(
                "px-3 py-1.5 rounded-lg font-medium transition cursor-pointer text-center active:scale-95",
                dateFilter === "season"
                  ? "bg-amber-500 text-slate-950 font-bold shadow-xs"
                  : "text-slate-400 hover:text-slate-200"
              )}
            >
              This Season
            </button>
            <button
              onClick={() => onChangeDateFilter("month")}
              className={cn(
                "px-3 py-1.5 rounded-lg font-medium transition cursor-pointer text-center active:scale-95",
                dateFilter === "month"
                  ? "bg-amber-500 text-slate-950 font-bold shadow-xs"
                  : "text-slate-400 hover:text-slate-200"
              )}
            >
              This Month
            </button>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {standings.length === 0 && !isLoading && (
        <div className="text-center py-16 px-4 bg-[#13151b]/60 rounded-2xl border border-dashed border-slate-800 space-y-4">
          <div className="w-14 h-14 rounded-full bg-slate-800/80 flex items-center justify-center text-2xl mx-auto shadow-inner text-amber-400">
            ♠️
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold font-display text-white">No Standings Yet</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Your league table is currently empty. Record your first game night or load realistic demo data to see the live table in action.
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={onOpenAddSession}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs transition cursor-pointer shadow-sm active:scale-95"
            >
              + Record First Match
            </button>
            <button
              onClick={onLoadDemoData}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-4 py-2 rounded-xl text-xs border border-slate-700 transition cursor-pointer active:scale-95"
            >
              🎲 Load Demo Data
            </button>
          </div>
        </div>
      )}

      {/* Desktop & Tablet Table (Clean, Professional Premier League Style) */}
      {standings.length > 0 && (
        <div className="hidden md:block overflow-hidden rounded-2xl border border-slate-800/80 bg-[#13151b]/95 backdrop-blur-md shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              {/* Clean Table Header */}
              <thead className="bg-[#0e1017] text-xs font-semibold text-slate-400 border-b border-slate-800/80 sticky top-0 z-10">
                <tr>
                  <th className="py-3 px-3 w-12 text-center">#</th>
                  <th className="py-3 px-4">Player</th>
                  <th className="py-3 px-3 text-center w-14">MP</th>
                  <th className="py-3 px-3 text-center w-14">W</th>
                  <th className="py-3 px-3 text-center w-14">2nd</th>
                  <th className="py-3 px-3 text-center w-14">3rd</th>
                  <th className="py-3 px-3 text-center w-14">L</th>
                  <th className="py-3 px-4 text-center w-20 text-slate-100 font-bold">Pts</th>
                  <th className="py-3 px-3 text-center w-18">Win %</th>
                  <th className="py-3 px-4 text-center w-44">Last 5</th>
                </tr>
              </thead>

              {/* Clean Table Body */}
              <tbody className="divide-y divide-slate-800/50 text-sm">
                {standings.map((item, index) => {
                  const isTop3 = index < championsZoneCount;
                  const isTop4 = index < 4;

                  return (
                    <tr
                      key={item.player.id}
                      onClick={() => onSelectPlayer(item.player.id)}
                      className={cn(
                        "group transition-colors duration-150 cursor-pointer hover:bg-slate-800/40",
                        // Premier League Blue Qualification Bar on Far Left
                        isTop4
                          ? "border-l-[3px] border-l-blue-500"
                          : index === 4
                          ? "border-l-[3px] border-l-amber-500"
                          : "border-l-[3px] border-l-transparent"
                      )}
                    >
                      {/* Position Number (Clean, Minimal, Professional) */}
                      <td className="py-3 px-3 text-center">
                        <div className="flex items-center justify-center space-x-1">
                          <span className="font-semibold text-slate-300 tabular-nums text-sm">
                            {item.rank}
                          </span>
                          {/* Rank Delta (Subtle) */}
                          {item.rankChange > 0 ? (
                            <span
                              className="text-emerald-400 flex items-center text-[10px]"
                              title={`Up ${item.rankChange}`}
                            >
                              <ArrowUp className="w-2.5 h-2.5 stroke-[3]" />
                            </span>
                          ) : item.rankChange < 0 ? (
                            <span
                              className="text-rose-400 flex items-center text-[10px]"
                              title={`Down ${Math.abs(item.rankChange)}`}
                            >
                              <ArrowDown className="w-2.5 h-2.5 stroke-[3]" />
                            </span>
                          ) : null}
                        </div>
                      </td>

                      {/* Player Avatar & Name */}
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-3">
                          <div
                            className="w-7 h-7 rounded-full flex items-center justify-center text-sm border border-slate-700/80 shadow-xs shrink-0"
                            style={{ backgroundColor: `${item.player.color}25` }}
                          >
                            {item.player.avatar || "🃏"}
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className="font-semibold text-slate-100 group-hover:text-blue-400 transition-colors">
                              {item.player.name}
                            </span>
                            {item.currentStreak >= 2 && (
                              <span className="inline-flex items-center text-[10px] text-amber-400 bg-amber-950/60 border border-amber-500/30 px-1.5 py-0.2 rounded-full font-bold">
                                <Flame className="w-2.5 h-2.5 mr-0.5 fill-amber-400" />
                                {item.currentStreak}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Matches Played */}
                      <td className="py-3 px-3 text-center text-slate-300 font-medium tabular-nums">
                        {item.played}
                      </td>

                      {/* Wins */}
                      <td className="py-3 px-3 text-center text-slate-300 font-medium tabular-nums">
                        {item.won}
                      </td>

                      {/* 2nd places */}
                      <td className="py-3 px-3 text-center text-slate-400 tabular-nums">
                        {item.second}
                      </td>

                      {/* 3rd places */}
                      <td className="py-3 px-3 text-center text-slate-400 tabular-nums">
                        {item.third}
                      </td>

                      {/* Losses */}
                      <td className="py-3 px-3 text-center text-slate-400 tabular-nums">
                        {item.lost}
                      </td>

                      {/* Points (Crisp Bold White) */}
                      <td className="py-3 px-4 text-center font-bold text-white text-base tabular-nums">
                        {item.points}
                      </td>

                      {/* Win % */}
                      <td className="py-3 px-3 text-center text-xs text-slate-400 tabular-nums font-medium">
                        {formatWinRate(item.winRate)}
                      </td>

                      {/* Form (Last 5) - Clean Circular Badges matching Image 2 */}
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center space-x-1.5">
                          {item.form.length === 0 && (
                            <span className="text-xs text-slate-600">-</span>
                          )}
                          {item.form.map((f, fIdx) => (
                            <span
                              key={fIdx}
                              title={`${
                                f.result === "W"
                                  ? "Won"
                                  : f.result === "P"
                                  ? "Podium / 2nd"
                                  : "Lost"
                              } on ${new Date(f.date).toLocaleDateString()}`}
                              className={cn(
                                "w-5 h-5 rounded-full flex items-center justify-center transition-transform hover:scale-110",
                                // Win = Green circle with checkmark
                                f.result === "W" && "bg-[#16a34a] text-white shadow-xs",
                                // Podium/2nd = Neutral slate circle with minus
                                f.result === "P" && "bg-[#475569] text-slate-200",
                                // Loss = Red circle with X
                                f.result === "L" && "bg-[#dc2626] text-white shadow-xs"
                              )}
                            >
                              {f.result === "W" && (
                                <Check className="w-3 h-3 stroke-[3]" />
                              )}
                              {f.result === "P" && (
                                <Minus className="w-3 h-3 stroke-[3]" />
                              )}
                              {f.result === "L" && (
                                <X className="w-3 h-3 stroke-[3]" />
                              )}
                            </span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Clean Table Legend */}
          <div className="px-4 py-2.5 bg-[#0e1017] border-t border-slate-800/80 text-xs text-slate-400 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center space-x-4">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-1 bg-blue-500 rounded-full" />
                <span>Champions League / Podium Zone (Top 4)</span>
              </span>
            </div>
            <div className="flex items-center space-x-3">
              <span className="text-slate-500">Last 5:</span>
              <span className="flex items-center gap-1">
                <span className="w-4 h-4 rounded-full bg-[#16a34a] flex items-center justify-center">
                  <Check className="w-2.5 h-2.5 text-white stroke-[3]" />
                </span>
                <span className="text-slate-300 text-[11px]">Win</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-4 h-4 rounded-full bg-[#475569] flex items-center justify-center">
                  <Minus className="w-2.5 h-2.5 text-slate-200 stroke-[3]" />
                </span>
                <span className="text-slate-300 text-[11px]">Podium</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-4 h-4 rounded-full bg-[#dc2626] flex items-center justify-center">
                  <X className="w-2.5 h-2.5 text-white stroke-[3]" />
                </span>
                <span className="text-slate-300 text-[11px]">Loss</span>
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Standings View (Clean, Professional Rows) */}
      {standings.length > 0 && (
        <div className="md:hidden space-y-2">
          {standings.map((item, index) => {
            const isTop4 = index < 4;

            return (
              <div
                key={item.player.id}
                onClick={() => onSelectPlayer(item.player.id)}
                className={cn(
                  "p-3 rounded-xl border border-slate-800/80 bg-[#13151b] transition-all cursor-pointer active:scale-[0.99] flex items-center justify-between gap-3",
                  isTop4
                    ? "border-l-[3px] border-l-blue-500"
                    : "border-l-[3px] border-l-transparent"
                )}
              >
                {/* Left: Rank & Avatar & Info */}
                <div className="flex items-center space-x-2.5 min-w-0">
                  <span className="font-semibold text-slate-400 text-xs w-4 text-center tabular-nums">
                    {item.rank}
                  </span>
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-sm border border-slate-700 shrink-0"
                    style={{ backgroundColor: `${item.player.color}25` }}
                  >
                    {item.player.avatar || "🃏"}
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-100 text-xs truncate flex items-center gap-1">
                      <span>{item.player.name}</span>
                      {item.currentStreak >= 2 && (
                        <span className="text-[9px] text-amber-400">
                          🔥{item.currentStreak}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 block">
                      {item.played} MP • {item.won} W • {formatWinRate(item.winRate)}
                    </span>
                  </div>
                </div>

                {/* Right: Form Dots & Points */}
                <div className="flex items-center space-x-3 shrink-0">
                  {/* Form Icons */}
                  <div className="flex items-center space-x-1">
                    {item.form.slice(-3).map((f, fIdx) => (
                      <span
                        key={fIdx}
                        className={cn(
                          "w-4 h-4 rounded-full flex items-center justify-center text-[8px]",
                          f.result === "W" && "bg-[#16a34a] text-white",
                          f.result === "P" && "bg-[#475569] text-slate-200",
                          f.result === "L" && "bg-[#dc2626] text-white"
                        )}
                      >
                        {f.result === "W" && (
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        )}
                        {f.result === "P" && (
                          <Minus className="w-2.5 h-2.5 stroke-[3]" />
                        )}
                        {f.result === "L" && (
                          <X className="w-2.5 h-2.5 stroke-[3]" />
                        )}
                      </span>
                    ))}
                  </div>

                  {/* Points */}
                  <div className="text-right min-w-[32px]">
                    <span className="text-sm font-bold text-white tabular-nums">
                      {item.points}
                    </span>
                    <span className="text-[9px] text-slate-500 block">pts</span>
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
