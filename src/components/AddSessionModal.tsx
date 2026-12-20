"use client";

import React, { useState, useEffect } from "react";
import confetti from "canvas-confetti";
import {
  X,
  Plus,
  ArrowUp,
  ArrowDown,
  Sparkles,
  Trophy,
  Calendar,
  Check,
  Search,
  UserPlus,
  Trash2,
  Dices,
  ChevronDown,
  Clock,
} from "lucide-react";
import { parseScoringRule, calculatePointsForPosition } from "@/lib/standings";
import { AvatarPicker } from "@/components/AvatarPicker";
import { cn } from "@/lib/utils";

interface Player {
  id: string;
  name: string;
  avatar: string;
  color: string;
  active: boolean;
}

interface GameType {
  id: string;
  name: string;
  icon: string;
  scoringRule: string;
  accentColor: string;
  archived?: boolean;
}

interface Season {
  id: string;
  name: string;
  isActive: boolean;
}

export interface EditableSession {
  id: string;
  gameTypeId: string;
  seasonId?: string | null;
  date: string;
  notes?: string | null;
  results: {
    playerId: string;
    position: number;
    rawScore?: number | null;
  }[];
}

interface AddSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveSession: (sessionData: any) => Promise<boolean>;
  players: Player[];
  gameTypes: GameType[];
  seasons: Season[];
  onAddNewPlayerInline: (name: string, avatar?: string) => Promise<Player | null>;
  onAddNewGameType?: (gameData: any) => Promise<any>;
  editingSession?: EditableSession | null;
}

const PRESET_GAMES = [
  {
    name: "Texas Hold'em Poker",
    icon: "♠️",
    accentColor: "#059669",
    description: "No-Limit Texas Hold'em with chip buy-ins",
    scoringRule: JSON.stringify({
      pointsByPosition: { "1": 5, "2": 3, "3": 1 },
      isWinLossOnly: false,
      useRawScoreTiebreaker: true,
    }),
  },
  {
    name: "Omaha Hold 'em",
    icon: "♦️",
    accentColor: "#0284c7",
    description: "Pot-Limit Omaha with 4 hole cards and pot buy-ins",
    scoringRule: JSON.stringify({
      pointsByPosition: { "1": 5, "2": 3, "3": 1 },
      isWinLossOnly: false,
      useRawScoreTiebreaker: true,
    }),
  },
  {
    name: "Bluff",
    icon: "🃏",
    accentColor: "#7c3aed",
    description: "Fast-paced bluffing game where winner takes points",
    scoringRule: JSON.stringify({
      pointsByPosition: { "1": 3 },
      isWinLossOnly: true,
      useRawScoreTiebreaker: false,
    }),
  },
  {
    name: "Uno",
    icon: "🎴",
    accentColor: "#dc2626",
    description: "High-octane party card game with reverse & draw 4",
    scoringRule: JSON.stringify({
      pointsByPosition: { "1": 3, "2": 2, "3": 1 },
      isWinLossOnly: false,
      useRawScoreTiebreaker: false,
    }),
  },
  {
    name: "Spades",
    icon: "♠️",
    accentColor: "#2563eb",
    description: "Classic partnership trick-taking card game",
    scoringRule: JSON.stringify({
      pointsByPosition: { "1": 3, "2": 2, "3": 1 },
      isWinLossOnly: false,
      useRawScoreTiebreaker: false,
    }),
  },
];

