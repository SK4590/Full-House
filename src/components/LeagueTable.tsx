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
  // Mobile display mode: "cards" (touch-friendly rich cards) vs "table" (authentic compact sports table)
  const [mobileMode, setMobileMode] = useState<"cards" | "table">("cards");

  return (
    <div className="space-y-3.5">
      {/* Premier League Style Header & Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#0d0f17] p-3 sm:p-4 rounded-2xl border border-slate-800/80 backdrop-blur-md shadow-lg">
        {/* Title & Live Badge */}
        <div className="flex items-center justify-between sm:justify-start space-x-3">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-blue-400 text-base shadow-sm shrink-0">
              🏆
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-base sm:text-xl font-bold font-display tracking-tight text-white">
                  League Standings
                </h2>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full flex items-center gap-1.5 shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Standings, movement deltas & form guide
              </p>
            </div>
          </div>

          {/* Mobile view switch toggle (Cards vs Table) */}
          <div className="flex md:hidden items-center bg-slate-900 p-0.5 rounded-xl border border-slate-800 shrink-0">
            <button
              onClick={() => setMobileMode("cards")}
              className={cn(
                "p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition cursor-pointer",
                mobileMode === "cards"
                  ? "bg-blue-600 text-white shadow-xs"
                  : "text-slate-400 hover:text-slate-200"
              )}
              title="Cards View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setMobileMode("table")}
              className={cn(
                "p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition cursor-pointer",
                mobileMode === "table"
                  ? "bg-blue-600 text-white shadow-xs"
                  : "text-slate-400 hover:text-slate-200"
              )}
              title="Compact Table View"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Filters Controls - Responsive for mobile */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          {/* Season Selector */}
          <div className="flex items-center space-x-2 bg-slate-900/90 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-300 shrink-0 min-h-[38px]">
            <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="text-slate-400 shrink-0">Season:</span>
            <select
              value={selectedSeasonId || "all"}
              onChange={(e) =>
                onSelectSeason(e.target.value === "all" ? null : e.target.value)
              }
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
              onClick={() => onChangeDateFilter("all")}
              className={cn(
                "flex-1 sm:flex-none px-3 py-1.5 rounded-lg font-medium transition cursor-pointer text-center active:scale-95 text-xs",
                dateFilter === "all"
                  ? "bg-blue-600 text-white font-semibold shadow-xs"
                  : "text-slate-400 hover:text-slate-200"
              )}
            >
              All Time
            </button>
            <button
              onClick={() => onChangeDateFilter("season")}
              className={cn(
                "flex-1 sm:flex-none px-3 py-1.5 rounded-lg font-medium transition cursor-pointer text-center active:scale-95 text-xs",
                dateFilter === "season"
                  ? "bg-blue-600 text-white font-semibold shadow-xs"
                  : "text-slate-400 hover:text-slate-200"
              )}
            >
              Season
            </button>
            <button
              onClick={() => onChangeDateFilter("month")}
              className={cn(
                "flex-1 sm:flex-none px-3 py-1.5 rounded-lg font-medium transition cursor-pointer text-center active:scale-95 text-xs",
                dateFilter === "month"
                  ? "bg-blue-600 text-white font-semibold shadow-xs"
                  : "text-slate-400 hover:text-slate-200"
              )}
            >
              Month
            </button>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {standings.length === 0 && !isLoading && (
        <div className="text-center py-12 sm:py-16 px-4 bg-[#0d0f17]/80 rounded-2xl border border-dashed border-slate-800 space-y-4">
          <div className="w-12 h-12 rounded-full bg-slate-800/80 flex items-center justify-center text-xl mx-auto shadow-inner text-blue-400">
            ♠️
          </div>
          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-bold font-display text-white">No Standings Yet</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Your league table is currently empty. Record your first game night or load realistic demo data to see the live table in action.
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
      {/* DESKTOP TABLE VIEW (md and up)                                 */}
      {/* ============================================================== */}
      {standings.length > 0 && (
        <div className="hidden md:block overflow-hidden rounded-2xl border border-slate-800/90 bg-[#0c0e14]/95 backdrop-blur-xl shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              {/* Table Header */}
              <thead className="bg-[#080a10] text-[11px] uppercase tracking-wider font-bold text-slate-400 border-b border-slate-800/90 sticky top-0 z-10 select-none">
                <tr>
                  <th className="py-3.5 pl-4 pr-2 w-14 text-left">Pos</th>
                  <th className="py-3.5 px-4">Player</th>
                  <th className="py-3.5 px-3 text-center w-14" title="Matches Played">Pl</th>
                  <th className="py-3.5 px-3 text-center w-14" title="Matches Won">W</th>
                  <th className="py-3.5 px-3 text-center w-14" title="2nd Place Finishes">2nd</th>
                  <th className="py-3.5 px-3 text-center w-14" title="3rd Place Finishes">3rd</th>
                  <th className="py-3.5 px-3 text-center w-14" title="Losses">L</th>
                  <th className="py-3.5 px-4 text-center w-20 text-white font-extrabold" title="Total Points">Pts</th>
                  <th className="py-3.5 px-3 text-center w-20" title="Win Rate %">Win %</th>
                  <th className="py-3.5 px-4 text-center w-48" title="Recent Form (Oldest to Newest)">Form</th>
                </tr>
              </thead>

              {/* Table Body */}
              <tbody className="divide-y divide-slate-800/60 text-sm">
                {standings.map((item) => {
                  const isTopThree = item.rank <= 3;

                  return (
                    <tr
                      key={item.player.id}
                      onClick={() => onSelectPlayer(item.player.id)}
                      className={cn(
                        "group transition-all duration-150 cursor-pointer border-b border-slate-800/60 hover:bg-slate-800/40",
                        // Champions highlight for top 3 (NO relegation zones)
                        isTopThree && "border-l-[4px] border-l-amber-400 bg-gradient-to-r from-amber-500/[0.04] to-transparent",
                        !isTopThree && "border-l-[4px] border-l-transparent"
                      )}
                    >
                      {/* Position Number & Movement Delta */}
                      <td className="py-3.5 pl-4 pr-2">
                        <div className="flex items-center space-x-2">
                          <span
                            className={cn(
                              "font-black tabular-nums text-sm w-4 text-center",
                              item.rank === 1 ? "text-amber-300 font-black" :
                              item.rank === 2 ? "text-slate-200 font-bold" :
                              item.rank === 3 ? "text-amber-500 font-bold" :
                              "text-slate-300"
                            )}
                          >
                            {item.rank}
                          </span>
                          <span className="w-3.5 flex items-center justify-center">
                            {item.rankChange > 0 ? (
                              <span className="text-emerald-400 font-bold text-xs" title={`Climbed ${item.rankChange} places`}>
                                ▲
                              </span>
                            ) : item.rankChange < 0 ? (
                              <span className="text-rose-400 font-bold text-xs" title={`Dropped ${Math.abs(item.rankChange)} places`}>
                                ▼
                              </span>
                            ) : (
                              <span className="text-slate-600 font-bold text-xs">–</span>
                            )}
                          </span>
                        </div>
                      </td>

                      {/* Player Avatar & Name */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center space-x-3">
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center text-sm border border-slate-700/80 shadow-xs shrink-0 ring-1 ring-slate-800"
                            style={{ backgroundColor: `${item.player.color}22` }}
                          >
                            {item.player.avatar || "🃏"}
                          </div>
                          <div className="flex items-center space-x-2 min-w-0">
                            <span className="font-semibold text-slate-100 group-hover:text-blue-400 transition-colors truncate">
                              {item.player.name}
                            </span>
                            {item.currentStreak >= 2 && (
                              <span className="inline-flex items-center text-[10px] text-amber-400 bg-amber-950/70 border border-amber-500/30 px-1.5 py-0.2 rounded-full font-bold shrink-0">
                                <Flame className="w-2.5 h-2.5 mr-0.5 fill-amber-400" />
                                {item.currentStreak}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Matches Played */}
                      <td className="py-3.5 px-3 text-center text-slate-300 font-medium tabular-nums">
                        {item.played}
                      </td>

                      {/* Wins */}
                      <td className="py-3.5 px-3 text-center text-slate-300 font-medium tabular-nums">
                        {item.won}
                      </td>

                      {/* 2nd places */}
                      <td className="py-3.5 px-3 text-center text-slate-400 tabular-nums">
                        {item.second}
                      </td>

                      {/* 3rd places */}
                      <td className="py-3.5 px-3 text-center text-slate-400 tabular-nums">
                        {item.third}
                      </td>

                      {/* Losses */}
                      <td className="py-3.5 px-3 text-center text-slate-400 tabular-nums">
                        {item.lost}
                      </td>

                      {/* Points (High-Contrast Bold) */}
                      <td className="py-3.5 px-4 text-center font-black text-white text-[15px] tabular-nums">
                        {item.points}
                      </td>

                      {/* Win % */}
                      <td className="py-3.5 px-3 text-center text-xs text-slate-400 tabular-nums font-medium">
                        {formatWinRate(item.winRate)}
                      </td>

                      {/* Form (Last 5) - Circular Badges (W / P / L) */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center space-x-1.5">
                          {item.form.length === 0 ? (
                            <span className="text-xs text-slate-600">–</span>
                          ) : (
                            item.form.map((f, fIdx) => (
                              <span
                                key={fIdx}
                                title={`${
                                  f.result === "W"
                                    ? "Won (1st)"
                                    : f.result === "P"
                                    ? "Podium (2nd/3rd)"
                                    : "Lost"
                                } • ${new Date(f.date).toLocaleDateString()}`}
                                className={cn(
                                  "w-[22px] h-[22px] rounded-full flex items-center justify-center font-black text-[10px] select-none transition-transform duration-150 hover:scale-125 cursor-default shadow-xs",
                                  f.result === "W" && "bg-emerald-600 text-white shadow-emerald-600/30",
                                  f.result === "P" && "bg-slate-700 text-slate-200 border border-slate-600/50",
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
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Desktop Legend Footer (Clean - No Relegation) */}
          <div className="px-5 py-3 bg-[#080a10] border-t border-slate-800/80 text-xs text-slate-400 flex flex-wrap items-center justify-between gap-4 select-none">
            <div className="flex items-center gap-4 text-[11px]">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-amber-400 shadow-xs" />
                <span className="text-slate-300 font-medium">Champions Podium (1–3)</span>
              </span>
            </div>

            {/* Form guide legend */}
            <div className="flex items-center gap-3 text-[11px]">
              <span className="text-slate-500 font-medium uppercase tracking-wider">Form:</span>
              <span className="flex items-center gap-1">
                <span className="w-4 h-4 rounded-full bg-emerald-600 text-white font-black text-[9px] flex items-center justify-center">
                  W
                </span>
                <span className="text-slate-300">Win (1st)</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-4 h-4 rounded-full bg-slate-700 text-slate-200 font-black text-[9px] flex items-center justify-center border border-slate-600/40">
                  P
                </span>
                <span className="text-slate-300">Podium (2nd/3rd)</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-4 h-4 rounded-full bg-rose-600 text-white font-black text-[9px] flex items-center justify-center">
                  L
                </span>
                <span className="text-slate-300">Loss</span>
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MOBILE PHONE OPTIMIZED STANDINGS (md:hidden)                   */}
      {/* ============================================================== */}
      {standings.length > 0 && (
        <div className="md:hidden space-y-2.5">
          {/* OPTION A: Rich Mobile Cards (Default) */}
          {mobileMode === "cards" && (
            <div className="space-y-2">
              {standings.map((item) => {
                const isRank1 = item.rank === 1;
                const isRank2 = item.rank === 2;
                const isRank3 = item.rank === 3;
                const isTopThree = isRank1 || isRank2 || isRank3;

                return (
                  <div
                    key={item.player.id}
                    onClick={() => onSelectPlayer(item.player.id)}
                    className={cn(
                      "p-3 rounded-2xl border transition-all cursor-pointer active:scale-[0.98] flex items-center justify-between gap-2.5 shadow-md",
                      isRank1
                        ? "border-amber-500/40 bg-[#12151f] border-l-[4px] border-l-amber-400 bg-gradient-to-r from-amber-500/[0.08] to-[#12151f]"
                        : isRank2
                        ? "border-slate-700 bg-[#12151f] border-l-[4px] border-l-slate-300 bg-gradient-to-r from-slate-400/[0.05] to-[#12151f]"
                        : isRank3
                        ? "border-amber-800/60 bg-[#12151f] border-l-[4px] border-l-amber-700 bg-gradient-to-r from-amber-700/[0.05] to-[#12151f]"
                        : "border-slate-800/80 bg-[#11141e] border-l-[4px] border-l-slate-800"
                    )}
                  >
                    {/* Left: Pos + Delta + Avatar + Player Info */}
                    <div className="flex items-center space-x-2.5 min-w-0 flex-1">
                      {/* Rank & Movement Indicator */}
                      <div className="flex flex-col items-center justify-center shrink-0 w-6 text-center">
                        <span
                          className={cn(
                            "font-black tabular-nums text-sm leading-none",
                            isRank1 ? "text-amber-300 text-base" :
                            isRank2 ? "text-slate-200" :
                            isRank3 ? "text-amber-500" :
                            "text-slate-400"
                          )}
                        >
                          {item.rank}
                        </span>
                        <span className="text-[10px] mt-0.5 leading-none">
                          {item.rankChange > 0 ? (
                            <span className="text-emerald-400 font-black">▲</span>
                          ) : item.rankChange < 0 ? (
                            <span className="text-rose-400 font-black">▼</span>
                          ) : (
                            <span className="text-slate-600 font-bold">–</span>
                          )}
                        </span>
                      </div>

                      {/* Player Avatar */}
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center text-sm border border-slate-700/80 shadow-xs shrink-0 ring-1 ring-slate-800"
                        style={{ backgroundColor: `${item.player.color}24` }}
                      >
                        {item.player.avatar || "🃏"}
                      </div>

                      {/* Name & Quick Stats */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center space-x-1.5">
                          <span className="font-bold text-slate-100 text-[13px] sm:text-sm tracking-tight truncate">
                            {item.player.name}
                          </span>
                          {item.currentStreak >= 2 && (
                            <span className="text-[10px] text-amber-400 shrink-0 font-bold flex items-center">
                              <Flame className="w-2.5 h-2.5 fill-amber-400 mr-0.5" />
                              {item.currentStreak}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 flex items-center space-x-1.5 mt-0.5 whitespace-nowrap">
                          <span>{item.played} Pl</span>
                          <span>•</span>
                          <span>{item.won} W</span>
                          <span>•</span>
                          <span className="text-slate-300 font-medium">{formatWinRate(item.winRate)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Form Badges & Points */}
                    <div className="flex items-center space-x-2.5 shrink-0">
                      {/* Form badges (last 3-4 matches) */}
                      <div className="flex items-center space-x-1">
                        {item.form.slice(-3).map((f, fIdx) => (
                          <span
                            key={fIdx}
                            className={cn(
                              "w-[20px] h-[20px] rounded-full flex items-center justify-center text-[9px] font-black select-none shadow-xs",
                              f.result === "W" && "bg-emerald-600 text-white",
                              f.result === "P" && "bg-slate-700 text-slate-200 border border-slate-600/40",
                              f.result === "L" && "bg-rose-600 text-white"
                            )}
                          >
                            {f.result === "W" ? "W" : f.result === "P" ? "P" : "L"}
                          </span>
                        ))}
                      </div>

                      {/* High-Contrast Points */}
                      <div className="text-right min-w-[34px]">
                        <span className="text-base font-black text-white tabular-nums tracking-tight block leading-none">
                          {item.points}
                        </span>
                        <span className="text-[9px] uppercase tracking-wider font-extrabold text-slate-400 block mt-0.5">
                          pts
                        </span>
                      </div>

                      {/* Tap affordance chevron */}
                      <ChevronRight className="w-4 h-4 text-slate-600 shrink-0" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* OPTION B: Compact Premier League Table for Mobile */}
          {mobileMode === "table" && (
            <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-[#0c0e14] shadow-xl no-scrollbar touch-scroll-x">
              <table className="w-full text-left border-collapse min-w-[500px]">
                <thead className="bg-[#080a10] text-[10px] uppercase tracking-wider font-bold text-slate-400 border-b border-slate-800 select-none">
                  <tr>
                    <th className="py-2.5 pl-3 pr-1 w-10 text-center">Pos</th>
                    <th className="py-2.5 px-3">Player</th>
                    <th className="py-2.5 px-2 text-center w-10">Pl</th>
                    <th className="py-2.5 px-2 text-center w-10">W</th>
                    <th className="py-2.5 px-2 text-center w-10">2nd</th>
                    <th className="py-2.5 px-2 text-center w-10">L</th>
                    <th className="py-2.5 px-3 text-center w-14 text-white font-extrabold">Pts</th>
                    <th className="py-2.5 px-2 text-center w-14">Win%</th>
                    <th className="py-2.5 px-3 text-center w-28">Form</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs">
                  {standings.map((item) => {
                    const isTopThree = item.rank <= 3;

                    return (
                      <tr
                        key={item.player.id}
                        onClick={() => onSelectPlayer(item.player.id)}
                        className={cn(
                          "cursor-pointer active:bg-slate-800/60 transition-colors",
                          isTopThree && "border-l-[3px] border-l-amber-400 bg-amber-500/[0.03]",
                          !isTopThree && "border-l-[3px] border-l-transparent"
                        )}
                      >
                        <td className="py-2.5 pl-3 pr-1 text-center font-bold">
                          <div className="flex items-center justify-center space-x-0.5">
                            <span className={cn(
                              item.rank === 1 ? "text-amber-300" :
                              item.rank === 2 ? "text-slate-200" :
                              item.rank === 3 ? "text-amber-500" : "text-slate-400"
                            )}>
                              {item.rank}
                            </span>
                            <span className="text-[9px]">
                              {item.rankChange > 0 ? (
                                <span className="text-emerald-400 font-bold">▲</span>
                              ) : item.rankChange < 0 ? (
                                <span className="text-rose-400 font-bold">▼</span>
                              ) : null}
                            </span>
                          </div>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex items-center space-x-2">
                            <span className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] shrink-0" style={{ backgroundColor: `${item.player.color}30` }}>
                              {item.player.avatar || "🃏"}
                            </span>
                            <span className="font-semibold text-slate-100 truncate max-w-[100px]">
                              {item.player.name}
                            </span>
                          </div>
                        </td>
                        <td className="py-2.5 px-2 text-center text-slate-300 font-medium tabular-nums">{item.played}</td>
                        <td className="py-2.5 px-2 text-center text-slate-300 font-medium tabular-nums">{item.won}</td>
                        <td className="py-2.5 px-2 text-center text-slate-400 tabular-nums">{item.second}</td>
                        <td className="py-2.5 px-2 text-center text-slate-400 tabular-nums">{item.lost}</td>
                        <td className="py-2.5 px-3 text-center font-black text-white text-sm tabular-nums">{item.points}</td>
                        <td className="py-2.5 px-2 text-center text-slate-400 text-[11px] tabular-nums">{formatWinRate(item.winRate)}</td>
                        <td className="py-2.5 px-3 text-center">
                          <div className="flex items-center justify-center space-x-1">
                            {item.form.slice(-3).map((f, fIdx) => (
                              <span
                                key={fIdx}
                                className={cn(
                                  "w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-black select-none",
                                  f.result === "W" && "bg-emerald-600 text-white",
                                  f.result === "P" && "bg-slate-700 text-slate-200",
                                  f.result === "L" && "bg-rose-600 text-white"
                                )}
                              >
                                {f.result === "W" ? "W" : f.result === "P" ? "P" : "L"}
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
          )}

          {/* Mobile Clean Legend (Zero Relegation) */}
          <div className="p-3 bg-[#0d0f17] rounded-xl border border-slate-800 text-[11px] text-slate-400 flex items-center justify-between gap-2 select-none">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-amber-400 shadow-xs" />
              <span className="text-slate-300 font-medium">Podium (1–3)</span>
            </span>

            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1">
                <span className="w-3.5 h-3.5 rounded-full bg-emerald-600 text-white font-black text-[8px] flex items-center justify-center">
                  W
                </span>
                <span>Win</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3.5 h-3.5 rounded-full bg-slate-700 text-slate-200 font-black text-[8px] flex items-center justify-center">
                  P
                </span>
                <span>Podium</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3.5 h-3.5 rounded-full bg-rose-600 text-white font-black text-[8px] flex items-center justify-center">
                  L
                </span>
                <span>Loss</span>
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

