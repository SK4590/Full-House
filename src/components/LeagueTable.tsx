"use client";

import React, { useState } from "react";
import {
  Calendar,
  Flame,
  ChevronRight,
  LayoutGrid,
  List,
} from "lucide-react";
import { PlayerStanding } from "@/lib/standings";
import { cn, formatWinRate } from "@/lib/utils";

interface LeagueTableProps {
  standings: PlayerStanding[];
  onSelectPlayer: (playerId: string) => void;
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
  // Mobile display mode: "table" (compact championship table) vs "cards" (touch-friendly cards)
  const [mobileMode, setMobileMode] = useState<"table" | "cards">("table");

  return (
    <div className="space-y-3.5">
      {/* Standings Header & Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3.5 bg-slate-900/80 p-3.5 sm:p-4 rounded-2xl border border-slate-800/80 backdrop-blur-md shadow-lg">
        {/* Creative Title Lockup: STANDINGS 2026 CHAMPIONSHIP */}
        <div className="flex items-center justify-between sm:justify-start space-x-3">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="w-1.5 h-8 sm:h-9 bg-gradient-to-b from-amber-400 via-amber-500 to-amber-600 rounded-full shrink-0" />
            <div>
              <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-[0.22em] text-amber-400 font-display block leading-tight">
                2026 CHAMPIONSHIP
              </span>
              <h1 className="text-xl sm:text-2xl font-black font-display tracking-tight text-white uppercase leading-none mt-0.5">
                STANDINGS
              </h1>
              <span className="text-[10px] sm:text-[11px] text-slate-400 font-medium block mt-1">
                {dateFilter === "month"
                  ? `📅 ${new Date().toLocaleString("default", { month: "long", year: "numeric" })} Leaderboard`
                  : selectedSeasonId || dateFilter === "season"
                  ? `🏆 ${seasons.find((s) => s.id === selectedSeasonId)?.name || "Season"}`
                  : "🌐 All-Time Leaderboard"}
              </span>
            </div>
          </div>

          {/* Mobile view switch toggle (Table vs Cards) */}
          <div className="flex md:hidden items-center bg-slate-900 p-0.5 rounded-xl border border-slate-800 shrink-0">
            <button
              onClick={() => setMobileMode("table")}
              className={cn(
                "p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition cursor-pointer",
                mobileMode === "table"
                  ? "bg-blue-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              )}
              title="Table View"
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setMobileMode("cards")}
              className={cn(
                "p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition cursor-pointer",
                mobileMode === "cards"
                  ? "bg-blue-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              )}
              title="Cards View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Filters Controls - Optimized for Phone & Desktop */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          {/* Season Selector */}
          <div className="flex items-center space-x-2 bg-slate-900/90 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-300 shrink-0 min-h-[38px]">
            <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="text-slate-400 shrink-0">Season:</span>
            <select
              value={selectedSeasonId || (dateFilter === "season" ? (seasons.find((s) => s.isActive)?.id || "all") : "all")}
              onChange={(e) => {
                const val = e.target.value === "all" ? null : e.target.value;
                onSelectSeason(val);
                if (val) {
                  onChangeDateFilter("season");
                } else {
                  onChangeDateFilter("all");
                }
              }}
              className="bg-transparent text-slate-100 font-semibold focus:outline-none cursor-pointer pr-1 w-full sm:w-auto truncate"
            >
              <option value="all" className="bg-slate-900 text-slate-100">
                All Seasons
              </option>
              {seasons.map((s) => (
                <option key={s.id} value={s.id} className="bg-slate-900 text-slate-100">
                  {s.name} {s.isActive ? " (Active)" : ""}
                </option>
              ))}
            </select>
          </div>

          {/* Date Scope Filter Tabs */}
          <div className="flex items-center space-x-0.5 bg-slate-900/90 p-1 rounded-xl border border-slate-800 text-xs shrink-0 min-h-[38px] w-full sm:w-auto">
            <button
              onClick={() => {
                onSelectSeason(null);
                onChangeDateFilter("all");
              }}
              className={cn(
                "flex-1 sm:flex-none px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer text-center active:scale-95 text-xs",
                dateFilter === "all" && !selectedSeasonId
                  ? "bg-blue-600 text-white font-bold shadow-xs"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              )}
            >
              All Time
            </button>
            <button
              onClick={() => {
                const active = seasons.find((s) => s.isActive) || seasons[0];
                if (active) onSelectSeason(active.id);
                onChangeDateFilter("season");
              }}
              className={cn(
                "flex-1 sm:flex-none px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer text-center active:scale-95 text-xs",
                dateFilter === "season" || selectedSeasonId
                  ? "bg-blue-600 text-white font-bold shadow-xs"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              )}
            >
              Season
            </button>
            <button
              onClick={() => {
                onSelectSeason(null);
                onChangeDateFilter("month");
              }}
              className={cn(
                "flex-1 sm:flex-none px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer text-center active:scale-95 text-xs",
                dateFilter === "month"
                  ? "bg-blue-600 text-white font-bold shadow-xs"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              )}
            >
              This Month
            </button>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {standings.length === 0 && !isLoading && (
        <div className="text-center py-12 sm:py-16 px-4 bg-slate-900/50 rounded-2xl border border-dashed border-slate-800 space-y-4">
          <div className="w-12 h-12 rounded-full bg-slate-800/80 flex items-center justify-center text-xl mx-auto shadow-inner text-blue-400">
            ♠️
          </div>
          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-bold font-display text-white">No Standings Yet</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Your championship table is currently empty. Record your first game night or load realistic demo data to see the table in action.
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={onOpenAddSession}
              className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-4 py-2.5 rounded-xl text-xs transition cursor-pointer shadow-sm active:scale-95"
            >
              + Record First Match
            </button>
            <button
              onClick={onLoadDemoData}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-4 py-2.5 rounded-xl text-xs border border-slate-700 transition cursor-pointer active:scale-95"
            >
              Load Demo Data
            </button>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* STANDINGS DISPLAY (Championship Table / Mobile Cards)          */}
      {/* ============================================================== */}
      {standings.length > 0 && (
        <div className="space-y-3">
          {/* OPTION A: Rich Mobile Cards (Visible ONLY when user chooses cards on mobile) */}
          {mobileMode === "cards" && (
            <div className="md:hidden space-y-2.5">
              {standings.map((item) => (
                <div
                  key={item.player.id}
                  onClick={() => onSelectPlayer(item.player.id)}
                  className="p-3.5 rounded-2xl border border-slate-800/80 bg-slate-900/80 hover:border-slate-700/80 transition-all cursor-pointer active:scale-[0.98] shadow-sm space-y-2.5"
                >
                  {/* Card Top Row: Pos + Avatar + Name + Points */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center space-x-2.5 min-w-0">
                      {/* Rank & Movement Indicator */}
                      <div className="flex items-center space-x-1 shrink-0">
                        {item.rank === 1 ? (
                          <span className="w-6 h-6 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-500/40 flex items-center justify-center font-black text-xs font-display shadow-xs">
                            1
                          </span>
                        ) : item.rank === 2 ? (
                          <span className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-600/70 flex items-center justify-center font-black text-xs font-display shadow-xs">
                            2
                          </span>
                        ) : item.rank === 3 ? (
                          <span className="w-6 h-6 rounded-full bg-orange-100 dark:bg-orange-500/20 text-orange-900 dark:text-orange-300 border border-orange-300 dark:border-orange-500/40 flex items-center justify-center font-black text-xs font-display shadow-xs">
                            3
                          </span>
                        ) : (
                          <span className="w-6 h-6 flex items-center justify-center font-bold text-xs sm:text-sm text-slate-600 dark:text-slate-400 tabular-nums font-display">
                            {item.rank}
                          </span>
                        )}
                        {item.rankChange > 0 && (
                          <span className="text-emerald-600 dark:text-emerald-400 font-black text-[10px]">▲</span>
                        )}
                        {item.rankChange < 0 && (
                          <span className="text-rose-600 dark:text-rose-400 font-black text-[10px]">▼</span>
                        )}
                      </div>

                      {/* Player Avatar */}
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-sm border border-slate-700/80 shadow-xs shrink-0 ring-1 ring-slate-800"
                        style={{ backgroundColor: `${item.player.color}24` }}
                      >
                        {item.player.avatar || "🃏"}
                      </div>

                      {/* Player Name & Streak */}
                      <div className="flex items-center space-x-1.5 min-w-0">
                        <span className="font-bold text-slate-100 text-[14px] font-display tracking-tight truncate">
                          {item.player.name}
                        </span>
                        {item.currentStreak >= 2 && (
                          <span className="text-[10px] text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-amber-950/70 border border-amber-300 dark:border-amber-500/30 px-1.5 py-0.5 rounded-full shrink-0 font-bold flex items-center">
                            <Flame className="w-2.5 h-2.5 fill-amber-500 dark:fill-amber-400 mr-0.5" />
                            {item.currentStreak}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Points on top right */}
                    <div className="flex items-baseline space-x-1 shrink-0">
                      <span className="text-lg font-black text-white tabular-nums tracking-tight font-display">
                        {item.points}
                      </span>
                      <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400">
                        pts
                      </span>
                    </div>
                  </div>

                  {/* Card Bottom Row: Detailed Metrics on Left + LAST 5 Badges on Right */}
                  <div className="flex items-center justify-between border-t border-slate-800/60 pt-2 text-xs gap-2">
                    <div className="text-[11px] text-slate-400 flex items-center space-x-1 sm:space-x-1.5 font-medium min-w-0 overflow-hidden">
                      <span className="shrink-0">{item.played} MP</span>
                      <span>•</span>
                      <span className="shrink-0">{item.won} W</span>
                      <span>•</span>
                      <span className="shrink-0">{item.second} 2ND</span>
                      <span>•</span>
                      <span className="shrink-0">{item.third} 3RD</span>
                      <span>•</span>
                      <span className="text-slate-300 font-semibold font-display shrink-0">{formatWinRate(item.winRate)}</span>
                    </div>

                    {/* All 5 Badges for LAST 5 */}
                    <div className="flex items-center space-x-1 shrink-0">
                      {item.form.length === 0 ? (
                        <span className="text-[10px] text-slate-600 font-bold">–</span>
                      ) : (
                        item.form.slice(-5).map((f, fIdx) => (
                          <span
                            key={fIdx}
                            title={`${f.result === "W" ? "Win" : f.result === "P" ? "Podium" : "Loss"}`}
                            className={cn(
                              "w-[20px] h-[20px] rounded-full flex items-center justify-center text-[9px] font-black select-none shadow-xs",
                              f.result === "W" && "bg-emerald-600 text-white",
                              f.result === "P" && "bg-slate-700 text-slate-200 border border-slate-600/40",
                              f.result === "L" && "bg-rose-600 text-white"
                            )}
                          >
                            {f.result === "W" ? "W" : f.result === "P" ? "P" : "L"}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* MASTER CHAMPIONSHIP TABLE - Zero Horizontal Scroll, No Dividing Lines */}
          <div className={cn(
            "overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/70 backdrop-blur-md shadow-xl",
            mobileMode === "cards" ? "hidden md:block" : "block"
          )}>
            <table className="w-full text-left border-collapse table-auto">
              {/* Table Header */}
              <thead className="bg-slate-950/90 text-[10px] sm:text-[11px] uppercase tracking-wider font-extrabold text-slate-400 border-b border-slate-800/80 select-none">
                <tr>
                  <th className="py-3 px-2 sm:px-3 text-center w-8 sm:w-10 whitespace-nowrap">Pos</th>
                  <th className="py-3 px-2 sm:px-4 text-left">Player</th>
                  <th className="py-3 px-1 sm:px-2 text-center w-8 sm:w-10 whitespace-nowrap" title="Matches Played">MP</th>
                  <th className="py-3 px-1 sm:px-2 text-center w-7 sm:w-9 whitespace-nowrap" title="Matches Won">W</th>
                  <th className="hidden sm:table-cell py-3 px-1.5 sm:px-2 text-center sm:w-10 whitespace-nowrap" title="2nd Place Finishes">2ND</th>
                  <th className="hidden sm:table-cell py-3 px-1.5 sm:px-2 text-center sm:w-10 whitespace-nowrap" title="3rd Place Finishes">3RD</th>
                  <th className="hidden sm:table-cell py-3 px-1.5 sm:px-2 text-center sm:w-9 whitespace-nowrap" title="Losses">L</th>
                  <th className="py-3 px-1.5 sm:px-3 text-center text-white font-black w-9 sm:w-14 whitespace-nowrap" title="Total Points">Pts</th>
                  <th className="hidden sm:table-cell py-3 px-1.5 sm:px-2 text-center sm:w-14 whitespace-nowrap" title="Win Rate %">Win %</th>
                  <th className="py-3 px-1.5 sm:px-3 text-center w-[88px] sm:w-32 whitespace-nowrap" title="Recent Matches (Last 5)">LAST 5</th>
                </tr>
              </thead>

              {/* Table Body */}
              <tbody className="divide-y divide-slate-800/50 text-xs sm:text-sm">
                {standings.map((item) => (
                  <tr
                    key={item.player.id}
                    onClick={() => onSelectPlayer(item.player.id)}
                    className="group transition-colors duration-150 cursor-pointer hover:bg-slate-800/40 active:bg-slate-800/60"
                  >
                    {/* Position Number & Movement Delta */}
                    <td className="py-2.5 sm:py-3 px-1 sm:px-2 text-center font-bold whitespace-nowrap">
                      <div className="flex items-center justify-center space-x-1">
                        {item.rank === 1 ? (
                          <span className="w-5.5 h-5.5 sm:w-6 sm:h-6 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-500/40 flex items-center justify-center font-black text-xs font-display shadow-xs">
                            1
                          </span>
                        ) : item.rank === 2 ? (
                          <span className="w-5.5 h-5.5 sm:w-6 sm:h-6 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-600/70 flex items-center justify-center font-black text-xs font-display shadow-xs">
                            2
                          </span>
                        ) : item.rank === 3 ? (
                          <span className="w-5.5 h-5.5 sm:w-6 sm:h-6 rounded-full bg-orange-100 dark:bg-orange-500/20 text-orange-900 dark:text-orange-300 border border-orange-300 dark:border-orange-500/40 flex items-center justify-center font-black text-xs font-display shadow-xs">
                            3
                          </span>
                        ) : (
                          <span className="w-5.5 h-5.5 sm:w-6 sm:h-6 flex items-center justify-center font-bold text-xs sm:text-sm text-slate-600 dark:text-slate-400 tabular-nums font-display">
                            {item.rank}
                          </span>
                        )}
                        {item.rankChange > 0 && (
                          <span className="text-emerald-600 dark:text-emerald-400 font-bold text-[9px] sm:text-[10px]" title={`Climbed ${item.rankChange} places`}>
                            ▲
                          </span>
                        )}
                        {item.rankChange < 0 && (
                          <span className="text-rose-600 dark:text-rose-400 font-bold text-[9px] sm:text-[10px]" title={`Dropped ${Math.abs(item.rankChange)} places`}>
                            ▼
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Player Avatar, Name & Streak */}
                    <td className="py-2.5 sm:py-3 px-2 sm:px-4 text-left">
                      <div className="flex items-center space-x-2 sm:space-x-2.5 min-w-0">
                        <div
                          className="w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-[11px] sm:text-sm border border-slate-700/80 shadow-xs shrink-0 ring-1 ring-slate-800"
                          style={{ backgroundColor: `${item.player.color}24` }}
                        >
                          {item.player.avatar || "🃏"}
                        </div>
                        <div className="flex flex-col min-w-0 flex-1">
                          <div className="flex items-center space-x-1.5 min-w-0">
                            <span className="font-bold text-slate-100 font-display text-xs sm:text-sm group-hover:text-blue-400 transition-colors truncate">
                              {item.player.name}
                            </span>
                            {item.currentStreak >= 2 && (
                              <span className="inline-flex items-center text-[9px] sm:text-[10px] text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-amber-950/70 border border-amber-300 dark:border-amber-500/30 px-1.5 py-0.5 rounded-full font-bold shrink-0">
                                <Flame className="w-2 h-2 sm:w-2.5 sm:h-2.5 mr-0.5 fill-amber-500 dark:fill-amber-400" />
                                {item.currentStreak}
                              </span>
                            )}
                          </div>
                          {/* Secondary info shown directly under name on mobile portrait */}
                          <span className="text-[10px] text-slate-400 font-medium sm:hidden block truncate mt-0.5">
                            {item.second} 2ND • {item.third} 3RD • {formatWinRate(item.winRate)}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Matches Played */}
                    <td className="py-2.5 sm:py-3 px-1 sm:px-2 text-center text-slate-300 font-semibold tabular-nums font-display text-xs sm:text-sm whitespace-nowrap">
                      {item.played}
                    </td>

                    {/* Wins */}
                    <td className="py-2.5 sm:py-3 px-1 sm:px-2 text-center text-slate-300 font-semibold tabular-nums font-display text-xs sm:text-sm whitespace-nowrap">
                      {item.won}
                    </td>

                    {/* 2ND places (Tablet & Desktop) */}
                    <td className="hidden sm:table-cell py-2.5 sm:py-3 px-1.5 sm:px-2 text-center text-slate-400 font-semibold tabular-nums font-display text-xs sm:text-sm whitespace-nowrap">
                      {item.second}
                    </td>

                    {/* 3RD places (Tablet & Desktop) */}
                    <td className="hidden sm:table-cell py-2.5 sm:py-3 px-1.5 sm:px-2 text-center text-slate-400 font-semibold tabular-nums font-display text-xs sm:text-sm whitespace-nowrap">
                      {item.third}
                    </td>

                    {/* Losses (Tablet & Desktop) */}
                    <td className="hidden sm:table-cell py-2.5 sm:py-3 px-1.5 sm:px-2 text-center text-slate-400 font-semibold tabular-nums font-display text-xs sm:text-sm whitespace-nowrap">
                      {item.lost}
                    </td>

                    {/* Points (Prominently Highlighted) */}
                    <td className="py-2.5 sm:py-3 px-1.5 sm:px-3 text-center font-black text-slate-900 dark:text-white text-xs sm:text-base tabular-nums font-display tracking-tight bg-slate-500/5 dark:bg-slate-800/10 whitespace-nowrap">
                      {item.points}
                    </td>

                    {/* Win % (Tablet & Desktop) */}
                    <td className="hidden sm:table-cell py-2.5 sm:py-3 px-1.5 sm:px-2 text-center text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 tabular-nums font-semibold font-display whitespace-nowrap">
                      {formatWinRate(item.winRate)}
                    </td>

                    {/* Form (Last 5) - Circular Badges */}
                    <td className="py-2.5 sm:py-3 px-1.5 sm:px-3 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center space-x-1 sm:space-x-1.5">
                        {item.form.length === 0 ? (
                          <span className="text-xs text-slate-400 dark:text-slate-600 font-bold">–</span>
                        ) : (
                          item.form.slice(-5).map((f, fIdx) => (
                            <span
                              key={fIdx}
                              title={`${
                                f.result === "W"
                                  ? "Win"
                                  : f.result === "P"
                                  ? "Podium"
                                  : "Loss"
                              } • ${new Date(f.date).toLocaleDateString()}`}
                              className={cn(
                                "w-4 h-4 sm:w-[20px] sm:h-[20px] rounded-full flex items-center justify-center font-black text-[8px] sm:text-[9.5px] select-none transition-transform duration-150 hover:scale-125 cursor-default shadow-xs",
                                f.result === "W" && "bg-emerald-600 text-white shadow-emerald-600/30",
                                f.result === "P" && "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600/50",
                                f.result === "L" && "bg-rose-600 text-white shadow-rose-600/30"
                              )}
                            >
                              {f.result === "W" ? "W" : f.result === "P" ? "P" : "L"}
                            </span>
                          ))
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