export function AddSessionModal({
  isOpen,
  onClose,
  onSaveSession,
  players,
  gameTypes,
  seasons,
  onAddNewPlayerInline,
  onAddNewGameType,
  editingSession,
}: AddSessionModalProps) {
  const activeGames = gameTypes.filter((g) => !g.archived);
  const selectableGames = editingSession
    ? gameTypes.filter((g) => !g.archived || g.id === editingSession.gameTypeId)
    : activeGames;
  const activePlayers = players.filter((p) => p.active);

  const [selectedGameId, setSelectedGameId] = useState<string>("");
  const [selectedSeasonId, setSelectedSeasonId] = useState<string>("");
  const [sessionDate, setSessionDate] = useState<string>("");
  const [sessionTime, setSessionTime] = useState<string>("");
  const [notes, setNotes] = useState<string>("");

  // Participant selection & ranking
  const [selectedPlayerIds, setSelectedPlayerIds] = useState<string[]>([]);
  const [rankedPlayers, setRankedPlayers] = useState<
    { playerId: string; rawScore: string }[]
  >([]);

  // Search & Inline Player Creation
  const [searchQuery, setSearchQuery] = useState("");
  const [newPlayerName, setNewPlayerName] = useState("");
  const [newPlayerAvatar, setNewPlayerAvatar] = useState("♠️");
  const [isCreatingInline, setIsCreatingInline] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Inline Game Creator state
  const [showInlineGameCreator, setShowInlineGameCreator] = useState(false);
  const [inlineGameName, setInlineGameName] = useState("");
  const [inlineGameIcon, setInlineGameIcon] = useState("♠️");
  const [inlineGameColor, setInlineGameColor] = useState("#059669");
  const [isInlineWinLoss, setIsInlineWinLoss] = useState(false);
  const [isCreatingGame, setIsCreatingGame] = useState(false);

  // Auto-select first game when games become available
  useEffect(() => {
    if (!selectedGameId && activeGames.length > 0) {
      setSelectedGameId(activeGames[0].id);
    }
  }, [activeGames, selectedGameId]);

  // Auto-select active season when seasons become available
  useEffect(() => {
    if (!selectedSeasonId && !editingSession && seasons.length > 0) {
      const activeSeason = seasons.find((s) => s.isActive);
      if (activeSeason) {
        setSelectedSeasonId(activeSeason.id);
      }
    }
  }, [seasons, selectedSeasonId, editingSession]);

  // Initialize form state when opened or editing
  useEffect(() => {
    if (editingSession) {
      setSelectedGameId(editingSession.gameTypeId);
      setSelectedSeasonId(editingSession.seasonId || "");
      const d = new Date(editingSession.date);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      setSessionDate(`${year}-${month}-${day}`);
      const hours = String(d.getHours()).padStart(2, "0");
      const minutes = String(d.getMinutes()).padStart(2, "0");
      setSessionTime(`${hours}:${minutes}`);
      setNotes(editingSession.notes || "");
      const sortedResults = [...editingSession.results].sort(
        (a, b) => a.position - b.position
      );
      setSelectedPlayerIds(sortedResults.map((r) => r.playerId));
      setRankedPlayers(
        sortedResults.map((r) => ({
          playerId: r.playerId,
          rawScore: r.rawScore !== null && r.rawScore !== undefined ? String(r.rawScore) : "",
        }))
      );
    } else {
      if (activeGames.length > 0) {
        setSelectedGameId(activeGames[0].id);
      }
      const activeSeason = seasons.find((s) => s.isActive);
      if (activeSeason) {
        setSelectedSeasonId(activeSeason.id);
      }
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, "0");
      const day = String(now.getDate()).padStart(2, "0");
      setSessionDate(`${year}-${month}-${day}`);
      const hours = String(now.getHours()).padStart(2, "0");
      const minutes = String(now.getMinutes()).padStart(2, "0");
      setSessionTime(`${hours}:${minutes}`);
      setNotes("");
      setSelectedPlayerIds([]);
      setRankedPlayers([]);
      setShowInlineGameCreator(false);
    }
    setErrorMessage(null);
  }, [isOpen, editingSession]);

  if (!isOpen) return null;

  const currentGame = gameTypes.find((g) => g.id === selectedGameId);
  const scoringRule = parseScoringRule(currentGame?.scoringRule);

  // Quick preset game addition
  const handleAddPresetGame = async (preset: typeof PRESET_GAMES[0]) => {
    if (!onAddNewGameType) return;
    setIsCreatingGame(true);
    try {
      const created = await onAddNewGameType(preset);
      if (created && created.id) {
        setSelectedGameId(created.id);
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to create game");
    } finally {
      setIsCreatingGame(false);
    }
  };

  // Custom inline game creation
  const handleCreateCustomGame = async () => {
    if (!inlineGameName.trim() || !onAddNewGameType) return;
    setIsCreatingGame(true);
    try {
      const scoringRuleObj = {
        pointsByPosition: isInlineWinLoss
          ? { "1": 3 }
          : { "1": 3, "2": 2, "3": 1 },
        isWinLossOnly: isInlineWinLoss,
        useRawScoreTiebreaker: false,
      };

      const created = await onAddNewGameType({
        name: inlineGameName.trim(),
        icon: inlineGameIcon,
        accentColor: inlineGameColor,
        description: isInlineWinLoss ? "Win/Loss only match" : "Standard podium match",
        scoringRule: JSON.stringify(scoringRuleObj),
      });

      if (created && created.id) {
        setSelectedGameId(created.id);
        setShowInlineGameCreator(false);
        setInlineGameName("");
      } else {
        setErrorMessage("Could not create game (the name may already exist).");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to create game");
    } finally {
      setIsCreatingGame(false);
    }
  };

  // Toggle player selection
  const handleTogglePlayer = (playerId: string) => {
    if (selectedPlayerIds.includes(playerId)) {
      setSelectedPlayerIds(selectedPlayerIds.filter((id) => id !== playerId));
      setRankedPlayers(rankedPlayers.filter((rp) => rp.playerId !== playerId));
    } else {
      setSelectedPlayerIds([...selectedPlayerIds, playerId]);
      setRankedPlayers([...rankedPlayers, { playerId, rawScore: "" }]);
    }
  };

  // Move participant up/down in rank
  const handleMoveRank = (index: number, direction: "up" | "down") => {
    const newRanked = [...rankedPlayers];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newRanked.length) return;

    const temp = newRanked[index];
    newRanked[index] = newRanked[targetIndex];
    newRanked[targetIndex] = temp;
    setRankedPlayers(newRanked);
  };

  // Update raw score
  const handleRawScoreChange = (playerId: string, val: string) => {
    setRankedPlayers(
      rankedPlayers.map((rp) =>
        rp.playerId === playerId ? { ...rp, rawScore: val } : rp
      )
    );
  };

  // Inline player creation
  const handleCreatePlayer = async () => {
    if (!newPlayerName.trim()) return;
    setIsCreatingInline(true);
    try {
      const created = await onAddNewPlayerInline(
        newPlayerName.trim(),
        newPlayerAvatar
      );
      if (created) {
        setSelectedPlayerIds([...selectedPlayerIds, created.id]);
        setRankedPlayers([...rankedPlayers, { playerId: created.id, rawScore: "" }]);
        setNewPlayerName("");
      }
    } catch (e: any) {
      setErrorMessage(e.message || "Failed to create player");
    } finally {
      setIsCreatingInline(false);
    }
  };

  // Submit session
  const handleSubmit = async () => {
    if (!selectedGameId) {
      setErrorMessage("Please select or create a game type first.");
      return;
    }
    if (rankedPlayers.length < 2) {
      setErrorMessage("Please select at least 2 participants.");
      return;
    }

    setIsSaving(true);
    setErrorMessage(null);

    let finalDateTimeIso: string;
    if (sessionDate) {
      const timeStr = sessionTime || "12:00";
      const [h, m] = timeStr.split(":").map(Number);
      const [year, month, day] = sessionDate.split("-").map(Number);
      const d = new Date(year, month - 1, day, h || 0, m || 0, 0, 0);
      finalDateTimeIso = d.toISOString();
    } else {
      finalDateTimeIso = new Date().toISOString();
    }

    const payload = {
      id: editingSession?.id,
      gameTypeId: selectedGameId,
      seasonId: selectedSeasonId || null,
      date: finalDateTimeIso,
      notes: notes.trim() || null,
      results: rankedPlayers.map((rp, index) => ({
        playerId: rp.playerId,
        position: index + 1,
        rawScore: rp.rawScore !== "" ? Number(rp.rawScore) : null,
      })),
    };

    const success = await onSaveSession(payload);
    setIsSaving(false);

    if (success) {
      confetti({
        particleCount: 100,
        spread: 75,
        origin: { y: 0.65 },
        colors: ["#f59e0b", "#10b981", "#3b82f6", "#ec4899"],
      });
      onClose();
    } else {
      setErrorMessage("Failed to save session. Please try again.");
    }
  };

  const filteredAvailablePlayers = activePlayers.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-5 bg-slate-950/70 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden my-0 sm:my-auto max-h-[92dvh] sm:max-h-[90vh] flex flex-col text-slate-900 dark:text-white">
        {/* Mobile sheet drag indicator */}
        <div className="sm:hidden flex justify-center pt-2 pb-0.5 bg-slate-50 dark:bg-slate-950/80 shrink-0">
          <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>
        {/* Header */}
        <div className="px-4 py-3 sm:px-5 sm:py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/80 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-blue-600/15 text-blue-600 dark:text-blue-400 border border-blue-500/30 flex items-center justify-center shrink-0">
              <Trophy className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold font-display text-slate-900 dark:text-white">
                {editingSession ? "Edit Game Match" : "Record Match Result"}
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
                Log finishing positions and calculate league points
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-90 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-3.5 sm:p-5 space-y-5 overflow-y-auto flex-1 no-scrollbar">
          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs">
              {errorMessage}
            </div>
          )}

          {/* 1. Choose Game Type (With Preset Suggestions & Quick Creator) */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Dices className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>1. Select Game Type</span>
              </label>

              {onAddNewGameType && (
                <button
                  type="button"
                  onClick={() => setShowInlineGameCreator(!showInlineGameCreator)}
                  className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 flex items-center space-x-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{showInlineGameCreator ? "Close Form" : "+ New Game"}</span>
                </button>
              )}
            </div>

            {/* Inline Custom Game Creator Form */}
            {showInlineGameCreator && (
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 space-y-3">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase block">
                  Quick Create Custom Game
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <div className="sm:col-span-2">
                    <input
                      type="text"
                      placeholder="e.g. Spades, Hearts, Bridge"
                      value={inlineGameName}
                      onChange={(e) => setInlineGameName(e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <select
                      value={inlineGameIcon}
                      onChange={(e) => setInlineGameIcon(e.target.value)}
                      className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl px-2 py-2 text-slate-900 dark:text-white text-xs"
                    >
                      <option value="♠️">♠️ Spade</option>
                      <option value="♥️">♥️ Heart</option>
                      <option value="♦️">♦️ Diamond</option>
                      <option value="♣️">♣️ Club</option>
                      <option value="🃏">🃏 Joker</option>
                      <option value="👑">👑 Crown</option>
                      <option value="🎴">🎴 Cards</option>
                      <option value="🪙">🪙 Coin</option>
                      <option value="🎲">🎲 Dice</option>
                    </select>
                    <input
                      type="color"
                      value={inlineGameColor}
                      onChange={(e) => setInlineGameColor(e.target.value)}
                      className="w-8 h-8 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent cursor-pointer"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center space-x-1.5 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isInlineWinLoss}
                      onChange={(e) => setIsInlineWinLoss(e.target.checked)}
                      className="accent-blue-500"
                    />
                    <span className="text-slate-700 dark:text-slate-300">Win/Loss Only (Winner gets 3pts)</span>
                  </label>

                  <button
                    type="button"
                    onClick={handleCreateCustomGame}
                    disabled={isCreatingGame || !inlineGameName.trim()}
                    className="bg-blue-600 hover:bg-blue-500 text-white font-medium px-3.5 py-1.5 rounded-xl text-xs transition cursor-pointer"
                  >
                    {isCreatingGame ? "Saving..." : "Add & Select"}
                  </button>
                </div>
              </div>
            )}

            {/* When NO games exist: Show 1-Click Instant Presets */}
            {activeGames.length === 0 ? (
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 space-y-3">
                <span className="text-xs font-bold text-amber-800 dark:text-amber-300 block">
                  No card games in your league yet! Choose a preset to start instantly:
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {PRESET_GAMES.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => handleAddPresetGame(preset)}
                      disabled={isCreatingGame}
                      className="p-3 rounded-xl bg-white dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 hover:border-amber-400 hover:bg-amber-50/50 dark:hover:bg-slate-900 text-left transition cursor-pointer flex flex-col justify-between space-y-1.5"
                    >
                      <span className="text-2xl">{preset.icon}</span>
                      <div>
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block truncate">
                          {preset.name}
                        </span>
                        <span className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold block">
                          + 1-Click Setup
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              /* When games DO exist: Show Selectable Game Cards Grid */
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {selectableGames.map((game) => {
                  const isSelected = selectedGameId === game.id;
                  const rule = parseScoringRule(game.scoringRule);
                  const winPts = rule.pointsByPosition["1"] ?? 3;
                  const ordinal = (pos: string) =>
                    pos === "1" ? "1st" : pos === "2" ? "2nd" : pos === "3" ? "3rd" : `${pos}th`;
                  const sortedPositions = Object.entries(rule.pointsByPosition)
                    .sort((a, b) => Number(a[0]) - Number(b[0]))
                    .slice(0, 3);
                  const scoringSummary = rule.isWinLossOnly
                    ? `Win/Loss (${winPts}pt)`
                    : sortedPositions.length > 0
                    ? `${sortedPositions.map(([pos, pts]) => `${ordinal(pos)}: ${pts}`).join(", ")} pts`
                    : "1st: 3, 2nd: 2, 3rd: 1 pts";

                  return (
                    <button
                      key={game.id}
                      type="button"
                      onClick={() => setSelectedGameId(game.id)}
                      className={cn(
                        "p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between space-y-2",
                        isSelected
                          ? "bg-blue-50 dark:bg-slate-800/90 border-2 border-blue-600 dark:border-blue-500 ring-2 ring-blue-500/20 shadow-sm"
                          : "bg-slate-50 dark:bg-slate-950/70 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-900/60"
                      )}
                    >
                      <span className="text-2xl">{game.icon}</span>
                      <div>
                        <span className="text-xs font-bold font-display block text-slate-900 dark:text-slate-200 truncate">
                          {game.name}
                        </span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 block tabular-nums leading-snug">
                          {scoringSummary}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 2. Date, Time & Semester Selection - Mobile Optimized 2-column layout */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-400 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>Match Date</span>
              </label>
              <input
                type="date"
                value={sessionDate}
                onChange={(e) => setSessionDate(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-slate-200 text-sm rounded-xl px-2.5 sm:px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-400 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>Match Time</span>
              </label>
              <input
                type="time"
                value={sessionTime}
                onChange={(e) => setSessionTime(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-slate-200 text-sm rounded-xl px-2.5 sm:px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
              />
            </div>

            <div className="col-span-2 sm:col-span-1 space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-400">
                Semester
              </label>
              <select
                value={selectedSeasonId}
                onChange={(e) => setSelectedSeasonId(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-slate-200 text-sm rounded-xl px-2.5 sm:px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
              >
                <option value="">No Semester Attached</option>
                {seasons.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} {s.isActive ? " (Active)" : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 3. Participant Selection (Search + Multi-select + Creative Avatar Quick Add) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-400">
                2. Select Participants ({selectedPlayerIds.length} selected)
              </label>
              <span className="text-[11px] text-slate-500">Pick at least 2</span>
            </div>

            {/* Search filter */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 sm:top-2.5" />
              <input
                type="text"
                placeholder="Search players..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-slate-200 pl-9 pr-3 py-2 text-base sm:text-xs rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/40 placeholder:text-slate-400 dark:placeholder:text-slate-500"
              />
            </div>

            {/* Players Badges Grid */}
            <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto p-1">
              {filteredAvailablePlayers.map((player) => {
                const isSelected = selectedPlayerIds.includes(player.id);
                return (
                  <button
                    key={player.id}
                    type="button"
                    onClick={() => handleTogglePlayer(player.id)}
                    className={cn(
                      "flex items-center space-x-2 min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-medium transition cursor-pointer active:scale-95",
                      isSelected
                        ? "bg-blue-600 border-blue-600 text-white shadow-xs font-semibold"
                        : "bg-slate-100 dark:bg-slate-900/90 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700 hover:text-slate-900 dark:hover:text-white"
                    )}
                  >
                    <span>{player.avatar}</span>
                    <span>{player.name}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-white ml-1" />}
                  </button>
                );
              })}
            </div>

            {/* Inline Quick Add Player */}
            <div className="bg-slate-100 dark:bg-slate-900/80 p-1.5 sm:p-2 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-1.5 sm:gap-2">
              <input
                type="text"
                placeholder="Add new player..."
                value={newPlayerName}
                onChange={(e) => setNewPlayerName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleCreatePlayer()}
                className="flex-1 min-w-0 bg-transparent text-base sm:text-xs text-slate-900 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none px-2 py-1"
              />

              <AvatarPicker
                currentAvatar={newPlayerAvatar}
                onSelectAvatar={setNewPlayerAvatar}
                className="shrink-0"
              />

              <button
                type="button"
                onClick={handleCreatePlayer}
                disabled={isCreatingInline || !newPlayerName.trim()}
                className="shrink-0 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white text-xs px-2.5 sm:px-3.5 py-2 rounded-xl font-semibold flex items-center gap-1 transition cursor-pointer shadow-sm active:scale-95 whitespace-nowrap"
              >
                <UserPlus className="w-3.5 h-3.5 shrink-0" />
                <span>Add</span>
                <span className="hidden sm:inline">Player</span>
              </button>
            </div>
          </div>

          {/* 4. Finishing Position Re-ordering & Live Points Preview */}
          {rankedPlayers.length > 0 && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  3. Finishing Order & Points Preview
                </label>
                <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                  Use arrows to adjust ranks
                </span>
              </div>

              <div className="space-y-2">
                {rankedPlayers.map((rp, index) => {
                  const player = players.find((p) => p.id === rp.playerId);
                  if (!player) return null;

                  const pos = index + 1;
                  const pts = calculatePointsForPosition(
                    pos,
                    scoringRule,
                    rankedPlayers.length
                  );

                  return (
                    <div
                      key={rp.playerId}
                      className={cn(
                        "flex items-center justify-between gap-2 p-2.5 sm:p-3 rounded-xl border transition-all",
                        pos === 1 && "bg-blue-50/80 dark:bg-blue-950/20 border-blue-200 dark:border-blue-500/40 shadow-xs",
                        pos === 2 && "bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-800",
                        pos === 3 && "bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800",
                        pos > 3 && "bg-slate-50/60 dark:bg-slate-950/60 border-slate-200 dark:border-slate-900"
                      )}
                    >
                      {/* Position & Player Avatar */}
                      <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
                        <span
                          className={cn(
                            "w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold font-display shrink-0",
                            pos === 1 && "bg-blue-600 text-white",
                            pos === 2 && "bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200",
                            pos === 3 && "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300",
                            pos > 3 && "bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400"
                          )}
                        >
                          {pos}
                        </span>

                        <span className="text-lg sm:text-xl shrink-0">{player.avatar}</span>
                        <div className="min-w-0 flex-1">
                          <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 block truncate">
                            {player.name}
                          </span>
                          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold block truncate">
                            +{pts} pts {pos === 1 ? "🏆 Winner" : ""}
                          </span>
                        </div>
                      </div>

                      {/* Optional Raw Score (Chips) + Order Controls */}
                      <div className="flex items-center space-x-1.5 sm:space-x-2 shrink-0">
                        <div className="flex flex-col items-end">
                          <input
                            type="number"
                            inputMode="numeric"
                            placeholder="Chips"
                            value={rp.rawScore}
                            onChange={(e) =>
                              handleRawScoreChange(rp.playerId, e.target.value)
                            }
                            className="w-18 sm:w-24 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-base sm:text-xs text-slate-900 dark:text-slate-200 px-2 py-1 sm:py-1.5 rounded-lg text-right focus:outline-none focus:ring-1 focus:ring-blue-500"
                            title="Optional raw score / chips won"
                          />
                        </div>

                        {/* Up/Down buttons with larger touch targets */}
                        <div className="flex items-center space-x-1">
                          <button
                            type="button"
                            onClick={() => handleMoveRank(index, "up")}
                            disabled={index === 0}
                            className="w-9 h-9 sm:w-8 sm:h-8 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-20 text-slate-700 dark:text-slate-300 transition cursor-pointer flex items-center justify-center active:scale-90 min-w-[36px] min-h-[36px]"
                            title="Move up"
                          >
                            <ArrowUp className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveRank(index, "down")}
                            disabled={index === rankedPlayers.length - 1}
                            className="w-9 h-9 sm:w-8 sm:h-8 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-20 text-slate-700 dark:text-slate-300 transition cursor-pointer flex items-center justify-center active:scale-90 min-w-[36px] min-h-[36px]"
                            title="Move down"
                          >
                            <ArrowDown className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 5. Notes */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-400">
              Match Notes (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Crazy river bluff, full house over flush"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-slate-200 text-base sm:text-sm rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-4 py-3 sm:px-5 sm:py-4 pb-[calc(env(safe-area-inset-bottom,0px)+0.75rem)] sm:pb-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/90 flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 active:scale-95 transition cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            id="btn-confirm-record-match"
            onClick={handleSubmit}
            disabled={isSaving || rankedPlayers.length < 2 || !selectedGameId}
            className="min-h-[44px] bg-blue-600 hover:bg-blue-500 text-white font-semibold px-5 py-2.5 rounded-xl text-xs sm:text-sm flex items-center space-x-2 shadow-md shadow-blue-600/20 active:scale-95 transition-all disabled:opacity-40 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 stroke-[2.5]" />
            <span>{isSaving ? "Saving..." : editingSession ? "Update Match" : "Record Match"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
