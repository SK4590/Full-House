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
    <div className="relative py-4 my-2">
      {/* Decorative ambient background blur */}
      <div className="absolute inset-0 bg-gradient-to-r from-amber-500/5 via-emerald-500/10 to-amber-500/5 blur-3xl pointer-events-none" />

      <div className="flex items-end justify-center gap-2 sm:gap-6 max-w-2xl mx-auto px-2">
        {/* 2nd Place: Silver */}
        {second && (
          <div
            onClick={() => onSelectPlayer(second.player.id)}
            className="flex-1 flex flex-col items-center cursor-pointer group transition-transform duration-200 hover:-translate-y-1.5"
          >
            {/* Avatar & Rank badge */}
            <div className="relative mb-2">
              <div
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center text-3xl sm:text-4xl shadow-lg border-2 border-slate-300/80 bg-slate-900 group-hover:scale-105 transition-transform"
                style={{ backgroundColor: `${second.player.color}20` }}
              >
                {second.player.avatar || "🥈"}
              </div>
              <div className="absolute -bottom-2 -right-1 bg-gradient-to-r from-slate-200 to-slate-400 text-slate-950 font-black text-xs px-2 py-0.5 rounded-full shadow-md flex items-center gap-0.5">
                <Medal className="w-3 h-3 text-slate-700" />
                <span>#2</span>
              </div>
            </div>

            <h3 className="font-display font-bold text-xs sm:text-sm text-slate-200 text-center truncate max-w-[100px] sm:max-w-[140px] group-hover:text-amber-300">
              {second.player.name}
            </h3>
            <p className="text-[11px] text-slate-400 tabular-nums">
              <span className="font-bold text-slate-200">{second.points}</span> pts
            </p>

            {/* Podium Pillar */}
            <div className="w-full mt-3 h-28 sm:h-36 rounded-t-2xl bg-gradient-to-t from-slate-900 via-slate-800/80 to-slate-800/50 border-t-2 border-x border-slate-400/40 flex flex-col items-center justify-start pt-3 shadow-xl backdrop-blur-md">
              <span className="text-xl sm:text-2xl font-black text-slate-300 font-display">
                2
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 mt-1">
                {second.winRate}% WIN
              </span>
              <span className="text-[10px] text-slate-400 tabular-nums mt-0.5">
                {second.won}W - {second.lost}L
              </span>
            </div>
          </div>
        )}

        {/* 1st Place: Gold Champion */}
        {first && (
          <div
            onClick={() => onSelectPlayer(first.player.id)}
            className="flex-1 flex flex-col items-center cursor-pointer group transition-transform duration-200 hover:-translate-y-2 z-10"
          >
            {/* Crown animation */}
            <Crown className="w-7 h-7 sm:w-8 sm:h-8 text-amber-400 animate-bounce mb-1 drop-shadow-[0_0_10px_rgba(245,158,11,0.6)]" />

            {/* Avatar & Rank badge */}
            <div className="relative mb-2">
              <div
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl flex items-center justify-center text-4xl sm:text-5xl shadow-2xl border-2 border-amber-400 bg-slate-900 group-hover:scale-105 transition-transform ring-4 ring-amber-500/25 gold-glow"
                style={{ backgroundColor: `${first.player.color}25` }}
              >
                {first.player.avatar || "👑"}
              </div>
              <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 text-slate-950 font-black text-xs px-2.5 py-0.5 rounded-full shadow-lg flex items-center gap-1">
                <span>1ST</span>
              </div>
            </div>

            <h3 className="font-display font-extrabold text-sm sm:text-base text-amber-200 text-center truncate max-w-[120px] sm:max-w-[160px] group-hover:text-amber-400">
              {first.player.name}
            </h3>
            <p className="text-xs text-amber-400/90 tabular-nums flex items-center gap-1">
              <span className="font-black text-amber-300 text-sm">{first.points}</span> pts
              {first.currentStreak >= 2 && (
                <span className="text-[10px] bg-red-950/80 text-red-400 px-1 rounded flex items-center">
                  <Flame className="w-2.5 h-2.5 mr-0.5" />
                  {first.currentStreak}
                </span>
              )}
            </p>

            {/* Podium Pillar */}
            <div className="w-full mt-3 h-36 sm:h-44 rounded-t-2xl bg-gradient-to-t from-slate-900 via-amber-950/50 to-amber-900/40 border-t-2 border-x border-amber-400/60 flex flex-col items-center justify-start pt-3 shadow-2xl shadow-amber-500/10 backdrop-blur-md">
              <span className="text-2xl sm:text-3xl font-black text-amber-300 font-display">
                1
              </span>
              <span className="text-[10px] uppercase font-black tracking-widest text-amber-400 mt-1 bg-amber-950/90 px-2 py-0.5 rounded border border-amber-500/30">
                CHAMPION
              </span>
              <span className="text-[11px] text-amber-200/80 font-bold tabular-nums mt-1">
                {first.winRate}% Win Rate
              </span>
              <span className="text-[10px] text-slate-400 tabular-nums">
                {first.won}W / {first.played}P
              </span>
            </div>
          </div>
        )}

        {/* 3rd Place: Bronze */}
        {third && (
          <div
            onClick={() => onSelectPlayer(third.player.id)}
            className="flex-1 flex flex-col items-center cursor-pointer group transition-transform duration-200 hover:-translate-y-1.5"
          >
            {/* Avatar & Rank badge */}
            <div className="relative mb-2">
              <div
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center text-3xl sm:text-4xl shadow-lg border-2 border-amber-700/80 bg-slate-900 group-hover:scale-105 transition-transform"
                style={{ backgroundColor: `${third.player.color}20` }}
              >
                {third.player.avatar || "🥉"}
              </div>
              <div className="absolute -bottom-2 -left-1 bg-gradient-to-r from-amber-700 to-amber-800 text-amber-100 font-black text-xs px-2 py-0.5 rounded-full shadow-md flex items-center gap-0.5">
                <Medal className="w-3 h-3 text-amber-300" />
                <span>#3</span>
              </div>
            </div>

            <h3 className="font-display font-bold text-xs sm:text-sm text-slate-200 text-center truncate max-w-[100px] sm:max-w-[140px] group-hover:text-amber-300">
              {third.player.name}
            </h3>
            <p className="text-[11px] text-slate-400 tabular-nums">
              <span className="font-bold text-slate-200">{third.points}</span> pts
            </p>

            {/* Podium Pillar */}
            <div className="w-full mt-3 h-24 sm:h-32 rounded-t-2xl bg-gradient-to-t from-slate-900 via-slate-800/80 to-amber-950/30 border-t-2 border-x border-amber-700/40 flex flex-col items-center justify-start pt-3 shadow-xl backdrop-blur-md">
              <span className="text-xl sm:text-2xl font-black text-amber-600 font-display">
                3
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 mt-1">
                {third.winRate}% WIN
              </span>
              <span className="text-[10px] text-slate-400 tabular-nums mt-0.5">
                {third.won}W - {third.lost}L
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
