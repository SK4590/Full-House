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
  List,
  LayoutGrid,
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
  onRequireAdmin?: (action: () => void) => void;
}

export function GameStandings({
  players,
  gameTypes,
  sessions,
  onSelectPlayer,
  onOpenAddSessionForGame,
  onAddNewGameType,
  onRequireAdmin,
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
  const [mobileMode, setMobileMode] = useState<"table" | "cards">("table");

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
          onClick={() => {
            if (onRequireAdmin) {
              onRequireAdmin(() => setIsAddGameOpen(true));
            } else {
              setIsAddGameOpen(true);
            }
          }}
          className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-sm transition"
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
    <div className="space-y-4 sm:space-y-6">
      {/* Game Selector Tabs & Add Game Button (Seamless single row) */}
      <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1 max-w-full no-scrollbar touch-scroll-x pr-2">
        <div className="flex items-center space-x-2 shrink-0">
          {activeGames.map((game) => {
            const isSelected = game.id === currentGame.id;
            return (
              <button
                key={game.id}
                onClick={() => setSelectedGameId(game.id)}
                className={cn(
                  "flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer active:scale-95 shrink-0 min-h-[38px]",
                  isSelected
                    ? "bg-slate-900 text-white dark:bg-slate-800 dark:text-white shadow-md ring-1"
                    : "bg-white text-slate-700 hover:text-slate-900 dark:bg-slate-900/80 dark:text-slate-400 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-800/80 shadow-2xs"
                )}
                style={{
                  borderColor: isSelected ? game.accentColor : undefined,
                  boxShadow: isSelected ? `0 0 16px -4px ${game.accentColor}50` : undefined,
                }}
              >
                <span className="text-base">{game.icon}</span>
                <span>{game.name}</span>
              </button>
            );
          })}
        </div>

        {/* Sleek inline + Add Game pill */}
        <button
          onClick={() => {
            if (onRequireAdmin) {
              onRequireAdmin(() => setIsAddGameOpen(true));
            } else {
              setIsAddGameOpen(true);
            }
          }}
          className="bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white text-xs font-semibold px-3 py-2 rounded-xl flex items-center space-x-1.5 transition cursor-pointer shrink-0 active:scale-95 min-h-[38px] shadow-2xs"
        >
          <Plus className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400" />
          <span>Add Game</span>
        </button>
      </div>

      {/* Hero Card for Selected Game */}
      <div
        className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl border relative overflow-hidden backdrop-blur-xl shadow-lg bg-white/95 dark:bg-slate-900/90 transition-colors"
        style={{
          borderColor: `${currentGame.accentColor}40`,
        }}
      >
        {/* Atmospheric Ambient Glow */}
        <div
          className="absolute -top-20 -left-20 w-72 h-72 rounded-full blur-3xl pointer-events-none opacity-15 dark:opacity-25"
          style={{ backgroundColor: currentGame.accentColor }}
        />

        <div className="relative z-10 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 sm:gap-6">
          {/* Game Title & Rule info */}
          <div className="flex items-start sm:items-center space-x-3.5 min-w-0 flex-1">
            <div
              className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center text-2xl sm:text-3xl border shadow-md shrink-0 mt-0.5 sm:mt-0"
              style={{
                backgroundColor: `${currentGame.accentColor}18`,
                borderColor: `${currentGame.accentColor}50`,
                boxShadow: `0 0 20px -5px ${currentGame.accentColor}30`,
              }}
            >
              {currentGame.icon}
            </div>
            <div className="min-w-0 flex-1">
              {/* Title & Badge */}
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl sm:text-2xl font-black font-display text-slate-900 dark:text-white tracking-tight leading-tight">
                  {currentGame.name}
                </h2>
                <span
                  className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border shrink-0"
                  style={{
                    backgroundColor: `${currentGame.accentColor}18`,
                    borderColor: `${currentGame.accentColor}45`,
                    color: currentGame.accentColor,
                  }}
                >
                  {parsedRule.isWinLossOnly ? "Win/Loss Only" : "Position Points"}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 line-clamp-2 max-w-lg leading-relaxed font-medium">
                {currentGame.description || "Classic competitive card showdown."}
              </p>

              {/* Sleek Scoring Chips */}
              <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mr-0.5">
                  Scoring:
                </span>
                {parsedRule.isWinLossOnly ? (
                  <span className="px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/80 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                    Win = {parsedRule.pointsByPosition["1"] ?? 3} pts
                  </span>
                ) : (
                  <>
                    <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                      1ST: {parsedRule.pointsByPosition["1"] ?? 3}pts
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                      2ND: {parsedRule.pointsByPosition["2"] ?? 2}pts
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-400">
                      3RD: {parsedRule.pointsByPosition["3"] ?? 1}pt
                    </span>
                  </>
                )}
                {parsedRule.useRawScoreTiebreaker && (
                  <span className="px-2 py-0.5 rounded-lg bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-[11px] font-semibold text-amber-800 dark:text-amber-400">
                    🪙 Chips Tiebreaker
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Key Game Stats Quick Ticker */}
          <div className="grid grid-cols-3 gap-2 w-full md:w-auto shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-200 dark:border-slate-800/60">
            <div className="bg-slate-50 dark:bg-slate-950/70 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl border border-slate-200 dark:border-slate-800/90 text-center min-w-0 flex flex-col justify-center shadow-2xs">
              <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-0.5">
                Matches
              </span>
              <span className="text-base sm:text-lg font-black font-display text-slate-900 dark:text-white tabular-nums leading-tight">
                {gameSessions.length}
              </span>
            </div>

            <div className="bg-slate-50 dark:bg-slate-950/70 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl border border-slate-200 dark:border-slate-800/90 text-center min-w-0 flex flex-col justify-center shadow-2xs">
              <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 flex items-center justify-center gap-1 mb-0.5">
                <Crown className="w-2.5 h-2.5" />
                <span>Leader</span>
              </span>
              <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 truncate block leading-tight">
                {dominantPlayer ? dominantPlayer.player.name : "-"}
              </span>
            </div>

            <div className="bg-slate-50 dark:bg-slate-950/70 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl border border-slate-200 dark:border-slate-800/90 text-center min-w-0 flex flex-col justify-center shadow-2xs">
              <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400 flex items-center justify-center gap-1 mb-0.5">
                <Flame className="w-2.5 h-2.5" />
                <span>Streak</span>
              </span>
              <span className="text-base sm:text-lg font-black font-display text-rose-600 dark:text-rose-400 tabular-nums leading-tight">
                {longestStreakPlayer ? `${longestStreakPlayer.longestStreak}W` : "-"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Mini Points Over Time Trend Chart */}
      {chartData.length > 1 && chartPlayers.length > 0 && (
        <div className="p-4 sm:p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800/80 bg-white/95 dark:bg-slate-900/60 backdrop-blur-md space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-300">
                Points Race Progression (Top Competitors)
              </h4>
            </div>
            <span className="text-[11px] text-slate-500">Last {chartData.length} matches</span>
          </div>

          <div className="h-40 sm:h-48 w-full">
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
                  const colors = ["#3b82f6", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6", "#06b6d4"];
                  const allSame = chartPlayers.length > 1 && chartPlayers.every(p => p.player.color?.toLowerCase() === chartPlayers[0].player.color?.toLowerCase());
                  const strokeColor = allSame ? colors[idx % colors.length] : (cp.player.color || colors[idx % colors.length]);
                  return (
                    <Line
                      key={cp.player.id}
                      type="monotone"
                      dataKey={cp.player.name}
                      stroke={strokeColor}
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
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 dark:border-slate-800/80 bg-white/95 dark:bg-slate-900/70 backdrop-blur-md shadow-xl transition-colors">
        <div className="px-4 sm:px-5 py-3.5 bg-slate-50 dark:bg-slate-950/80 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <h3 className="font-display font-bold text-sm text-slate-900 dark:text-slate-200 flex items-center gap-2">
              <span>{currentGame.icon}</span>
              <span>{currentGame.name} Standings</span>
            </h3>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:inline">
              ({gameStandings.length} Players)
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Mobile Switch: Table vs Cards */}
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
            <span className="text-xs text-slate-500 dark:text-slate-400 sm:hidden">
              {gameStandings.length} Ranked
            </span>
          </div>
        </div>

        {/* Mobile Stacked Cards (Visible ONLY when user chooses cards on mobile) */}
        {mobileMode === "cards" && (
          <div className="md:hidden p-3 space-y-2.5">
            {gameStandings.length === 0 ? (
              <div className="py-8 text-center text-slate-500 text-xs">
                No matches played for this game yet.
              </div>
            ) : (
              gameStandings.map((item) => (
                <div
                  key={item.player.id}
                  onClick={() => onSelectPlayer(item.player.id)}
                  className={cn(
                    "p-3.5 rounded-2xl border transition-all cursor-pointer active:scale-[0.98] shadow-sm space-y-2.5",
                    item.rank === 1
                      ? "border-amber-300 dark:border-amber-500/40 bg-gradient-to-r from-amber-50 dark:from-amber-500/10 via-white dark:via-slate-900 to-white dark:to-slate-900 shadow-amber-500/5"
                      : "border-slate-200/90 dark:border-slate-800/80 bg-white/95 dark:bg-slate-900/80 hover:border-slate-300 dark:hover:border-slate-700/80"
                  )}
                >
                  {/* Row 1: Pos + Avatar + Name + Streak + Points */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center space-x-2.5 min-w-0">
                      {item.rank === 1 ? (
                        <span className="w-6 h-6 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-500/40 flex items-center justify-center font-black text-xs font-display shadow-xs shrink-0">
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

                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-sm border border-slate-700/80 shrink-0 shadow-xs ring-1 ring-slate-800"
                        style={{ backgroundColor: `${item.player.color}24` }}
                      >
                        {item.player.avatar || "🃏"}
                      </div>

                      <div className="flex items-center space-x-1.5 min-w-0">
                        <span className="font-display font-bold text-[14px] text-slate-100 tracking-tight truncate">
                          {item.player.name}
                        </span>
                        {item.currentStreak >= 2 && (
                          <span className="text-[10px] text-amber-400 font-bold shrink-0 flex items-center">
                            🔥{item.currentStreak}W
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-baseline space-x-1 shrink-0">
                      <span className="text-lg font-black text-white tabular-nums tracking-tight font-display">
                        {item.points}
                      </span>
                      <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400">
                        pts
                      </span>
                    </div>
                  </div>

                  {/* Row 2: Detailed Stats & Win % */}
                  <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800/60 pt-2 text-xs">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center space-x-1.5 font-medium">
                      <span>{item.played} MP</span>
                      <span>•</span>
                      <span>{item.won} W</span>
                      <span>•</span>
                      <span>{item.second} 2ND</span>
                      <span>•</span>
                      <span>{item.third} 3RD</span>
                      <span>•</span>
                      <span>{item.lost} L</span>
                    </div>

                    <span className="text-slate-700 dark:text-slate-300 font-semibold font-display text-[11px] shrink-0">
                      {formatWinRate(item.winRate)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Master Game Standings Table - Zero Horizontal Scroll, No Dividing Lines */}
        <div className={cn(
          "w-full",
          mobileMode === "cards" ? "hidden md:block" : "block"
        )}>
          <table className="w-full text-left border-collapse table-auto">
            <thead className="bg-slate-50 dark:bg-slate-950/90 text-[10px] sm:text-[11px] uppercase tracking-wider font-extrabold text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800/80 select-none">
              <tr>
                <th className="py-2.5 sm:py-3 px-1.5 sm:px-3 text-center w-8 sm:w-10 whitespace-nowrap">Pos</th>
                <th className="py-2.5 sm:py-3 px-2 sm:px-4 text-left">Player</th>
                <th className="py-2.5 sm:py-3 px-1 sm:px-2 text-center w-7 sm:w-10 whitespace-nowrap" title="Matches Played">MP</th>
                <th className="py-2.5 sm:py-3 px-1 sm:px-2 text-center w-7 sm:w-9 whitespace-nowrap" title="Matches Won">W</th>
                <th className="hidden sm:table-cell py-3 px-1.5 sm:px-2 text-center sm:w-10 whitespace-nowrap" title="2nd Place Finishes">2ND</th>
                <th className="hidden sm:table-cell py-3 px-1.5 sm:px-2 text-center sm:w-10 whitespace-nowrap" title="3rd Place Finishes">3RD</th>
                <th className="hidden sm:table-cell py-3 px-1.5 sm:px-2 text-center sm:w-9 whitespace-nowrap" title="Losses">L</th>
                <th className="py-2.5 sm:py-3 px-1 sm:px-3 text-center text-slate-900 dark:text-white font-black w-8 sm:w-14 whitespace-nowrap" title="Total Points">Pts</th>
                <th className="hidden sm:table-cell py-3 px-1.5 sm:px-2 text-center sm:w-14 whitespace-nowrap" title="Win Rate %">Win %</th>
                <th className="py-2.5 sm:py-3 px-2 sm:px-3 text-center w-14 sm:w-20 whitespace-nowrap" title="Active Winning Streak">Streak</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs sm:text-sm">
              {gameStandings.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-slate-500 text-xs">
                    No matches played for this game yet.
                  </td>
                </tr>
              ) : (
                gameStandings.map((item) => (
                  <tr
                    key={item.player.id}
                    onClick={() => onSelectPlayer(item.player.id)}
                    className="group hover:bg-slate-50 dark:hover:bg-slate-800/40 active:bg-slate-100 dark:active:bg-slate-800/60 transition-colors cursor-pointer"
                  >
                    {/* Pos */}
                    <td className="py-2.5 sm:py-3 px-1 sm:px-2 text-center font-bold whitespace-nowrap">
                      <div className="flex items-center justify-center">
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
                      </div>
                    </td>

                    {/* Player */}
                    <td className="py-2.5 sm:py-3 px-2 sm:px-4 text-left">
                      <div className="flex items-center space-x-2 sm:space-x-2.5 min-w-0">
                        <div
                          className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-[12px] sm:text-sm border border-slate-200 dark:border-slate-700/80 shrink-0 shadow-xs ring-1 ring-slate-100 dark:ring-slate-800"
                          style={{ backgroundColor: `${item.player.color}25` }}
                        >
                          {item.player.avatar || "🃏"}
                        </div>
                        <div className="flex flex-col min-w-0 flex-1">
                          <span className="font-bold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors font-display text-xs sm:text-sm truncate">
                            {item.player.name}
                          </span>
                          {/* Secondary info shown directly under name on mobile portrait */}
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium sm:hidden block truncate mt-0.5">
                            {item.second} 2ND • {item.third} 3RD • {formatWinRate(item.winRate)}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* MP */}
                    <td className="py-2.5 sm:py-3 px-1 sm:px-2 text-center text-slate-700 dark:text-slate-300 font-semibold tabular-nums font-display text-xs sm:text-sm whitespace-nowrap">
                      {item.played}
                    </td>

                    {/* W */}
                    <td className="py-2.5 sm:py-3 px-1 sm:px-2 text-center text-slate-700 dark:text-slate-300 font-semibold tabular-nums font-display text-xs sm:text-sm whitespace-nowrap">
                      {item.won}
                    </td>

                    {/* 2ND */}
                    <td className="hidden sm:table-cell py-2.5 sm:py-3 px-1.5 sm:px-2 text-center text-slate-500 dark:text-slate-400 font-semibold tabular-nums font-display text-xs sm:text-sm whitespace-nowrap">
                      {item.second}
                    </td>

                    {/* 3RD */}
                    <td className="hidden sm:table-cell py-2.5 sm:py-3 px-1.5 sm:px-2 text-center text-slate-500 dark:text-slate-400 font-semibold tabular-nums font-display text-xs sm:text-sm whitespace-nowrap">
                      {item.third}
                    </td>

                    {/* L */}
                    <td className="hidden sm:table-cell py-2.5 sm:py-3 px-1.5 sm:px-2 text-center text-slate-500 dark:text-slate-400 font-semibold tabular-nums font-display text-xs sm:text-sm whitespace-nowrap">
                      {item.lost}
                    </td>

                    {/* Pts */}
                    <td className="py-2.5 sm:py-3 px-1 sm:px-3 text-center font-black text-slate-900 dark:text-white text-xs sm:text-base tabular-nums font-display tracking-tight bg-slate-100/60 dark:bg-slate-800/10 whitespace-nowrap">
                      {item.points}
                    </td>

                    {/* Win % */}
                    <td className="hidden sm:table-cell py-2.5 sm:py-3 px-1.5 sm:px-2 text-center text-[11px] sm:text-xs font-semibold text-slate-600 dark:text-slate-400 tabular-nums font-display whitespace-nowrap">
                      {formatWinRate(item.winRate)}
                    </td>

                    {/* Streak */}
                    <td className="py-2.5 sm:py-3 px-2 sm:px-3 text-center whitespace-nowrap">
                      {item.currentStreak >= 2 ? (
                        <span className="inline-flex items-center text-[9px] sm:text-[10px] bg-amber-100 dark:bg-amber-950/70 border border-amber-300 dark:border-amber-500/30 text-amber-800 dark:text-amber-400 font-bold px-1.5 sm:px-2 py-0.5 rounded-full">
                          🔥 {item.currentStreak}W
                        </span>
                      ) : null}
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
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 w-full max-w-md shadow-2xl space-y-4 max-h-[92vh] sm:max-h-[90vh] overflow-y-auto pb-[calc(env(safe-area-inset-bottom,0px)+1rem)] sm:pb-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
                <Dices className="w-5 h-5 text-blue-400" />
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
                  placeholder="e.g. Spades, Hearts, Bridge"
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
                    <option value="🎴">🎴 Playing Cards</option>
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
                      <span className="text-[10px] text-slate-400 block">1ST Place</span>
                      <input
                        type="number"
                        value={pos1Points}
                        onChange={(e) => setPos1Points(Number(e.target.value))}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg p-1 text-center text-amber-400 font-bold"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">2ND Place</span>
                      <input
                        type="number"
                        value={pos2Points}
                        onChange={(e) => setPos2Points(Number(e.target.value))}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg p-1 text-center text-slate-300 font-bold"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">3RD Place</span>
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
                className="min-h-[44px] px-4 py-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 text-xs font-semibold cursor-pointer active:scale-95 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateGame}
                disabled={isCreatingGame || !newName.trim()}
                className="min-h-[44px] bg-blue-600 hover:bg-blue-500 text-white font-semibold px-4 py-2 rounded-xl text-xs transition cursor-pointer active:scale-95 disabled:opacity-40"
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
