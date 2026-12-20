"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Trophy,
  Flame,
  TrendingUp,
  Swords,
  History,
  Calendar,
  Medal,
  Award,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  PlayerStanding,
  PlayerData,
  GameTypeData,
  SessionData,
  SemesterChampionship,
  computeHeadToHead,
  parseScoringRule,
} from "@/lib/standings";
import { cn, formatWinRate, formatDate } from "@/lib/utils";

interface PlayerProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  player: PlayerData | null;
  standing: PlayerStanding | null;
  allPlayers: PlayerData[];
  gameTypes: GameTypeData[];
  sessions: SessionData[];
  championships?: SemesterChampionship[];
  onSelectOtherPlayer?: (playerId: string) => void;
}

export function PlayerProfileModal({
  isOpen,
  onClose,
  player,
  standing,
  allPlayers,
  gameTypes,
  sessions,
  championships = [],
}: PlayerProfileModalProps) {
  // Keep hook calls unconditional; sync rival whenever player changes
  const otherPlayers = allPlayers.filter((p) => p.id !== player?.id && p.active);
  const firstOtherId = otherPlayers[0]?.id || "";
  const [rivalId, setRivalId] = useState<string>(firstOtherId);

  useEffect(() => {
    if (!player) return;
    const isStillValid = allPlayers.some(
      (p) => p.id === rivalId && p.id !== player.id && p.active
    );
    if (!isStillValid) {
      setRivalId(firstOtherId);
    }
  }, [player?.id, isOpen, rivalId, firstOtherId, allPlayers]);

  if (!isOpen || !player) return null;

  const playerChampionships = championships.filter(
    (c) => c.champion.id === player.id
  );

  const gameTypesMap = new Map(gameTypes.map((g) => [g.id, g]));

  const rivalPlayer = otherPlayers.find((p) => p.id === rivalId) || otherPlayers[0];

  // Compute Head-to-Head
  const h2h = rivalPlayer
    ? computeHeadToHead(player, rivalPlayer, sessions, gameTypesMap)
    : null;

  // Filter player's sessions
  const playerSessions = sessions
    .filter((s) => s.results.some((r) => r.playerId === player.id))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Points progression over time for this player
  let cumulativePts = 0;
  const progressionData = playerSessions.map((session, sIdx) => {
    const res = session.results.find((r) => r.playerId === player.id);
    const game = gameTypesMap.get(session.gameTypeId);
    const rule = parseScoringRule(game?.scoringRule);
    let earned = 0;
    if (res) {
      if (rule.isWinLossOnly) {
        earned = res.position === 1 ? rule.pointsByPosition["1"] ?? 3 : 0;
      } else {
        earned = rule.pointsByPosition[String(res.position)] ?? 0;
      }
    }
    cumulativePts += earned;

    return {
      match: `#${sIdx + 1}`,
      date: formatDate(session.date),
      points: cumulativePts,
      earned,
      gameName: game?.name || "Game",
      position: res?.position,
    };
  });

  // Per-game breakdown
  const perGameStats = gameTypes.map((game) => {
    const gameSess = sessions.filter(
      (s) =>
        s.gameTypeId === game.id &&
        s.results.some((r) => r.playerId === player.id)
    );
    let won = 0;
    let points = 0;
    let bestFinish: number | null = null;
    const rule = parseScoringRule(game.scoringRule);

    for (const s of gameSess) {
      const res = s.results.find((r) => r.playerId === player.id);
      if (res) {
        if (bestFinish === null || res.position < bestFinish) {
          bestFinish = res.position;
        }
        if (res.position === 1) won++;

        if (rule.isWinLossOnly) {
          points += res.position === 1 ? rule.pointsByPosition["1"] ?? 3 : 0;
        } else {
          points += rule.pointsByPosition[String(res.position)] ?? 0;
        }
      }
    }

    const played = gameSess.length;
    const winRate = played > 0 ? (won / played) * 100 : 0;

    return {
      game,
      played,
      won,
      winRate: Number(winRate.toFixed(1)),
      points,
      bestFinish,
    };
  }).filter((pg) => pg.played > 0);

  // Recent matches list (descending)
  const recentMatches = [...playerSessions].reverse();

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-5 bg-slate-950/70 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden my-0 sm:my-auto max-h-[92dvh] sm:max-h-[90vh] flex flex-col">
        {/* Mobile sheet drag indicator */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0">
          <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>
        {/* Header Hero Banner */}
        <div
          className="p-4 sm:p-6 relative overflow-hidden border-b border-slate-200 dark:border-slate-800 shrink-0 bg-slate-50/70 dark:bg-transparent"
          style={{
            background: `linear-gradient(135deg, ${player.color}20 0%, transparent 80%)`,
          }}
        >
          <button
            onClick={onClose}
            className="absolute top-3 right-3 sm:top-4 sm:right-4 p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800/80 active:scale-90 transition cursor-pointer z-10"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-col sm:flex-row items-center sm:items-start space-y-3 sm:space-y-0 sm:space-x-5 text-center sm:text-left">
            {/* Player Avatar */}
            <div
              className="w-16 h-16 sm:w-24 sm:h-24 rounded-2xl sm:rounded-3xl flex items-center justify-center text-3xl sm:text-5xl border-2 shadow-2xl shrink-0"
              style={{
                backgroundColor: `${player.color}35`,
                borderColor: player.color,
                boxShadow: `0 0 30px -5px ${player.color}50`,
              }}
            >
              {player.avatar || "🃏"}
            </div>

            {/* Player Identity & Highlights */}
            <div className="space-y-1.5 flex-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h2 className="text-2xl sm:text-3xl font-black font-display text-slate-900 dark:text-white">
                  {player.name}
                </h2>
                {standing && (
                  <span
                    className={cn(
                      "px-2.5 py-0.5 rounded-full text-xs font-black uppercase tracking-wider",
                      standing.rank === 1 && "bg-amber-100 dark:bg-amber-400 text-amber-900 dark:text-slate-950 border border-amber-300 dark:border-amber-400 shadow-sm",
                      standing.rank === 2 && "bg-slate-200 dark:bg-slate-300 text-slate-800 dark:text-slate-950 border border-slate-300 dark:border-slate-400",
                      standing.rank === 3 && "bg-orange-100 dark:bg-amber-700 text-orange-900 dark:text-amber-100 border border-orange-300 dark:border-amber-600",
                      standing.rank > 3 && "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                    )}
                  >
                    Rank #{standing.rank}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                {playerChampionships.map((champ) => (
                  <span
                    key={champ.seasonId}
                    className="text-[11px] sm:text-xs bg-amber-100 dark:bg-amber-500/15 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-500/40 px-2.5 py-0.5 rounded-full font-bold flex items-center shadow-2xs"
                  >
                    <Trophy className="w-3 h-3 mr-1 text-amber-600 dark:text-amber-400" />
                    {champ.seasonName} Champion
                  </span>
                ))}
                {standing && standing.currentStreak >= 2 && (
                  <span className="text-xs bg-red-100 dark:bg-red-950/90 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-500/30 px-2.5 py-0.5 rounded-full font-bold flex items-center">
                    <Flame className="w-3.5 h-3.5 mr-1 fill-red-500" />
                    {standing.currentStreak} Game Active Streak
                  </span>
                )}
                {standing && standing.longestStreak >= 3 && (
                  <span className="text-xs bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-400 border border-amber-300 dark:border-amber-500/30 px-2.5 py-0.5 rounded-full font-bold flex items-center">
                    <Medal className="w-3.5 h-3.5 mr-1" />
                    Best Streak: {standing.longestStreak}W
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Quick Metrics Ticker (including Championships column) */}
          {(standing || playerChampionships.length > 0) && (
            <div className={cn("grid gap-2 sm:gap-2.5 mt-4 sm:mt-5", standing ? "grid-cols-2 sm:grid-cols-5" : "grid-cols-1")}>
              {standing && (
                <>
                  <div className="bg-slate-100 dark:bg-slate-950/80 p-2.5 sm:p-3 rounded-2xl border border-slate-200 dark:border-slate-800 text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">
                      Total Points
                    </span>
                    <span className="text-lg sm:text-xl font-black font-display text-amber-700 dark:text-amber-400 tabular-nums">
                      {standing.points}
                    </span>
                  </div>
                  <div className="bg-slate-100 dark:bg-slate-950/80 p-2.5 sm:p-3 rounded-2xl border border-slate-200 dark:border-slate-800 text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">
                      Win Rate
                    </span>
                    <span className="text-lg sm:text-xl font-black font-display text-emerald-700 dark:text-emerald-400 tabular-nums">
                      {formatWinRate(standing.winRate)}
                    </span>
                  </div>
                  <div className="bg-slate-100 dark:bg-slate-950/80 p-2.5 sm:p-3 rounded-2xl border border-slate-200 dark:border-slate-800 text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">
                      Record
                    </span>
                    <span className="text-lg sm:text-xl font-black font-display text-slate-900 dark:text-slate-200 tabular-nums">
                      {standing.won}W - {standing.lost}L
                    </span>
                  </div>
                  <div className="bg-slate-100 dark:bg-slate-950/80 p-2.5 sm:p-3 rounded-2xl border border-slate-200 dark:border-slate-800 text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">
                      Podium Rate
                    </span>
                    <span className="text-lg sm:text-xl font-black font-display text-slate-700 dark:text-slate-300 tabular-nums">
                      {formatWinRate(standing.podiumRate)}
                    </span>
                  </div>
                </>
              )}

              {/* Championships Column */}
              <div
                className={cn(
                  "p-2.5 sm:p-3 rounded-2xl border text-center flex flex-col justify-center",
                  standing && "col-span-2 sm:col-span-1",
                  playerChampionships.length > 0
                    ? "bg-amber-50 dark:bg-amber-500/10 border-amber-300 dark:border-amber-500/40"
                    : "bg-slate-100 dark:bg-slate-950/80 border-slate-200 dark:border-slate-800"
                )}
              >
                <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 block">
                  Championships
                </span>
                <span
                  className={cn(
                    "text-lg sm:text-xl font-black font-display tabular-nums flex items-center justify-center gap-1",
                    playerChampionships.length > 0
                      ? "text-amber-700 dark:text-amber-400"
                      : "text-slate-600 dark:text-slate-400"
                  )}
                >
                  <span>{playerChampionships.length}</span>
                  {playerChampionships.length > 0 && <Trophy className="w-4 h-4 text-amber-500" />}
                </span>
                {playerChampionships.length > 0 && (
                  <span className="text-[10px] font-semibold text-amber-800 dark:text-amber-300 truncate">
                    {playerChampionships.map((c) => c.seasonName).join(", ")}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-6 pb-[calc(env(safe-area-inset-bottom,0px)+1.25rem)] sm:pb-6 space-y-5 overflow-y-auto flex-1 no-scrollbar">
          {/* 1. Last 5 Matches Badges */}
          {standing && (
            <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 font-display block">
                  Last 5 Matches
                </span>
                <span className="text-[11px] text-slate-400 dark:text-slate-500">
                  Oldest to newest
                </span>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                {standing.form.length === 0 ? (
                  <span className="text-xs text-slate-500">–</span>
                ) : (
                  standing.form.map((f, i) => (
                    <span
                      key={i}
                      title={`${f.result === "W" ? "Win" : f.result === "P" ? "Podium" : "Loss"} • ${formatDate(f.date)}`}
                      className={cn(
                        "w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-black text-xs select-none shadow-xs transition-transform hover:scale-110 cursor-help",
                        f.result === "W" && "bg-emerald-600 text-white shadow-emerald-600/30",
                        f.result === "P" && "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600/40",
                        f.result === "L" && "bg-rose-600 text-white shadow-rose-600/30"
                      )}
                    >
                      {f.result}
                    </span>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 2. Points Progression Chart */}
          {progressionData.length > 1 && (
            <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
                  <span>Cumulative Points Over Time</span>
                </span>
                <span className="text-[11px] text-slate-500">
                  {progressionData.length} Matches Logged
                </span>
              </div>

              <div className="h-36 sm:h-44 w-full">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <LineChart data={progressionData}>
                    <XAxis dataKey="match" stroke="#64748b" fontSize={10} tickLine={false} />
                    <YAxis stroke="#64748b" fontSize={10} tickLine={false} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0f172a",
                        border: "1px solid #334155",
                        borderRadius: "12px",
                        fontSize: "11px",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="points"
                      name="Total Points"
                      stroke={player.color || "#f59e0b"}
                      strokeWidth={3}
                      dot={{ r: 3 }}
                      activeDot={{ r: 5 }}
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* 3. Head-to-Head Comparison Tool */}
          <div className="p-3.5 sm:p-5 rounded-2xl bg-slate-50 dark:bg-gradient-to-br dark:from-slate-950/90 dark:to-slate-900 border border-slate-200 dark:border-slate-800 space-y-3.5 sm:space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 sm:gap-3">
              <div className="flex items-center space-x-2">
                <Swords className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                  Head-to-Head Comparison
                </h4>
              </div>

              {/* Rival Dropdown */}
              <div className="flex items-center space-x-2 w-full sm:w-auto">
                <span className="text-xs text-slate-500 dark:text-slate-400 shrink-0">Compare with:</span>
                <select
                  value={rivalId}
                  onChange={(e) => setRivalId(e.target.value)}
                  className="flex-1 sm:flex-none min-h-[38px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-xl px-2.5 py-1.5 focus:ring-1 focus:ring-blue-500 font-medium"
                >
                  {otherPlayers.map((op) => (
                    <option key={op.id} value={op.id}>
                      {op.avatar} {op.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {h2h && rivalPlayer && (
              <div className="space-y-3">
                {/* Visual score matchup bar */}
                <div className="grid grid-cols-3 gap-2 text-center items-center bg-white dark:bg-slate-950/60 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="min-w-0">
                    <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 block truncate">
                      {player.name}
                    </span>
                    <span className="text-lg sm:text-xl font-black text-amber-600 dark:text-amber-400 tabular-nums">
                      {h2h.playerAHigherFinishes}
                    </span>
                    <span className="text-[10px] text-slate-500 block uppercase">
                      Ahead
                    </span>
                  </div>

                  <div className="flex flex-col items-center">
                    <span className="text-[9px] sm:text-[10px] font-bold text-slate-500 uppercase leading-tight">
                      Matches Together
                    </span>
                    <span className="text-base font-black text-slate-700 dark:text-slate-300 tabular-nums mt-0.5">
                      {h2h.matchesTogether}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 block truncate">
                      {rivalPlayer.name}
                    </span>
                    <span className="text-lg sm:text-xl font-black text-amber-600 dark:text-amber-400 tabular-nums">
                      {h2h.playerBHigherFinishes}
                    </span>
                    <span className="text-[10px] text-slate-500 block uppercase">
                      Ahead
                    </span>
                  </div>
                </div>

                {/* Head-to-Head Points */}
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
                  <span>Points in Shared Matches:</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    {h2h.playerAPointsAgainst} pts vs {h2h.playerBPointsAgainst} pts
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* 4. Stats Per Game Type Table */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Stats Per Game Type
            </h4>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800/80 overflow-hidden">
              <table className="w-full text-left text-xs border-collapse table-auto">
                <thead className="bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 uppercase font-semibold border-b border-slate-200 dark:border-slate-800 text-[10px] sm:text-[11px] select-none">
                  <tr>
                    <th className="py-2.5 px-2.5 sm:px-3 text-left">Game</th>
                    <th className="py-2.5 px-1 sm:px-2 text-center whitespace-nowrap" title="Matches Played">MP</th>
                    <th className="py-2.5 px-1 sm:px-2 text-center text-emerald-700 dark:text-emerald-400 whitespace-nowrap" title="Matches Won">W</th>
                    <th className="py-2.5 px-1 sm:px-2 text-center whitespace-nowrap" title="Win Rate %">Win %</th>
                    <th className="py-2.5 px-1.5 sm:px-2 text-center text-amber-700 dark:text-amber-400 font-bold whitespace-nowrap" title="Points">Pts</th>
                    <th className="py-2.5 px-1.5 sm:px-2 text-center whitespace-nowrap">Best</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900/50">
                  {perGameStats.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-4 text-center text-slate-500 text-xs">
                        No matches recorded yet.
                      </td>
                    </tr>
                  ) : (
                    perGameStats.map((stat) => (
                      <tr key={stat.game.id}>
                        <td className="py-2.5 px-2.5 sm:px-3 font-semibold text-slate-800 dark:text-slate-200 font-display max-w-[120px] sm:max-w-none">
                          <div className="flex items-center space-x-1.5 min-w-0">
                            <span className="shrink-0">{stat.game.icon}</span>
                            <span className="truncate">{stat.game.name}</span>
                          </div>
                        </td>
                        <td className="py-2.5 px-1 sm:px-2 text-center text-slate-600 dark:text-slate-400 tabular-nums font-display whitespace-nowrap">
                          {stat.played}
                        </td>
                        <td className="py-2.5 px-1 sm:px-2 text-center font-bold text-emerald-700 dark:text-emerald-400 tabular-nums font-display whitespace-nowrap">
                          {stat.won}
                        </td>
                        <td className="py-2.5 px-1 sm:px-2 text-center text-slate-700 dark:text-slate-300 tabular-nums font-display text-[11px] whitespace-nowrap">
                          {formatWinRate(stat.winRate)}
                        </td>
                        <td className="py-2.5 px-1.5 sm:px-2 text-center font-bold text-amber-700 dark:text-amber-400 tabular-nums font-display whitespace-nowrap">
                          {stat.points}
                        </td>
                        <td className="py-2.5 px-1.5 sm:px-2 text-center text-slate-700 dark:text-slate-300 font-display whitespace-nowrap text-xs">
                          {stat.bestFinish ? `#${stat.bestFinish}` : "-"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* 5. Match History Log for this Player */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <History className="w-3.5 h-3.5" />
              <span>Match History ({recentMatches.length} Matches)</span>
            </h4>

            <div className="space-y-2">
              {recentMatches.slice(0, 8).map((session) => {
                const game = gameTypesMap.get(session.gameTypeId);
                const myResult = session.results.find(
                  (r) => r.playerId === player.id
                );
                const isWinner = myResult?.position === 1;

                return (
                  <div
                    key={session.id}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <span className="text-lg shrink-0">{game?.icon || "♠️"}</span>
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2 flex-wrap">
                          <span className="truncate">{game?.name || "Match"}</span>
                          <span className="text-[10px] text-slate-500 shrink-0">
                            {formatDate(session.date)}
                          </span>
                        </div>
                        {session.notes && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 italic truncate">
                            "{session.notes}"
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 shrink-0">
                      <span
                        className={cn(
                          "px-2 py-0.5 rounded-md font-bold text-[11px] whitespace-nowrap",
                          isWinner
                            ? "bg-emerald-500 text-slate-950"
                            : myResult?.position === 2
                            ? "bg-slate-300 text-slate-950"
                            : myResult?.position === 3
                            ? "bg-amber-600 text-amber-100"
                            : "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-400"
                        )}
                      >
                        Finish: #{myResult?.position}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
