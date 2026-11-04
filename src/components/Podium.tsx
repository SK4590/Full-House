"use client";

import React from "react";
import { Crown, Medal, Flame } from "lucide-react";
import { PlayerStanding } from "@/lib/standings";
import { cn } from "@/lib/utils";

interface PodiumProps {
  topThree: PlayerStanding[];
  onSelectPlayer: (playerId: string) => void;
}

export function Podium({ topThree, onSelectPlayer }: PodiumProps) {
  if (!topThree || topThree.length === 0) return null;

  const first = topThree[0];
  const second = topThree[1];
  const third = topThree[2];

  return (
    <div className="relative py-2 sm:py-4 my-1 sm:my-2 select-none">
      {/* Decorative ambient background blur */}
      <div className="absolute inset-0 bg-gradient-to-r from-amber-500/5 via-emerald-500/10 to-amber-500/5 blur-3xl pointer-events-none" />

      <div className="flex items-end justify-center gap-1.5 sm:gap-6 max-w-2xl mx-auto px-1 sm:px-2">
        {/* 2nd Place: Silver */}
        {second && (
          <div
            onClick={() => onSelectPlayer(second.player.id)}
            className="flex-1 flex flex-col items-center cursor-pointer group transition-transform duration-200 hover:-translate-y-1.5 active:scale-95"
          >
            {/* Avatar & Rank badge */}
            <div className="relative mb-1.5 sm:mb-2">
              <div
                className="w-13 h-13 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center text-2xl sm:text-4xl shadow-lg border-2 border-slate-300/80 dark:bg-slate-900 group-hover:scale-105 transition-transform"
                style={{ backgroundColor: `${second.player.color}20` }}
              >
                {second.player.avatar || "🥈"}
              </div>
              <div className="absolute -bottom-1.5 -right-1 bg-gradient-to-r from-slate-200 to-slate-400 text-slate-950 font-black text-[10px] sm:text-xs px-1.5 py-0.5 rounded-full shadow-md flex items-center gap-0.5">
                <Medal className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-slate-700" />
                <span>#2</span>
              </div>
            </div>

            <h3 className="font-display font-bold text-xs sm:text-sm text-slate-800 dark:text-slate-200 text-center truncate max-w-[80px] sm:max-w-[140px] group-hover:text-amber-600 dark:group-hover:text-amber-300">
              {second.player.name}
            </h3>
            <p className="text-[10px] sm:text-[11px] text-slate-600 dark:text-slate-400 tabular-nums">
              <span className="font-bold text-slate-900 dark:text-slate-200">{second.points}</span> pts
            </p>

            {/* Podium Pillar */}
            <div className="w-full mt-2 sm:mt-3 h-24 sm:h-36 rounded-t-2xl bg-gradient-to-t from-slate-900 via-slate-800/80 to-slate-800/50 border-t-2 border-x border-slate-400/40 flex flex-col items-center justify-start pt-2 sm:pt-3 shadow-xl backdrop-blur-md">
              <span className="text-lg sm:text-2xl font-black text-slate-700 dark:text-slate-300 font-display">
                2
              </span>
              <span className="text-[9px] sm:text-[10px] uppercase font-bold tracking-tight sm:tracking-wider text-slate-500 dark:text-slate-400 mt-0.5 sm:mt-1">
                {second.winRate}% WIN
              </span>
              <span className="text-[9px] sm:text-[10px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                {second.won}W - {second.lost}L
              </span>
            </div>
          </div>
        )}

        {/* 1st Place: Gold Champion */}
        {first && (
          <div
            onClick={() => onSelectPlayer(first.player.id)}
            className="flex-1 flex flex-col items-center cursor-pointer group transition-transform duration-200 hover:-translate-y-2 active:scale-95 z-10"
          >
            {/* Crown icon */}
            <Crown className="w-5 h-5 sm:w-7 sm:h-7 text-amber-500 dark:text-amber-400 mb-1" />

            {/* Avatar & Rank badge */}
            <div className="relative mb-1.5 sm:mb-2">
              <div
                className="w-16 h-16 sm:w-24 sm:h-24 rounded-2xl flex items-center justify-center text-3xl sm:text-5xl shadow-2xl border-2 border-amber-400 dark:bg-slate-900 group-hover:scale-105 transition-transform ring-4 ring-amber-500/25 gold-glow"
                style={{ backgroundColor: `${first.player.color}25` }}
              >
                {first.player.avatar || "👑"}
              </div>
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 text-slate-950 font-black text-[10px] sm:text-xs px-2 py-0.5 rounded-full shadow-lg flex items-center gap-1">
                <span>1ST</span>
              </div>
            </div>

            <h3 className="font-display font-extrabold text-xs sm:text-base text-amber-800 dark:text-amber-200 text-center truncate max-w-[95px] sm:max-w-[160px] group-hover:text-amber-600 dark:group-hover:text-amber-400">
              {first.player.name}
            </h3>
            <p className="text-[11px] sm:text-xs text-amber-700 dark:text-amber-400/90 tabular-nums flex items-center gap-1">
              <span className="font-black text-amber-800 dark:text-amber-300 text-xs sm:text-sm">{first.points}</span> pts
              {first.currentStreak >= 2 && (
                <span className="text-[9px] sm:text-[10px] bg-red-100 dark:bg-red-950/80 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-500/30 px-1 rounded flex items-center font-bold">
                  <Flame className="w-2.5 h-2.5 mr-0.5 fill-red-500" />
                  {first.currentStreak}
                </span>
              )}
            </p>

            {/* Podium Pillar */}
            <div className="w-full mt-2 sm:mt-3 h-32 sm:h-44 rounded-t-2xl bg-gradient-to-t from-slate-900 via-amber-950/50 to-amber-900/40 border-t-2 border-x border-amber-400/60 flex flex-col items-center justify-start pt-2 sm:pt-3 shadow-2xl shadow-amber-500/10 backdrop-blur-md">
              <span className="text-xl sm:text-3xl font-black text-amber-700 dark:text-amber-300 font-display">
                1
              </span>
              <span className="text-[8px] sm:text-[10px] uppercase font-black tracking-normal sm:tracking-widest text-amber-800 dark:text-amber-400 mt-0.5 sm:mt-1 bg-amber-100 dark:bg-amber-950/90 px-1.5 sm:px-2 py-0.5 rounded border border-amber-300 dark:border-amber-500/30">
                CHAMPION
              </span>
              <span className="text-[10px] sm:text-[11px] text-amber-800 dark:text-amber-200/80 font-bold tabular-nums mt-0.5 sm:mt-1">
                {first.winRate}% Win
              </span>
              <span className="text-[9px] sm:text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                {first.won}W / {first.played}P
              </span>
            </div>
          </div>
        )}

        {/* 3rd Place: Bronze */}
        {third && (
          <div
            onClick={() => onSelectPlayer(third.player.id)}
            className="flex-1 flex flex-col items-center cursor-pointer group transition-transform duration-200 hover:-translate-y-1.5 active:scale-95"
          >
            {/* Avatar & Rank badge */}
            <div className="relative mb-1.5 sm:mb-2">
              <div
                className="w-13 h-13 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center text-2xl sm:text-4xl shadow-lg border-2 border-amber-700/80 dark:bg-slate-900 group-hover:scale-105 transition-transform"
                style={{ backgroundColor: `${third.player.color}20` }}
              >
                {third.player.avatar || "🥉"}
              </div>
              <div className="absolute -bottom-1.5 -left-1 bg-gradient-to-r from-amber-700 to-amber-800 text-amber-100 font-black text-[10px] sm:text-xs px-1.5 py-0.5 rounded-full shadow-md flex items-center gap-0.5">
                <Medal className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-amber-300" />
                <span>#3</span>
              </div>
            </div>

            <h3 className="font-display font-bold text-xs sm:text-sm text-slate-800 dark:text-slate-200 text-center truncate max-w-[80px] sm:max-w-[140px] group-hover:text-amber-600 dark:group-hover:text-amber-300">
              {third.player.name}
            </h3>
            <p className="text-[10px] sm:text-[11px] text-slate-600 dark:text-slate-400 tabular-nums">
              <span className="font-bold text-slate-900 dark:text-slate-200">{third.points}</span> pts
            </p>

            {/* Podium Pillar */}
            <div className="w-full mt-2 sm:mt-3 h-20 sm:h-32 rounded-t-2xl bg-gradient-to-t from-slate-900 via-slate-800/80 to-amber-950/30 border-t-2 border-x border-amber-700/40 flex flex-col items-center justify-start pt-2 sm:pt-3 shadow-xl backdrop-blur-md">
              <span className="text-lg sm:text-2xl font-black text-amber-700 dark:text-amber-600 font-display">
                3
              </span>
              <span className="text-[9px] sm:text-[10px] uppercase font-bold tracking-tight sm:tracking-wider text-slate-400 mt-0.5 sm:mt-1">
                {third.winRate}% WIN
              </span>
              <span className="text-[9px] sm:text-[10px] text-slate-400 tabular-nums mt-0.5">
                {third.won}W - {third.lost}L
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
