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
  // Mobile display mode: "cards" (touch-friendly rich cards) vs "table" (compact sports table)
  const [mobileMode, setMobileMode] = useState<"cards" | "table">("cards");

  return (
    <div className="space-y-3.5">
      {/* Standings Header & Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3.5 bg-[#0d0f17] p-3.5 sm:p-4 rounded-2xl border border-slate-800/80 backdrop-blur-md shadow-lg">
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

        {/* Filters Controls - Optimized for Phone & Desktop */}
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
                "flex-1 sm:flex-none px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer text-center active:scale-95 text-xs",
                dateFilter === "all"
                  ? "bg-blue-600 text-white font-bold shadow-xs"
                  : "text-slate-400 hover:text-slate-200"
              )}
            >
              All Time
            </button>
            <button
              onClick={() => onChangeDateFilter("season")}
              className={cn(
                "flex-1 sm:flex-none px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer text-center active:scale-95 text-xs",
                dateFilter === "season"
                  ? "bg-blue-600 text-white font-bold shadow-xs"
                  : "text-slate-400 hover:text-slate-200"
              )}
            >
              Season
            </button>
            <button
              onClick={() => onChangeDateFilter("month")}
              className={cn(
                "flex-1 sm:flex-none px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer text-center active:scale-95 text-xs",
                dateFilter === "month"
                  ? "bg-blue-600 text-white font-bold shadow-xs"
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
      {/* DESKTOP TABLE VIEW (md and up) - 100% Symmetric & Precise      */}
      {/* ============================================================== */}
      {standings.length > 0 && (
        <div className="hidden md:block overflow-hidden rounded-2xl border border-slate-800/90 bg-[#0c0e14]/95 backdrop-blur-xl shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse table-fixed">
              {/* Symmetrical Column Width Specifications */}
              <colgroup>
                <col className="w-14" />
                <col className="w-auto" />
                <col className="w-16" />
                <col className="w-16" />
                <col className="w-16" />
                <col className="w-16" />
                <col className="w-16" />
                <col className="w-20" />
                <col className="w-20" />
                <col className="w-44" />
              </colgroup>

              {/* Table Header */}
              <thead className="bg-[#080a10] text-[11px] uppercase tracking-wider font-extrabold text-slate-400 border-b border-slate-800/90 sticky top-0 z-10 select-none">
                <tr>
                  <th className="py-3.5 pl-4 pr-2 text-left">Pos</th>
                  <th className="py-3.5 px-4 text-left">Player</th>
                  <th className="py-3.5 px-3 text-center" title="Matches Played">MP</th>
                  <th className="py-3.5 px-3 text-center" title="Matches Won">W</th>
                  <th className="py-3.5 px-3 text-center" title="2nd Place Finishes">2ND</th>
                  <th className="py-3.5 px-3 text-center" title="3rd Place Finishes">3RD</th>
                  <th className="py-3.5 px-3 text-center" title="Losses">L</th>
                  <th className="py-3.5 px-4 text-center text-white font-black" title="Total Points">Pts</th>
                  <th className="py-3.5 px-3 text-center" title="Win Rate %">Win %</th>
                  <th className="py-3.5 px-4 text-center" title="Recent Matches (Oldest to Newest)">LAST 5</th>
                </tr>
              </thead>

              {/* Table Body */}
              <tbody className="divide-y divide-slate-800/60 text-sm">
                {standings.map((item) => (
                  <tr
                    key={item.player.id}
                    onClick={() => onSelectPlayer(item.player.id)}
                    className="group transition-colors duration-150 cursor-pointer border-b border-slate-800/60 hover:bg-slate-800/40"
                  >
                    {/* Position Number & Movement Delta */}
                    <td className="py-3.5 pl-4 pr-2 text-left">
                      <div className="flex items-center space-x-2">
                        <span
                          className={cn(
                            "font-black tabular-nums text-sm w-4 text-center font-display",
                            item.rank === 1 ? "text-amber-400" :
                            item.rank === 2 ? "text-slate-200" :
                            item.rank === 3 ? "text-amber-600" :
                            "text-slate-400"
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
                    <td className="py-3.5 px-4 text-left">
                      <div className="flex items-center space-x-3">
                        <div
                          className="w-8 h-8 rounded-full flex items-center justify-center text-sm border border-slate-700/80 shadow-xs shrink-0 ring-1 ring-slate-800"
                          style={{ backgroundColor: `${item.player.color}22` }}
                        >
                          {item.player.avatar || "🃏"}
                        </div>
                        <div className="flex items-center space-x-2 min-w-0">
                          <span className="font-bold text-slate-100 font-display group-hover:text-blue-400 transition-colors truncate">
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
                    <td className="py-3.5 px-3 text-center text-slate-300 font-semibold tabular-nums font-display">
                      {item.played}
                    </td>

                    {/* Wins */}
                    <td className="py-3.5 px-3 text-center text-slate-300 font-semibold tabular-nums font-display">
                      {item.won}
                    </td>

                    {/* 2ND places */}
                    <td className="py-3.5 px-3 text-center text-slate-400 font-semibold tabular-nums font-display">
                      {item.second}
                    </td>

                    {/* 3RD places */}
                    <td className="py-3.5 px-3 text-center text-slate-400 font-semibold tabular-nums font-display">
                      {item.third}
                    </td>

                    {/* Losses */}
                    <td className="py-3.5 px-3 text-center text-slate-400 font-semibold tabular-nums font-display">
                      {item.lost}
                    </td>

                    {/* Points (High-Contrast Bold) */}
                    <td className="py-3.5 px-4 text-center font-black text-white text-[15px] tabular-nums font-display tracking-tight">
                      {item.points}
                    </td>

                    {/* Win % */}
                    <td className="py-3.5 px-3 text-center text-xs text-slate-400 tabular-nums font-semibold font-display">
                      {formatWinRate(item.winRate)}
                    </td>

                    {/* Form (Last 5) - Circular Badges (W = Win, P = Podium, L = Loss) */}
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
                                  ? "Win"
                                  : f.result === "P"
                                  ? "Podium"
                                  : "Loss"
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
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MOBILE PHONE OPTIMIZED STANDINGS (md:hidden)                   */}
      {/* ============================================================== */}
      {standings.length > 0 && (
        <div className="md:hidden space-y-2">
          {/* OPTION A: Rich Mobile Cards (Default) - Two-Row Symmetric Cards */}
          {mobileMode === "cards" && (
            <div className="space-y-2.5">
              {standings.map((item) => (
                <div
                  key={item.player.id}
                  onClick={() => onSelectPlayer(item.player.id)}
                  className="p-3.5 rounded-2xl border border-slate-800/80 bg-[#0e111a] hover:border-slate-700/80 transition-all cursor-pointer active:scale-[0.98] shadow-sm space-y-2.5"
                >
                  {/* Card Top Row: Pos + Avatar + Name + Points */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center space-x-2.5 min-w-0">
                      {/* Rank & Movement Indicator */}
                      <div className="flex items-center space-x-1 shrink-0 w-8">
                        <span
                          className={cn(
                            "font-black tabular-nums text-sm font-display",
                            item.rank === 1 ? "text-amber-400" :
                            item.rank === 2 ? "text-slate-200" :
                            item.rank === 3 ? "text-amber-600" :
                            "text-slate-400"
                          )}
                        >
                          {item.rank}
                        </span>
                        <span className="text-[10px]">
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
                          <span className="text-[10px] text-amber-400 shrink-0 font-bold flex items-center">
                            <Flame className="w-2.5 h-2.5 fill-amber-400 mr-0.5" />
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

          {/* OPTION B: Compact Table for Mobile - Sticky Player Column & Perfectly Symmetrical */}
          {mobileMode === "table" && (
            <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-[#0c0e14] shadow-xl no-scrollbar touch-scroll-x">
              <table className="w-full text-left border-collapse table-fixed min-w-[620px]">
                {/* Fixed Column Width Specifications for Mobile Table */}
                <colgroup>
                  <col className="w-12" />
                  <col className="w-32" />
                  <col className="w-12" />
                  <col className="w-12" />
                  <col className="w-12" />
                  <col className="w-12" />
                  <col className="w-12" />
                  <col className="w-14" />
                  <col className="w-16" />
                  <col className="w-36" />
                </colgroup>

                <thead className="bg-[#080a10] text-[10px] uppercase tracking-wider font-extrabold text-slate-400 border-b border-slate-800 select-none">
                  <tr>
                    <th className="py-2.5 px-2 text-center sticky left-0 bg-[#080a10] z-20">Pos</th>
                    <th className="py-2.5 px-3 text-left sticky left-12 bg-[#080a10] z-20 border-r border-slate-800/80 shadow-sm">Player</th>
                    <th className="py-2.5 px-2 text-center">MP</th>
                    <th className="py-2.5 px-2 text-center">W</th>
                    <th className="py-2.5 px-2 text-center">2ND</th>
                    <th className="py-2.5 px-2 text-center">3RD</th>
                    <th className="py-2.5 px-2 text-center">L</th>
                    <th className="py-2.5 px-2 text-center text-white font-black">Pts</th>
                    <th className="py-2.5 px-2 text-center">Win%</th>
                    <th className="py-2.5 px-3 text-center">LAST 5</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs">
                  {standings.map((item) => (
                    <tr
                      key={item.player.id}
                      onClick={() => onSelectPlayer(item.player.id)}
                      className="cursor-pointer active:bg-slate-800/60 transition-colors border-b border-slate-800/60"
                    >
                      {/* Sticky Pos */}
                      <td className="py-2.5 px-2 text-center font-bold sticky left-0 bg-[#0c0e14] z-10">
                        <div className="flex items-center justify-center space-x-0.5">
                          <span className={cn(
                            "font-display font-black",
                            item.rank === 1 ? "text-amber-400" :
                            item.rank === 2 ? "text-slate-200" :
                            item.rank === 3 ? "text-amber-600" : "text-slate-400"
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

                      {/* Sticky Player */}
                      <td className="py-2.5 px-3 sticky left-12 bg-[#0c0e14] z-10 border-r border-slate-800/80 shadow-sm">
                        <div className="flex items-center space-x-2">
                          <span className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] shrink-0" style={{ backgroundColor: `${item.player.color}30` }}>
                            {item.player.avatar || "🃏"}
                          </span>
                          <span className="font-bold text-slate-100 font-display truncate max-w-[90px]">
                            {item.player.name}
                          </span>
                        </div>
                      </td>

                      <td className="py-2.5 px-2 text-center text-slate-300 font-semibold tabular-nums font-display">{item.played}</td>
                      <td className="py-2.5 px-2 text-center text-slate-300 font-semibold tabular-nums font-display">{item.won}</td>
                      <td className="py-2.5 px-2 text-center text-slate-400 font-semibold tabular-nums font-display">{item.second}</td>
                      <td className="py-2.5 px-2 text-center text-slate-400 font-semibold tabular-nums font-display">{item.third}</td>
                      <td className="py-2.5 px-2 text-center text-slate-400 font-semibold tabular-nums font-display">{item.lost}</td>
                      <td className="py-2.5 px-2 text-center font-black text-white text-sm tabular-nums font-display">{item.points}</td>
                      <td className="py-2.5 px-2 text-center text-slate-400 text-[11px] tabular-nums font-semibold font-display">{formatWinRate(item.winRate)}</td>
                      <td className="py-2.5 px-3 text-center">
                        <div className="flex items-center justify-center space-x-1">
                          {item.form.slice(-5).map((f, fIdx) => (
                            <span
                              key={fIdx}
                              title={`${f.result === "W" ? "Win" : f.result === "P" ? "Podium" : "Loss"}`}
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
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
