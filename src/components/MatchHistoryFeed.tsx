"use client";

import React, { useState } from "react";
import {
  History,
  Filter,
  Calendar,
  Crown,
  Medal,
  Trash2,
  Edit2,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Clock,
} from "lucide-react";
import { parseScoringRule, calculatePointsForPosition } from "@/lib/standings";
import { cn, formatDate, formatDateTime } from "@/lib/utils";

interface MatchResult {
  id: string;
  playerId: string;
  position: number;
  rawScore?: number | null;
  player: {
    id: string;
    name: string;
    avatar: string;
    color: string;
  };
}

interface MatchSession {
  id: string;
  gameTypeId: string;
  seasonId?: string | null;
  date: string;
  createdAt?: string;
  notes?: string | null;
  results: MatchResult[];
  gameType: {
    id: string;
    name: string;
    icon: string;
    scoringRule: string;
    accentColor: string;
  };
}

interface MatchHistoryFeedProps {
  sessions: MatchSession[];
  gameTypes: { id: string; name: string; icon: string }[];
  players: { id: string; name: string; avatar: string }[];
  onSelectPlayer: (playerId: string) => void;
  onEditSession: (session: MatchSession) => void;
  onDeleteSession: (sessionId: string) => void;
  onOpenAddSession: () => void;
  isAdminUnlocked?: boolean;
}

