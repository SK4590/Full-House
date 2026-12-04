"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Calendar,
  Flame,
  ChevronRight,
  ChevronDown,
  Check,
  Trophy,
  Globe,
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
  const [isSeasonDropdownOpen, setIsSeasonDropdownOpen] = useState(false);
  const seasonDropdownRef = useRef<HTMLDivElement>(null);

  const selectedSeason = selectedSeasonId
    ? seasons.find((s) => s.id === selectedSeasonId) || null
    : null;
  const isCompletedSeasonView = Boolean(selectedSeason && !selectedSeason.isActive);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        seasonDropdownRef.current &&
        !seasonDropdownRef.current.contains(event.target as Node)
      ) {
        setIsSeasonDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="space-y-3.5">
      {/* Standings Header & Filters */}
      <div className="relative z-30 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-3.5 bg-white/95 dark:bg-slate-900/80 p-3 sm:p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800/80 backdrop-blur-md shadow-lg transition-colors">
        {/* Title Lockup: Clean Bold STANDINGS with Radiant Gold Accent Bar */}
        <div className="flex items-center justify-between sm:justify-start gap-3 min-w-0">
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <div
              className="w-1.5 h-5 sm:h-6 rounded-full shrink-0 shadow-xs"
              style={{ background: "linear-gradient(to bottom, #f59e0b, #d97706)" }}
            />
            <h1 className="text-xl sm:text-2xl font-black font-display tracking-tight text-slate-900 dark:text-white uppercase leading-none">
              STANDINGS
            </h1>
          </div>

          {/* Mobile view switch toggle (Table vs Cards) */}
          <div className="flex md:hidden items-center bg-slate-100 dark:bg-slate-900 p-0.5 rounded-xl border border-slate-200 dark:border-slate-800 shrink-0 shadow-2xs">
            <button
              onClick={() => setMobileMode("table")}
              className={cn(
                "p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition cursor-pointer active:scale-95",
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
                "p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition cursor-pointer active:scale-95",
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
          {/* Custom Semester Dropdown - Shown on desktop or when Semester filter is active on mobile */}
          {(dateFilter === "season" || Boolean(selectedSeasonId)) && (
            <div ref={seasonDropdownRef} className="relative z-40 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setIsSeasonDropdownOpen(!isSeasonDropdownOpen)}
                className={cn(
                  "flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition border cursor-pointer select-none min-h-[38px] w-full sm:w-auto active:scale-[0.99]",
                  "bg-slate-50 dark:bg-slate-900/90 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700 shadow-2xs"
                )}
              >
                <div className="flex items-center gap-2 truncate flex-1 min-w-0">
                  <Calendar className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                  <span className="text-slate-500 dark:text-slate-400 font-medium shrink-0">Semester:</span>
                  <span className="font-bold text-slate-900 dark:text-white truncate">
                    {selectedSeasonId
                      ? seasons.find((s) => s.id === selectedSeasonId)?.name || "Selected Semester"
                      : "All Semesters"}
                  </span>
                </div>
                <ChevronDown
                  className={cn(
                    "w-3.5 h-3.5 text-slate-400 transition-transform duration-200 shrink-0 ml-1.5",
                    isSeasonDropdownOpen && "rotate-180 text-blue-600 dark:text-blue-400"
                  )}
                />
              </button>

              {/* Custom Dropdown Floating Menu */}
              {isSeasonDropdownOpen && (
                <div className="absolute left-0 right-0 sm:right-0 sm:left-auto top-full mt-1.5 w-full sm:w-64 z-50 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-1.5 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Filter by Semester
                  </div>

                  {/* All Semesters Option */}
                  <button
                    type="button"
                    onClick={() => {
                      onSelectSeason(null);
                      onChangeDateFilter("all");
                      setIsSeasonDropdownOpen(false);
                    }}
                    className={cn(
                      "w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition cursor-pointer text-left",
                      !selectedSeasonId
                        ? "bg-blue-50 dark:bg-blue-600/20 text-blue-700 dark:text-blue-300 font-bold"
                        : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <Globe className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                      <span>All Semesters</span>
                    </span>
                    {!selectedSeasonId && <Check className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />}
                  </button>

                  {/* Semester Items */}
                  {seasons.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        onSelectSeason(s.id);
                        onChangeDateFilter("season");
                        setIsSeasonDropdownOpen(false);
                      }}
                      className={cn(
                        "w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition cursor-pointer text-left mt-0.5",
                        selectedSeasonId === s.id
                          ? "bg-blue-50 dark:bg-blue-600/20 text-blue-700 dark:text-blue-300 font-bold"
                          : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                      )}
                    >
                      <span className="flex items-center gap-2 truncate">
                        <Trophy className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        <span className="truncate">{s.name}</span>
                        {s.isActive && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 font-bold uppercase tracking-wider">
                            Active
                          </span>
                        )}
                      </span>
                      {selectedSeasonId === s.id && (
                        <Check className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0 ml-1" />
                      )}
                    </button>
                  ))}

                  {seasons.length === 0 && (
                    <div className="px-3 py-2 text-[11px] text-slate-400 dark:text-slate-500 italic">
                      No individual semesters created yet
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Date Scope Filter Tabs */}
          <div className="flex items-center space-x-1 bg-slate-100 dark:bg-slate-900/90 p-1 rounded-xl border border-slate-200 dark:border-slate-800 text-xs shrink-0 min-h-[38px] w-full sm:w-auto">
            <button
              type="button"
              onClick={() => {
                onSelectSeason(null);
                onChangeDateFilter("all");
              }}
              className={cn(
                "flex-1 sm:flex-none px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer text-center active:scale-95 text-xs select-none",
                dateFilter === "all" && !selectedSeasonId
                  ? "bg-blue-600 text-white font-bold shadow-xs"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              )}
            >
              All Time
            </button>
            <button
              type="button"
              onClick={() => {
                const active = seasons.find((s) => s.isActive) || seasons[0];
                if (active) onSelectSeason(active.id);
                onChangeDateFilter("season");
              }}
              className={cn(
                "flex-1 sm:flex-none px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer text-center active:scale-95 text-xs select-none",
                dateFilter === "season" || selectedSeasonId
                  ? "bg-blue-600 text-white font-bold shadow-xs"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              )}
            >
              Semester
            </button>
          </div>
        </div>
      </div>

      {/* Loading Skeleton State */}
      {standings.length === 0 && isLoading && (
        <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800/80 bg-white/95 dark:bg-slate-900/70 p-4 space-y-3 shadow-lg animate-pulse">
          {[1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="flex items-center justify-between gap-3 py-2 border-b last:border-b-0 border-slate-200/70 dark:border-slate-800/60"
            >
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-800" />
                <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800" />
                <div className="h-3.5 w-24 sm:w-32 rounded bg-slate-200 dark:bg-slate-800" />
              </div>
              <div className="h-4 w-16 rounded bg-slate-200 dark:bg-slate-800" />
            </div>
          ))}
        </div>
      )}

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
        <div className="relative z-10 space-y-3">
          {/* OPTION A: Rich Mobile Cards (Visible ONLY when user chooses cards on mobile) */}
          {mobileMode === "cards" && (
            <div className="md:hidden space-y-2.5">
              {standings.map((item) => {
                const isChampionRow = isCompletedSeasonView && item.rank === 1;
                return (
                <div
                  key={item.player.id}
                  onClick={() => onSelectPlayer(item.player.id)}
                  className={cn(
                    "p-3.5 rounded-2xl border transition-all cursor-pointer active:scale-[0.98] shadow-sm space-y-2.5",
                    isChampionRow
                      ? "bg-gradient-to-r from-[#090d16] via-[#3b1b0a] to-[#92400e] border-amber-400/70 border-l-4 border-l-amber-400 text-white shadow-lg shadow-amber-500/15"
                      : "border-slate-200/90 dark:border-slate-800/80 bg-white/95 dark:bg-slate-900/80 hover:border-slate-300 dark:hover:border-slate-700/80"
                  )}
                >
                  {/* Card Top Row: Pos + Avatar + Name + Points */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center space-x-2 min-w-0">
                      {/* Rank & Movement Indicator */}
                      <div className="flex items-center gap-1 shrink-0 min-w-[36px]">
                        {item.rank === 1 ? (
                          <span
                            className={cn(
                              "w-6 h-6 rounded-full border flex items-center justify-center font-black text-xs font-display shadow-xs shrink-0",
                              isChampionRow
                                ? "bg-amber-400 text-slate-950 border-amber-300 shadow-amber-500/30"
                                : "bg-amber-100 dark:bg-amber-500/20 text-amber-900 dark:text-amber-300 border-amber-300 dark:border-amber-500/40"
                            )}
                          >
                            1
                          </span>
                        ) : item.rank === 2 ? (
                          <span className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-600/70 flex items-center justify-center font-black text-xs font-display shadow-xs shrink-0">
                            2
                          </span>
                        ) : item.rank === 3 ? (
                          <span className="w-6 h-6 rounded-full bg-orange-100 dark:bg-orange-500/20 text-orange-900 dark:text-orange-300 border border-orange-300 dark:border-orange-500/40 flex items-center justify-center font-black text-xs font-display shadow-xs shrink-0">
                            3
                          </span>
                        ) : (
                          <span className="w-6 h-6 flex items-center justify-center font-bold text-xs sm:text-sm text-slate-600 dark:text-slate-400 tabular-nums font-display shrink-0">
                            {item.rank}
                          </span>
                        )}
                        <span className="w-2.5 flex items-center justify-center shrink-0">
                          {item.rankChange > 0 && (
                            <span className="text-emerald-600 dark:text-emerald-400 font-black text-[9px] leading-none" title={`Climbed ${item.rankChange} places`}>▲</span>
                          )}
                          {item.rankChange < 0 && (
                            <span className="text-rose-600 dark:text-rose-400 font-black text-[9px] leading-none" title={`Dropped ${Math.abs(item.rankChange)} places`}>▼</span>
                          )}
                        </span>
                      </div>

                      {/* Player Avatar */}
                      <div
                        className={cn(
                          "w-8 h-8 rounded-full flex items-center justify-center text-sm border shadow-xs shrink-0 ring-1",
                          isChampionRow
                            ? "bg-slate-100 text-slate-900 border-amber-300 ring-amber-400/60"
                            : "border-slate-200 dark:border-slate-700/80 ring-slate-100 dark:ring-slate-800"
                        )}
                        style={!isChampionRow ? { backgroundColor: `${item.player.color}24` } : undefined}
                      >
                        {item.player.avatar || "🃏"}
                      </div>

                      {/* Player Name & Streak */}
                      <div className="flex items-center space-x-1.5 min-w-0">
                        <span
                          className={cn(
                            "font-bold text-[14px] font-display tracking-tight truncate",
                            isChampionRow ? "text-white" : "text-slate-900 dark:text-slate-100"
                          )}
                        >
                          {item.player.name}
                        </span>
                        {item.currentStreak >= 2 && (
                          <span className="text-[10px] text-amber-800 dark:text-amber-400 bg-amber-100 dark:bg-amber-950/70 border border-amber-300 dark:border-amber-500/30 px-1.5 py-0.5 rounded-full shrink-0 font-bold flex items-center">
                            <Flame className="w-2.5 h-2.5 fill-amber-500 dark:fill-amber-400 mr-0.5" />
                            {item.currentStreak}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Points on top right */}
                    <div className="flex items-baseline space-x-1 shrink-0">
                      <span
                        className={cn(
                          "text-lg font-black tabular-nums tracking-tight font-display",
                          isChampionRow ? "text-white" : "text-slate-900 dark:text-white"
                        )}
                      >
                        {item.points}
                      </span>
                      <span
                        className={cn(
                          "text-[10px] uppercase tracking-wider font-extrabold",
                          isChampionRow ? "text-amber-200" : "text-slate-500 dark:text-slate-400"
                        )}
                      >
                        pts
                      </span>
                    </div>
                  </div>

                  {/* Card Bottom Row: Detailed Metrics on Left + LAST 5 Badges on Right */}
                  <div
                    className={cn(
                      "flex items-center justify-between border-t pt-2 text-xs gap-2",
                      isChampionRow ? "border-amber-400/25" : "border-slate-100 dark:border-slate-800/60"
                    )}
                  >
                    <div
                      className={cn(
                        "text-[11px] flex items-center space-x-1 sm:space-x-1.5 font-medium min-w-0 overflow-hidden",
                        isChampionRow ? "text-amber-100/90" : "text-slate-500 dark:text-slate-400"
                      )}
                    >
                      <span className="shrink-0">{item.played} MP</span>
                      <span>•</span>
                      <span className="shrink-0">{item.won} W</span>
                      <span>•</span>
                      <span className="shrink-0">{item.second} 2ND</span>
                      <span>•</span>
                      <span className="shrink-0">{item.third} 3RD</span>
                      <span>•</span>
                      <span
                        className={cn(
                          "font-semibold font-display shrink-0",
                          isChampionRow ? "text-white" : "text-slate-700 dark:text-slate-300"
                        )}
                      >
                        {formatWinRate(item.winRate)}
                      </span>
                    </div>

                    {/* All 5 Badges for LAST 5 */}
                    <div className="flex items-center space-x-1 shrink-0">
                      {item.form.length === 0 ? (
                        <span className={cn("text-[10px] font-bold", isChampionRow ? "text-amber-200/70" : "text-slate-400 dark:text-slate-600")}>–</span>
                      ) : (
                        item.form.slice(-5).map((f, fIdx) => (
                          <span
                            key={fIdx}
                            title={`${f.result === "W" ? "Win" : f.result === "P" ? "Podium" : "Loss"}`}
                            className={cn(
                              "w-[20px] h-[20px] rounded-full flex items-center justify-center text-[9px] font-black select-none shadow-xs",
                              f.result === "W" && "bg-emerald-600 text-white",
                              f.result === "P" &&
                                (isChampionRow
                                  ? "bg-white/90 text-slate-900 border border-white/60"
                                  : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600/40"),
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
                );
              })}
            </div>
          )}

          {/* MASTER CHAMPIONSHIP TABLE - Zero Horizontal Scroll, No Dividing Lines */}
          <div className={cn(
            "overflow-hidden rounded-2xl border border-slate-200/90 dark:border-slate-800/80 bg-white/95 dark:bg-slate-900/70 backdrop-blur-md shadow-xl",
            mobileMode === "cards" ? "hidden md:block" : "block"
          )}>
            <table className="w-full text-left border-collapse table-auto">
              {/* Table Header */}
              <thead className="bg-slate-50 dark:bg-slate-950/90 text-[10px] sm:text-[11px] uppercase tracking-wider font-extrabold text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800/80 select-none">
                <tr>
                  <th className="py-2.5 sm:py-3 px-1 sm:px-2 text-center w-12 sm:w-14 whitespace-nowrap">Pos</th>
                  <th className="py-2.5 sm:py-3 px-2 sm:px-4 text-left">Player</th>
                  <th className="py-2.5 sm:py-3 px-1.5 sm:px-2 text-center w-8 sm:w-10 whitespace-nowrap" title="Matches Played">MP</th>
                  <th className="py-2.5 sm:py-3 px-1 sm:px-2 text-center w-8 sm:w-9 whitespace-nowrap" title="Matches Won">W</th>
                  <th className="hidden sm:table-cell py-3 px-1.5 sm:px-2 text-center sm:w-10 whitespace-nowrap" title="2nd Place Finishes">2ND</th>
                  <th className="hidden sm:table-cell py-3 px-1.5 sm:px-2 text-center sm:w-10 whitespace-nowrap" title="3rd Place Finishes">3RD</th>
                  <th className="hidden sm:table-cell py-3 px-1.5 sm:px-2 text-center sm:w-9 whitespace-nowrap" title="Losses">L</th>
                  <th className="py-2.5 sm:py-3 px-1 sm:px-3 text-center text-slate-900 dark:text-white font-black w-10 sm:w-14 whitespace-nowrap" title="Total Points">Pts</th>
                  <th className="hidden sm:table-cell py-3 px-1.5 sm:px-2 text-center sm:w-14 whitespace-nowrap" title="Win Rate %">Win %</th>
                  <th className="py-2.5 sm:py-3 px-1 sm:px-3 text-center w-[92px] sm:w-32 whitespace-nowrap" title="Recent Matches">
                    <span className="sm:hidden">FORM</span>
                    <span className="hidden sm:inline">LAST 5</span>
                  </th>
                </tr>
              </thead>

              {/* Table Body */}
              <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/50 text-xs sm:text-sm">
                {standings.map((item) => {
                  const isBlackSuit = item.player.avatar === "♠️" || item.player.avatar === "♣️";
                  const isRedSuit = item.player.avatar === "♥️" || item.player.avatar === "♦️";
                  const isChampionRow = isCompletedSeasonView && item.rank === 1;

                  return (
                    <tr
                      key={item.player.id}
                      onClick={() => onSelectPlayer(item.player.id)}
                      className={cn(
                        "group transition-all duration-150 cursor-pointer",
                        isChampionRow
                          ? "bg-gradient-to-r from-[#090d16] via-[#3b1b0a] to-[#92400e] dark:from-[#060913] dark:via-[#451a03] dark:to-[#b45309] text-white border-l-4 border-l-amber-400 shadow-[inset_0_1px_0_rgba(251,191,36,0.35),inset_0_-1px_0_rgba(251,191,36,0.2)] hover:brightness-110"
                          : "hover:bg-slate-50 dark:hover:bg-slate-800/40 active:bg-slate-100 dark:active:bg-slate-800/60"
                      )}
                    >
                      {/* Position Number & Movement Delta */}
                      <td className="py-2.5 sm:py-3 px-1 sm:px-2 text-center font-bold whitespace-nowrap">
                        <div className="inline-flex items-center justify-center gap-1 min-w-[36px]">
                          {item.rank === 1 ? (
                            <span
                              className={cn(
                                "w-6 h-6 rounded-full border flex items-center justify-center font-black text-xs font-display shadow-xs shrink-0",
                                isChampionRow
                                  ? "bg-amber-400 text-slate-950 border-amber-300 shadow-md shadow-amber-500/30"
                                  : "bg-amber-100 dark:bg-amber-500/20 text-amber-900 dark:text-amber-300 border-amber-300 dark:border-amber-500/40"
                              )}
                            >
                              1
                            </span>
                          ) : item.rank === 2 ? (
                            <span className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-600/70 flex items-center justify-center font-black text-xs font-display shadow-xs shrink-0">
                              2
                            </span>
                          ) : item.rank === 3 ? (
                            <span className="w-6 h-6 rounded-full bg-orange-100 dark:bg-orange-500/20 text-orange-900 dark:text-orange-300 border border-orange-300 dark:border-orange-500/40 flex items-center justify-center font-black text-xs font-display shadow-xs shrink-0">
                              3
                            </span>
                          ) : (
                            <span className="w-6 h-6 flex items-center justify-center font-bold text-xs sm:text-sm text-slate-600 dark:text-slate-400 tabular-nums font-display shrink-0">
                              {item.rank}
                            </span>
                          )}

                          <span className="w-2.5 flex items-center justify-center shrink-0">
                            {item.rankChange > 0 && (
                              <span className="text-emerald-600 dark:text-emerald-400 font-bold text-[9px] sm:text-[10px] leading-none" title={`Climbed ${item.rankChange} places`}>
                                ▲
                              </span>
                            )}
                            {item.rankChange < 0 && (
                              <span className="text-rose-600 dark:text-rose-400 font-bold text-[9px] sm:text-[10px] leading-none" title={`Dropped ${Math.abs(item.rankChange)} places`}>
                                ▼
                              </span>
                            )}
                          </span>
                        </div>
                      </td>

                      {/* Player Avatar, Name & Streak */}
                      <td className="py-2.5 sm:py-3 px-2 sm:px-4 text-left">
                        <div className="flex items-center space-x-2 sm:space-x-2.5 min-w-0">
                          {/* High-contrast Avatar container: Silver pill for Spade & Club in Dark Mode */}
                          <div
                            className={cn(
                              "w-8 h-8 rounded-full flex items-center justify-center text-[14px] shrink-0 shadow-xs ring-1 transition-transform group-hover:scale-105",
                              isChampionRow && isBlackSuit
                                ? "bg-slate-100 text-slate-900 border border-amber-300 ring-amber-400/60"
                                : isChampionRow && isRedSuit
                                ? "bg-red-50 text-red-600 border border-amber-300 ring-amber-400/60"
                                : isChampionRow
                                ? "bg-amber-400/20 border border-amber-300/70 ring-amber-400/50"
                                : isBlackSuit
                                ? "bg-slate-200 text-slate-900 border border-slate-300 dark:border-slate-400 ring-slate-300 dark:ring-slate-400/50"
                                : isRedSuit
                                ? "bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 ring-red-500/20"
                                : "border border-slate-200 dark:border-slate-700/80 ring-slate-100 dark:ring-slate-800"
                            )}
                            style={!isBlackSuit && !isRedSuit && !isChampionRow ? { backgroundColor: `${item.player.color}24` } : undefined}
                          >
                            {item.player.avatar || "🃏"}
                          </div>
                          <div className="flex flex-col min-w-0 flex-1">
                            <div className="flex items-center space-x-1.5 min-w-0">
                              <span
                                className={cn(
                                  "font-bold font-display text-xs sm:text-sm transition-colors truncate",
                                  isChampionRow
                                    ? "text-white group-hover:text-amber-200"
                                    : "text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400"
                                )}
                              >
                                {item.player.name}
                              </span>
                              {item.currentStreak >= 2 && (
                                <span className="inline-flex items-center text-[9px] sm:text-[10px] text-amber-800 dark:text-amber-400 bg-amber-100 dark:bg-amber-950/70 border border-amber-300 dark:border-amber-500/30 px-1.5 py-0.5 rounded-full font-bold shrink-0">
                                  <Flame className="w-2 h-2 sm:w-2.5 sm:h-2.5 mr-0.5 fill-amber-500 dark:fill-amber-400" />
                                  {item.currentStreak}
                                </span>
                              )}
                            </div>
                            {/* Win-Loss record under name on mobile */}
                            <span
                              className={cn(
                                "text-[11px] font-medium tabular-nums sm:hidden block truncate mt-0.5",
                                isChampionRow ? "text-amber-200/90" : "text-slate-500 dark:text-slate-400"
                              )}
                            >
                              {item.won}W - {item.lost}L
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Matches Played (Visible on mobile & desktop) */}
                      <td
                        className={cn(
                          "py-2.5 sm:py-3 px-1.5 sm:px-2 text-center font-semibold tabular-nums font-display text-xs sm:text-sm whitespace-nowrap",
                          isChampionRow ? "text-amber-50" : "text-slate-700 dark:text-slate-300"
                        )}
                      >
                        {item.played}
                      </td>

                      {/* Wins */}
                      <td
                        className={cn(
                          "py-2.5 sm:py-3 px-1 sm:px-2 text-center font-semibold tabular-nums font-display text-xs sm:text-sm whitespace-nowrap",
                          isChampionRow ? "text-amber-50" : "text-slate-700 dark:text-slate-300"
                        )}
                      >
                        {item.won}
                      </td>

                      {/* 2ND places (Tablet & Desktop) */}
                      <td
                        className={cn(
                          "hidden sm:table-cell py-2.5 sm:py-3 px-1.5 sm:px-2 text-center font-semibold tabular-nums font-display text-xs sm:text-sm whitespace-nowrap",
                          isChampionRow ? "text-amber-100/90" : "text-slate-500 dark:text-slate-400"
                        )}
                      >
                        {item.second}
                      </td>

                      {/* 3RD places (Tablet & Desktop) */}
                      <td
                        className={cn(
                          "hidden sm:table-cell py-2.5 sm:py-3 px-1.5 sm:px-2 text-center font-semibold tabular-nums font-display text-xs sm:text-sm whitespace-nowrap",
                          isChampionRow ? "text-amber-100/90" : "text-slate-500 dark:text-slate-400"
                        )}
                      >
                        {item.third}
                      </td>

                      {/* Losses (Tablet & Desktop) */}
                      <td
                        className={cn(
                          "hidden sm:table-cell py-2.5 sm:py-3 px-1.5 sm:px-2 text-center font-semibold tabular-nums font-display text-xs sm:text-sm whitespace-nowrap",
                          isChampionRow ? "text-amber-100/90" : "text-slate-500 dark:text-slate-400"
                        )}
                      >
                        {item.lost}
                      </td>

                      {/* Points (Prominently Highlighted) */}
                      <td
                        className={cn(
                          "py-2.5 sm:py-3 px-1 sm:px-3 text-center font-black tabular-nums font-display tracking-tight whitespace-nowrap",
                          isChampionRow
                            ? "text-white text-sm sm:text-lg bg-amber-400/20"
                            : "text-slate-900 dark:text-white text-xs sm:text-base bg-slate-100/60 dark:bg-slate-800/10"
                        )}
                      >
                        {item.points}
                      </td>

                      {/* Win % (Tablet & Desktop) */}
                      <td
                        className={cn(
                          "hidden sm:table-cell py-2.5 sm:py-3 px-1.5 sm:px-2 text-center text-[11px] sm:text-xs tabular-nums font-semibold font-display whitespace-nowrap",
                          isChampionRow ? "text-amber-100" : "text-slate-600 dark:text-slate-400"
                        )}
                      >
                        {formatWinRate(item.winRate)}
                      </td>

                      {/* Form - Unscrollable Last 5 on Mobile & Desktop */}
                      <td className="py-2.5 sm:py-3 px-1 sm:px-3 text-center whitespace-nowrap">
                        {item.form.length === 0 ? (
                          <span className={cn("text-[10px] font-bold", isChampionRow ? "text-amber-200/70" : "text-slate-400 dark:text-slate-600")}>–</span>
                        ) : (
                          <div className="inline-flex items-center justify-center gap-0.5 sm:gap-1 select-none">
                            {item.form.slice(-5).map((f, fIdx) => (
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
                                  "w-[16px] h-[16px] sm:w-[20px] sm:h-[20px] rounded-full flex items-center justify-center font-black text-[7.5px] sm:text-[9.5px] select-none shadow-2xs shrink-0 transition-transform hover:scale-115",
                                  f.result === "W" && "bg-emerald-600 text-white shadow-emerald-600/30",
                                  f.result === "P" &&
                                    (isChampionRow
                                      ? "bg-white/90 text-slate-900 border border-white/60"
                                      : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600/50"),
                                  f.result === "L" && "bg-rose-600 text-white shadow-rose-600/30"
                                )}
                              >
                                {f.result}
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
