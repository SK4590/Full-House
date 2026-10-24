"use client";

import React, { useState } from "react";
import {
  Trophy,
  Flame,
  Plus,
  Dices,
  Crown,
  History,
  TrendingUp,
  X,
  Palette,
  Sparkles,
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
  calculateStandings,
  parseScoringRule,
  PlayerData,
  GameTypeData,
  SessionData,
} from "@/lib/standings";
import { cn, formatWinRate, formatDate } from "@/lib/utils";

interface GameStandingsProps {
  players: PlayerData[];
  gameTypes: GameTypeData[];
  sessions: SessionData[];
  onSelectPlayer: (playerId: string) => void;
  onOpenAddSessionForGame?: (gameTypeId: string) => void;
  onAddNewGameType: (gameData: any) => Promise<boolean>;
}

export function GameStandings({
  players,
  gameTypes,
  sessions,
  onSelectPlayer,
  onOpenAddSessionForGame,
  onAddNewGameType,
}: GameStandingsProps) {
  const activeGames = gameTypes.filter((g) => !g.archived);
  const [selectedGameId, setSelectedGameId] = useState<string>(
    activeGames[0]?.id || ""
  );

  // New Game Modal state
  const [isAddGameOpen, setIsAddGameOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newIcon, setNewIcon] = useState("♠️");
  const [newDesc, setNewDesc] = useState("");
  const [newColor, setNewColor] = useState("#3b82f6");
  const [isWinLoss, setIsWinLoss] = useState(false);
  const [useRawTiebreaker, setUseRawTiebreaker] = useState(false);
  const [pos1Points, setPos1Points] = useState(3);
  const [pos2Points, setPos2Points] = useState(2);
  const [pos3Points, setPos3Points] = useState(1);
  const [isCreatingGame, setIsCreatingGame] = useState(false);

  const currentGame =
    activeGames.find((g) => g.id === selectedGameId) || activeGames[0];

  if (!currentGame) {
    return (
      <div className="text-center py-16 bg-slate-900/40 rounded-3xl border border-dashed border-slate-800">
        <Dices className="w-12 h-12 text-slate-500 mx-auto mb-3" />
        <h3 className="text-lg font-bold text-white">No Game Types Found</h3>
        <p className="text-sm text-slate-400 mb-4">
          Create your first card game to track standings.
        </p>
        <button
          onClick={() => setIsAddGameOpen(true)}
          className="bg-amber-500 text-slate-950 px-4 py-2 rounded-xl text-xs font-bold"
        >
          + Add Card Game
        </button>
      </div>
    );
  }

  // Filter sessions for this game
  const gameSessions = sessions.filter((s) => s.gameTypeId === currentGame.id);

  // Calculate game-specific standings
  const gameStandings = calculateStandings(players, [currentGame], gameSessions);

  // Game specific stats
  const dominantPlayer = gameStandings.length > 0 ? gameStandings[0] : null;
  const longestStreakPlayer = [...gameStandings]
    .filter((s) => s.longestStreak > 0)
    .sort((a, b) => b.longestStreak - a.longestStreak)[0];

  // Chart data: Points progression over time for top 4 players
  const chartPlayers = gameStandings.slice(0, 4);
  const sortedGameSessions = [...gameSessions].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  // Build cumulative points progression per matchday
  const cumulativePointsMap: Record<string, number> = {};
  for (const p of chartPlayers) {
    cumulativePointsMap[p.player.id] = 0;
  }

  const chartData = sortedGameSessions.map((session, sIdx) => {
    const dataPoint: any = {
      date: formatDate(session.date),
      match: `#${sIdx + 1}`,
    };
    const scoring = parseScoringRule(currentGame.scoringRule);

    for (const p of chartPlayers) {
      const res = session.results.find((r) => r.playerId === p.player.id);
      if (res) {
        let pts = 0;
        if (scoring.isWinLossOnly) {
          pts = res.position === 1 ? scoring.pointsByPosition["1"] ?? 3 : 0;
        } else {
          pts = scoring.pointsByPosition[String(res.position)] ?? 0;
        }
        cumulativePointsMap[p.player.id] += pts;
      }
      dataPoint[p.player.name] = cumulativePointsMap[p.player.id];
    }
    return dataPoint;
  });

  const handleCreateGame = async () => {
    if (!newName.trim()) return;
    setIsCreatingGame(true);
    const scoringRuleObj = {
      pointsByPosition: isWinLoss
        ? { "1": pos1Points }
        : { "1": pos1Points, "2": pos2Points, "3": pos3Points },
      isWinLossOnly: isWinLoss,
      useRawScoreTiebreaker: useRawTiebreaker,
    };

    const success = await onAddNewGameType({
      name: newName.trim(),
      icon: newIcon,
      description: newDesc.trim() || null,
      accentColor: newColor,
      scoringRule: JSON.stringify(scoringRuleObj),
    });

    setIsCreatingGame(false);
    if (success) {
      setIsAddGameOpen(false);
      setNewName("");
      setNewDesc("");
    }
  };

  const parsedRule = parseScoringRule(currentGame.scoringRule);

  return (
    <div className="space-y-6">
      {/* Game Selector Tabs & Add Game Button */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-2 overflow-x-auto pb-1 max-w-full no-scrollbar touch-pan-x">
          {activeGames.map((game) => {
            const isSelected = game.id === currentGame.id;
            return (
              <button
                key={game.id}
                onClick={() => setSelectedGameId(game.id)}
                className={cn(
                  "flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer active:scale-95 shrink-0",
                  isSelected
                    ? "bg-slate-800 text-white border-2 shadow-md"
                    : "bg-slate-900/80 text-slate-400 hover:text-slate-200 border border-slate-800"
                )}
                style={{
                  borderColor: isSelected ? game.accentColor : undefined,
                }}
              >
                <span className="text-base">{game.icon}</span>
                <span>{game.name}</span>
              </button>
            );
          })}
        </div>

        <button
          onClick={() => setIsAddGameOpen(true)}
          className="bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold px-3 py-2 rounded-xl flex items-center justify-center space-x-1.5 transition cursor-pointer self-stretch sm:self-auto shrink-0 min-h-[38px] active:scale-95"
        >
          <Plus className="w-4 h-4 text-amber-400" />
          <span>Add Game Type</span>
        </button>
      </div>

      {/* Hero Card for Selected Game */}
      <div
        className="p-5 sm:p-6 rounded-3xl border relative overflow-hidden backdrop-blur-xl shadow-xl"
        style={{
          background: `linear-gradient(135deg, ${currentGame.accentColor}15 0%, rgba(15, 23, 42, 0.85) 60%)`,
          borderColor: `${currentGame.accentColor}40`,
        }}
      >
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          {/* Game Title & Rule info */}
          <div className="flex items-center space-x-4">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl border shadow-lg"
              style={{
                backgroundColor: `${currentGame.accentColor}25`,
                borderColor: `${currentGame.accentColor}60`,
              }}
            >
              {currentGame.icon}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-black font-display text-white">
                  {currentGame.name}
                </h2>
                <span
                  className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border"
                  style={{
                    backgroundColor: `${currentGame.accentColor}20`,
                    borderColor: `${currentGame.accentColor}50`,
                    color: currentGame.accentColor,
                  }}
                >
                  {parsedRule.isWinLossOnly ? "Win/Loss Only" : "Position Points"}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1 max-w-lg">
                {currentGame.description || "Classic competitive card showdown."}
              </p>
              <div className="flex items-center gap-2 mt-2 text-[11px] text-slate-400">
                <span className="font-semibold text-slate-200">Scoring:</span>
                {parsedRule.isWinLossOnly ? (
                  <span>Win = {parsedRule.pointsByPosition["1"] ?? 3} pts</span>
                ) : (
                  <span>
                    1st = {parsedRule.pointsByPosition["1"] ?? 3}pts • 2nd ={" "}
                    {parsedRule.pointsByPosition["2"] ?? 2}pts • 3rd ={" "}
                    {parsedRule.pointsByPosition["3"] ?? 1}pt
                  </span>
                )}
                {parsedRule.useRawScoreTiebreaker && (
                  <span className="text-amber-400">• Chips tiebreaker active</span>
                )}
              </div>
            </div>
          </div>

          {/* Key Game Stats Quick Ticker */}
          <div className="grid grid-cols-3 gap-2 w-full md:w-auto">
            <div className="bg-slate-950/70 p-2 sm:p-3 rounded-2xl border border-slate-800 text-center min-w-0">
              <span className="text-[10px] font-bold uppercase text-slate-500 block">
                Matches
              </span>
              <span className="text-base sm:text-lg font-black font-display text-white tabular-nums">
                {gameSessions.length}
              </span>
            </div>

            <div className="bg-slate-950/70 p-2 sm:p-3 rounded-2xl border border-slate-800 text-center min-w-0">
              <span className="text-[10px] font-bold uppercase text-amber-400 block flex items-center justify-center gap-0.5">
                <Crown className="w-2.5 h-2.5" />
                <span>Leader</span>
              </span>
              <span className="text-xs font-bold text-slate-200 truncate block mt-0.5">
                {dominantPlayer ? dominantPlayer.player.name : "-"}
              </span>
            </div>

            <div className="bg-slate-950/70 p-2 sm:p-3 rounded-2xl border border-slate-800 text-center min-w-0">
              <span className="text-[10px] font-bold uppercase text-red-400 block flex items-center justify-center gap-0.5">
                <Flame className="w-2.5 h-2.5" />
                <span>Streak</span>
              </span>
              <span className="text-base sm:text-lg font-black font-display text-red-400 tabular-nums">
                {longestStreakPlayer ? `${longestStreakPlayer.longestStreak}W` : "-"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Mini Points Over Time Trend Chart */}
      {chartData.length > 1 && chartPlayers.length > 0 && (
        <div className="p-4 sm:p-5 rounded-2xl border border-slate-800/80 bg-slate-900/60 backdrop-blur-md space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Points Race Progression (Top Competitors)
              </h4>
            </div>
            <span className="text-[11px] text-slate-500">Last {chartData.length} matches</span>
          </div>

          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="match" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    border: "1px solid #334155",
                    borderRadius: "12px",
                    fontSize: "11px",
                  }}
                />
                {chartPlayers.map((cp, idx) => {
                  const colors = ["#f59e0b", "#10b981", "#3b82f6", "#ec4899"];
                  return (
                    <Line
                      key={cp.player.id}
                      type="monotone"
                      dataKey={cp.player.name}
                      stroke={cp.player.color || colors[idx % colors.length]}
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                      activeDot={{ r: 5 }}
                    />
                  );
                })}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Game Standings Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/70 backdrop-blur-md shadow-xl">
        <div className="px-5 py-3.5 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
          <h3 className="font-display font-bold text-sm text-slate-200 flex items-center gap-2">
            <span>{currentGame.icon}</span>
            <span>{currentGame.name} Standings</span>
          </h3>
          <span className="text-xs text-slate-400">
            {gameStandings.length} Players Ranked
          </span>
        </div>

        {/* Mobile Stacked Cards (< md screens) */}
        <div className="md:hidden p-3 space-y-2.5">
          {gameStandings.length === 0 ? (
            <div className="py-8 text-center text-slate-500 text-xs">
              No matches played for this game yet.
            </div>
          ) : (
            gameStandings.map((item, index) => (
              <div
                key={item.player.id}
                onClick={() => onSelectPlayer(item.player.id)}
                className={cn(
                  "p-3.5 rounded-2xl border transition-all active:scale-[0.98] cursor-pointer flex items-center justify-between",
                  index === 0
                    ? "bg-gradient-to-r from-amber-500/15 via-slate-900 to-slate-900 border-amber-500/50 shadow-md shadow-amber-500/5"
                    : index === 1
                    ? "bg-slate-900/80 border-slate-700/80"
                    : index === 2
                    ? "bg-slate-900/80 border-amber-800/60"
                    : "bg-slate-900/60 border-slate-800/80 hover:border-slate-700"
                )}
              >
                <div className="flex items-center space-x-3 min-w-0 flex-1 mr-2">
                  <span
                    className={cn(
                      "w-6 h-6 rounded-lg inline-flex items-center justify-center text-xs font-black font-display shrink-0",
                      index === 0 && "bg-amber-400 text-slate-950",
                      index === 1 && "bg-slate-300 text-slate-950",
                      index === 2 && "bg-amber-700 text-amber-100",
                      index > 2 && "bg-slate-800 text-slate-400"
                    )}
                  >
                    {item.rank}
                  </span>
                  <span className="text-xl shrink-0">{item.player.avatar}</span>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-sm text-slate-100 flex items-center gap-1.5 truncate">
                      <span className="truncate">{item.player.name}</span>
                      {item.currentStreak >= 2 && (
                        <span className="text-[9px] bg-red-950 text-red-400 px-1 py-0.5 rounded font-bold shrink-0">
                          🔥 {item.currentStreak}W
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400 block truncate">
                      {item.won}W - {item.second}S - {item.lost}L ({formatWinRate(item.winRate)})
                    </span>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-lg font-black font-display text-amber-400 tabular-nums">
                    {item.points}
                  </span>
                  <span className="text-[9px] text-slate-500 block font-bold uppercase">PTS</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop & Tablet Table (>= md screens) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-950/90 text-[11px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800/80">
              <tr>
                <th className="py-3 px-4 w-14 text-center">Pos</th>
                <th className="py-3 px-4">Player</th>
                <th className="py-3 px-3 text-center w-14">P</th>
                <th className="py-3 px-3 text-center w-14 text-emerald-400">W</th>
                <th className="py-3 px-3 text-center w-14 text-slate-300">2nd</th>
                <th className="py-3 px-3 text-center w-14 text-amber-600">3rd</th>
                <th className="py-3 px-3 text-center w-14 text-slate-500">L</th>
                <th className="py-3 px-4 text-center w-20 text-amber-400 font-bold">Pts</th>
                <th className="py-3 px-4 text-center w-20">Win %</th>
                <th className="py-3 px-4 text-center w-28">Streak</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50 text-sm">
              {gameStandings.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-slate-500 text-xs">
                    No matches played for this game yet.
                  </td>
                </tr>
              ) : (
                gameStandings.map((item, index) => (
                  <tr
                    key={item.player.id}
                    onClick={() => onSelectPlayer(item.player.id)}
                    className="hover:bg-slate-800/50 transition cursor-pointer"
                  >
                    <td className="py-3 px-4 text-center font-display font-bold">
                      <span
                        className={cn(
                          "w-6 h-6 rounded-lg inline-flex items-center justify-center text-xs font-black",
                          index === 0 && "bg-amber-400 text-slate-950",
                          index === 1 && "bg-slate-300 text-slate-950",
                          index === 2 && "bg-amber-700 text-amber-100",
                          index > 2 && "text-slate-400"
                        )}
                      >
                        {item.rank}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-2.5">
                        <span className="text-lg">{item.player.avatar}</span>
                        <span className="font-bold text-slate-100 hover:text-amber-400">
                          {item.player.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-center text-slate-400 tabular-nums">
                      {item.played}
                    </td>
                    <td className="py-3 px-3 text-center font-bold text-emerald-400 tabular-nums">
                      {item.won}
                    </td>
                    <td className="py-3 px-3 text-center text-slate-300 tabular-nums">
                      {item.second}
                    </td>
                    <td className="py-3 px-3 text-center text-amber-600 tabular-nums">
                      {item.third}
                    </td>
                    <td className="py-3 px-3 text-center text-slate-500 tabular-nums">
                      {item.lost}
                    </td>
                    <td className="py-3 px-4 text-center font-display font-black text-amber-400 tabular-nums">
                      {item.points}
                    </td>
                    <td className="py-3 px-4 text-center text-xs font-semibold text-slate-300 tabular-nums">
                      {formatWinRate(item.winRate)}
                    </td>
                    <td className="py-3 px-4 text-center text-xs">
                      {item.currentStreak >= 2 ? (
                        <span className="inline-flex items-center text-[10px] bg-red-950/80 text-red-400 font-bold px-2 py-0.5 rounded-full">
                          🔥 {item.currentStreak}W
                        </span>
                      ) : (
                        <span className="text-slate-600">-</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add New Game Type Modal */}
      {isAddGameOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
                <Dices className="w-5 h-5 text-amber-400" />
                <span>Create New Card Game</span>
              </h3>
              <button
                onClick={() => setIsAddGameOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-300 uppercase block mb-1">
                  Game Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Rummy, Spades, Hearts"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-300 uppercase block mb-1">
                    Icon / Emoji
                  </label>
                  <select
                    value={newIcon}
                    onChange={(e) => setNewIcon(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 text-sm"
                  >
                    <option value="♠️">♠️ Spade</option>
                    <option value="♥️">♥️ Heart</option>
                    <option value="♦️">♦️ Diamond</option>
                    <option value="♣️">♣️ Club</option>
                    <option value="🃏">🃏 Joker</option>
                    <option value="👑">👑 Crown</option>
                    <option value="🌈">🌈 Rainbow</option>
                    <option value="🪙">🪙 Coin</option>
                    <option value="🎲">🎲 Dice</option>
                    <option value="🎯">🎯 Target</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-300 uppercase block mb-1">
                    Accent Color
                  </label>
                  <input
                    type="color"
                    value={newColor}
                    onChange={(e) => setNewColor(e.target.value)}
                    className="w-full h-9 bg-slate-950 border border-slate-800 rounded-xl p-1 cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-300 uppercase block mb-1">
                  Description
                </label>
                <input
                  type="text"
                  placeholder="Rules, deck size, stakes..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 text-xs"
                />
              </div>

              {/* Scoring Mode Switcher */}
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-3">
                <label className="font-bold text-amber-400 uppercase block">
                  Scoring Configuration
                </label>
                <div className="flex items-center space-x-4">
                  <label className="flex items-center space-x-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="scoringMode"
                      checked={!isWinLoss}
                      onChange={() => setIsWinLoss(false)}
                      className="accent-amber-500"
                    />
                    <span className="text-slate-200">Podium Points</span>
                  </label>
                  <label className="flex items-center space-x-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="scoringMode"
                      checked={isWinLoss}
                      onChange={() => setIsWinLoss(true)}
                      className="accent-amber-500"
                    />
                    <span className="text-slate-200">Win / Loss Only</span>
                  </label>
                </div>

                {!isWinLoss ? (
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <div>
                      <span className="text-[10px] text-slate-400 block">1st Place</span>
                      <input
                        type="number"
                        value={pos1Points}
                        onChange={(e) => setPos1Points(Number(e.target.value))}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg p-1 text-center text-amber-400 font-bold"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">2nd Place</span>
                      <input
                        type="number"
                        value={pos2Points}
                        onChange={(e) => setPos2Points(Number(e.target.value))}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg p-1 text-center text-slate-300 font-bold"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">3rd Place</span>
                      <input
                        type="number"
                        value={pos3Points}
                        onChange={(e) => setPos3Points(Number(e.target.value))}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg p-1 text-center text-amber-600 font-bold"
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <span className="text-[10px] text-slate-400 block">
                      Points for Winner (Loss gets 0)
                    </span>
                    <input
                      type="number"
                      value={pos1Points}
                      onChange={(e) => setPos1Points(Number(e.target.value))}
                      className="w-24 bg-slate-900 border border-slate-800 rounded-lg p-1 text-center text-amber-400 font-bold"
                    />
                  </div>
                )}

                <label className="flex items-center space-x-2 pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useRawTiebreaker}
                    onChange={(e) => setUseRawTiebreaker(e.target.checked)}
                    className="rounded accent-amber-500"
                  />
                  <span className="text-slate-300">
                    Use chips / raw score difference as tiebreaker
                  </span>
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setIsAddGameOpen(false)}
                className="px-4 py-2 rounded-xl text-slate-400 hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateGame}
                disabled={isCreatingGame || !newName.trim()}
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs transition"
              >
                {isCreatingGame ? "Saving..." : "Create Game"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