export function MatchHistoryFeed({
  sessions,
  gameTypes,
  players,
  onSelectPlayer,
  onEditSession,
  onDeleteSession,
  onOpenAddSession,
  isAdminUnlocked,
}: MatchHistoryFeedProps) {
  const [selectedGameFilter, setSelectedGameFilter] = useState<string>("all");
  const [selectedPlayerFilter, setSelectedPlayerFilter] = useState<string>("all");
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);

  const filteredSessions = sessions.filter((s) => {
    if (selectedGameFilter !== "all" && s.gameTypeId !== selectedGameFilter) {
      return false;
    }
    if (
      selectedPlayerFilter !== "all" &&
      !s.results.some((r) => r.playerId === selectedPlayerFilter)
    ) {
      return false;
    }
    return true;
  });

  // Sort sessions: Newest date and time first (descending)
  const sortedSessions = [...filteredSessions].sort((a, b) => {
    const timeA = new Date(a.date).getTime();
    const timeB = new Date(b.date).getTime();
    if (timeA !== timeB) return timeB - timeA;
    const createdA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const createdB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return createdB - createdA;
  });

  return (
    <div className="space-y-5">
      {/* Filters Bar - Compact 2-column grid on phone */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 bg-white/95 dark:bg-slate-900/60 p-3 sm:p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800/80 backdrop-blur-md shadow-xs">
        <div className="grid grid-cols-2 gap-2 w-full sm:w-auto flex-1">
          {/* Game filter */}
          <div className="flex items-center space-x-1.5 w-full">
            <Filter className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0 hidden xs:block" />
            <select
              value={selectedGameFilter}
              onChange={(e) => setSelectedGameFilter(e.target.value)}
              className="w-full min-h-[38px] bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200 rounded-xl px-2.5 py-1.5 focus:ring-1 focus:ring-blue-500 font-medium truncate"
            >
              <option value="all">All Games</option>
              {gameTypes.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.icon} {g.name}
                </option>
              ))}
            </select>
          </div>

          {/* Player filter */}
          <div className="flex items-center space-x-1.5 w-full">
            <select
              value={selectedPlayerFilter}
              onChange={(e) => setSelectedPlayerFilter(e.target.value)}
              className="w-full min-h-[38px] bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200 rounded-xl px-2.5 py-1.5 focus:ring-1 focus:ring-blue-500 font-medium truncate"
            >
              <option value="all">All Players</option>
              {players.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.avatar} {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end space-x-2 text-xs text-slate-500 dark:text-slate-400 pt-0.5 sm:pt-0">
          <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
            {filteredSessions.length} {filteredSessions.length === 1 ? "Match" : "Matches"} Logged
          </span>
        </div>
      </div>

      {/* Empty State */}
      {filteredSessions.length === 0 && (
        <div className="text-center py-12 sm:py-16 bg-white/80 dark:bg-slate-900/40 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 space-y-3 p-4">
          <History className="w-12 h-12 text-slate-400 dark:text-slate-500 mx-auto" />
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">No Matches Found</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {sessions.length === 0
              ? "No game nights have been recorded yet."
              : "No matches match the selected filters."}
          </p>
          <button
            onClick={onOpenAddSession}
            className="min-h-[44px] bg-blue-600 hover:bg-blue-500 active:scale-95 text-white text-xs font-semibold px-5 py-2.5 rounded-xl transition cursor-pointer shadow-md"
          >
            + Record New Match
          </button>
        </div>
      )}

      {/* Match Cards List */}
      <div className="space-y-3">
        {sortedSessions.map((session) => {
          const rule = parseScoringRule(session.gameType.scoringRule);
          const sortedResults = [...session.results].sort(
            (a, b) => a.position - b.position
          );
          const winner = sortedResults[0];
          const second = sortedResults[1];
          const third = sortedResults[2];
          const isExpanded = expandedSessionId === session.id;

          return (
            <div
              key={session.id}
              className="p-4 sm:p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/70 backdrop-blur-md shadow-xs space-y-3 transition-all hover:border-slate-300 dark:hover:border-slate-700/80"
            >
              {/* Card Header: Game & Date & Actions */}
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800/80 pb-2.5">
                <div className="flex items-center space-x-2.5 min-w-0 flex-1">
                  <span
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-lg border shadow-xs shrink-0"
                    style={{
                      backgroundColor: `${session.gameType.accentColor}25`,
                      borderColor: `${session.gameType.accentColor}50`,
                    }}
                  >
                    {session.gameType.icon}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-display font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-1.5 min-w-0">
                      <span className="truncate">{session.gameType.name}</span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-500 font-normal shrink-0">
                        ({sortedResults.length} players)
                      </span>
                    </h4>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <Calendar className="w-3 h-3 text-slate-400 dark:text-slate-500 shrink-0" />
                      <span>{formatDateTime(session.date)}</span>
                    </span>
                  </div>
                </div>

                {isAdminUnlocked && (
                  <div className="flex items-center space-x-1.5 shrink-0">
                    <button
                      onClick={() => onEditSession(session)}
                      className="w-9 h-9 sm:w-8 sm:h-8 min-w-[36px] min-h-[36px] rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-90 flex items-center justify-center text-slate-600 dark:text-slate-300 transition cursor-pointer"
                      title="Edit session"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteSession(session.id)}
                      className="w-9 h-9 sm:w-8 sm:h-8 min-w-[36px] min-h-[36px] rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-rose-100 dark:hover:bg-rose-950 active:scale-90 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer"
                      title="Delete session"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Notes callout if present */}
              {session.notes && (
                <p className="text-xs text-amber-800 dark:text-amber-200/90 italic bg-amber-50 dark:bg-amber-500/5 border border-amber-200 dark:border-amber-500/20 px-3 py-1.5 rounded-xl">
                  "{session.notes}"
                </p>
              )}

              {/* Podium Display (1st full-width on mobile, 2nd & 3rd side-by-side) */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                {/* 1st Place Champion */}
                {winner && (
                  <div
                    onClick={() => onSelectPlayer(winner.playerId)}
                    className="col-span-2 sm:col-span-1 p-2.5 rounded-xl bg-gradient-to-r from-amber-500/15 via-amber-500/5 to-transparent dark:from-amber-500/15 dark:to-slate-900 border border-amber-300 dark:border-amber-400/50 flex items-center justify-between cursor-pointer active:scale-[0.98] transition shadow-2xs"
                  >
                    <div className="flex items-center space-x-2 truncate">
                      <Crown className="w-4 h-4 text-amber-500 dark:text-amber-400 shrink-0" />
                      <span className="text-base">{winner.player.avatar}</span>
                      <span className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                        {winner.player.name}
                      </span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-xs font-black text-amber-700 dark:text-amber-400 block tabular-nums">
                        +{calculatePointsForPosition(1, rule, sortedResults.length)} pts
                      </span>
                      {winner.rawScore !== null && winner.rawScore !== undefined && (
                        <span className="text-[10px] text-emerald-700 dark:text-emerald-400 block font-mono font-bold">
                          {winner.rawScore > 0 ? `+${winner.rawScore}` : winner.rawScore} chips
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* 2nd Place */}
                {second && (
                  <div
                    onClick={() => onSelectPlayer(second.playerId)}
                    className="col-span-1 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-700/80 flex items-center justify-between cursor-pointer active:scale-[0.98] transition shadow-2xs"
                  >
                    <div className="flex items-center space-x-1.5 sm:space-x-2 truncate min-w-0">
                      <Medal className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-500 dark:text-slate-300 shrink-0" />
                      <span className="text-sm sm:text-base">{second.player.avatar}</span>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                        {second.player.name}
                      </span>
                    </div>
                    <div className="text-right shrink-0 ml-1">
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block tabular-nums">
                        +{calculatePointsForPosition(2, rule, sortedResults.length)} pts
                      </span>
                      {second.rawScore !== null && second.rawScore !== undefined && (
                        <span className="text-[9.5px] sm:text-[10px] text-slate-500 dark:text-slate-400 block font-mono">
                          {second.rawScore > 0 ? `+${second.rawScore}` : second.rawScore} chips
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* 3rd Place */}
                {third && (
                  <div
                    onClick={() => onSelectPlayer(third.playerId)}
                    className="col-span-1 p-2.5 rounded-xl bg-orange-50/50 dark:bg-slate-950/80 border border-orange-200 dark:border-amber-900/40 flex items-center justify-between cursor-pointer active:scale-[0.98] transition shadow-2xs"
                  >
                    <div className="flex items-center space-x-1.5 sm:space-x-2 truncate min-w-0">
                      <Medal className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-orange-600 dark:text-amber-700 shrink-0" />
                      <span className="text-sm sm:text-base">{third.player.avatar}</span>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                        {third.player.name}
                      </span>
                    </div>
                    <div className="text-right shrink-0 ml-1">
                      <span className="text-xs font-bold text-orange-700 dark:text-amber-500 block tabular-nums">
                        +{calculatePointsForPosition(3, rule, sortedResults.length)} pts
                      </span>
                      {third.rawScore !== null && third.rawScore !== undefined && (
                        <span className="text-[9.5px] sm:text-[10px] text-slate-500 dark:text-slate-400 block font-mono">
                          {third.rawScore > 0 ? `+${third.rawScore}` : third.rawScore} chips
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Expand Toggle if more than 3 players */}
              {sortedResults.length > 3 && (
                <div className="pt-1">
                  <button
                    onClick={() =>
                      setExpandedSessionId(isExpanded ? null : session.id)
                    }
                    className="w-full min-h-[44px] sm:min-h-[38px] px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80 active:scale-[0.99] text-xs text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white flex items-center justify-between cursor-pointer transition"
                  >
                    <span>
                      {isExpanded
                        ? "Hide full match rankings"
                        : `View all ${sortedResults.length} finishing positions`}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                    )}
                  </button>

                  {/* Expanded participant table */}
                  {isExpanded && (
                    <div className="mt-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950 p-2 space-y-1 text-xs">
                      {sortedResults.map((res) => (
                        <div
                          key={res.id}
                          onClick={() => onSelectPlayer(res.playerId)}
                          className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 active:bg-slate-200/60 dark:active:bg-slate-800 cursor-pointer transition-colors"
                        >
                          <div className="flex items-center space-x-2">
                            <span className="w-5 text-center font-bold text-slate-400 dark:text-slate-500">
                              #{res.position}
                            </span>
                            <span>{res.player.avatar}</span>
                            <span className="font-medium text-slate-800 dark:text-slate-200">
                              {res.player.name}
                            </span>
                          </div>
                          <div className="flex items-center space-x-3">
                            {res.rawScore !== null && res.rawScore !== undefined && (
                              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                                {res.rawScore > 0 ? `+${res.rawScore}` : res.rawScore}
                              </span>
                            )}
                            <span className="font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                              +{calculatePointsForPosition(res.position, rule, sortedResults.length)} pts
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
