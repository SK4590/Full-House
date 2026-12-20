"use client";

import React, { useState } from "react";
import {
  Settings,
  Shield,
  ShieldCheck,
  Download,
  Upload,
  RefreshCw,
  Trash2,
  Users,
  Dices,
  Calendar,
  Lock,
  Unlock,
  Check,
  X,
  Plus,
  Edit2,
  Archive,
  AlertTriangle,
  Sun,
  Moon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AvatarPicker } from "@/components/AvatarPicker";
import { PLAYER_COLORS } from "@/lib/constants";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  isAdminUnlocked: boolean;
  onUnlockAdmin: (pin: string) => Promise<{ success: boolean; error?: string }>;
  onLockAdmin: () => Promise<void> | void;
  onSetPin: (oldPin: string, newPin: string) => Promise<{ success: boolean; error?: string }>;
  hasAdminPin: boolean;
  players: any[];
  gameTypes: any[];
  seasons: any[];
  onLoadDemoData: () => Promise<void>;
  onClearAllData: () => Promise<void>;
  onSavePlayer: (playerData: any) => Promise<boolean>;
  onArchivePlayer: (playerId: string) => Promise<boolean>;
  onDeletePlayer?: (playerId: string) => Promise<{ success: boolean; error?: string }>;
  onSaveGameType: (gameData: any) => Promise<boolean>;
  onArchiveGameType: (gameId: string) => Promise<boolean>;
  onDeleteGameType?: (gameId: string) => Promise<{ success: boolean; error?: string }>;
  onCreateSeason: (name: string, makeActive: boolean) => Promise<boolean>;
  onSetActiveSeason: (seasonId: string) => Promise<boolean>;
  showRelegation?: boolean;
  relegationCount?: number;
  onUpdateRelegationConfig?: (show: boolean, count: number) => Promise<void>;
  theme?: "dark" | "light";
  onToggleTheme: () => void;
}

export function SettingsModal({
  isOpen,
  onClose,
  isAdminUnlocked,
  onUnlockAdmin,
  onLockAdmin,
  onSetPin,
  hasAdminPin,
  players,
  gameTypes,
  seasons,
  onLoadDemoData,
  onClearAllData,
  onSavePlayer,
  onArchivePlayer,
  onDeletePlayer,
  onSaveGameType,
  onArchiveGameType,
  onDeleteGameType,
  onCreateSeason,
  onSetActiveSeason,
  showRelegation,
  relegationCount,
  onUpdateRelegationConfig,
  theme = "dark",
  onToggleTheme,
}: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState<
    "general" | "players" | "games" | "seasons" | "security" | "backup"
  >("general");

  // Admin PIN Unlock State
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");
  const [isVerifyingPin, setIsVerifyingPin] = useState(false);

  // Set PIN state
  const [oldPinInput, setOldPinInput] = useState("");
  const [newPinInput, setNewPinInput] = useState("");
  const [pinSuccessMsg, setPinSuccessMsg] = useState("");

  // Player editing state
  const [editingPlayer, setEditingPlayer] = useState<any | null>(null);
  const [playerName, setPlayerName] = useState("");
  const [playerAvatar, setPlayerAvatar] = useState("🃏");
  const [playerColor, setPlayerColor] = useState(
    PLAYER_COLORS[players.length % PLAYER_COLORS.length] || "#3b82f6"
  );

  // Season creation state
  const [newSeasonName, setNewSeasonName] = useState("");
  const [isSeasonActive, setIsSeasonActive] = useState(true);

  // Loading indicator for bulk operations
  const [isBusy, setIsBusy] = useState(false);

  if (!isOpen) return null;

  const handleUnlock = async () => {
    setIsVerifyingPin(true);
    setPinError("");
    const result = await onUnlockAdmin(pinInput);
    setIsVerifyingPin(false);
    if (!result.success) {
      setPinError(result.error || "Incorrect PIN. Please try again.");
    } else {
      setPinInput("");
    }
  };

  const handleSavePin = async () => {
    setPinError("");
    setPinSuccessMsg("");
    const result = await onSetPin(oldPinInput, newPinInput);
    if (result.success) {
      setPinSuccessMsg(newPinInput.trim() ? "Admin PIN updated!" : "Admin PIN removed!");
      setOldPinInput("");
      setNewPinInput("");
      setTimeout(() => setPinSuccessMsg(""), 3000);
    } else {
      setPinError(result.error || "Failed to update PIN. Check your old PIN.");
    }
  };

  const handlePlayerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (hasAdminPin && !isAdminUnlocked) {
      setActiveTab("security");
      return;
    }
    if (!playerName.trim()) return;

    await onSavePlayer({
      id: editingPlayer?.id,
      name: playerName.trim(),
      avatar: playerAvatar,
      color: playerColor,
    });

    setEditingPlayer(null);
    setPlayerName("");
    setPlayerColor(PLAYER_COLORS[(players.length + 1) % PLAYER_COLORS.length] || "#3b82f6");
  };

  const handleSeasonSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (hasAdminPin && !isAdminUnlocked) {
      setActiveTab("security");
      return;
    }
    if (!newSeasonName.trim()) return;
    await onCreateSeason(newSeasonName.trim(), isSeasonActive);
    setNewSeasonName("");
  };

  const handleExportJSON = () => {
    window.location.href = "/api/export?format=json";
  };

  const handleExportCSV = () => {
    window.location.href = "/api/export?format=csv";
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (hasAdminPin && !isAdminUnlocked) {
      setActiveTab("security");
      return;
    }
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsBusy(true);
      const text = await file.text();
      const json = JSON.parse(text);

      const res = await fetch("/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(json),
      });

      if (res.ok) {
        alert("Backup restored successfully! The page will now reload.");
        window.location.reload();
      } else {
        alert("Failed to restore backup: Invalid file format.");
      }
    } catch (err) {
      alert("Error reading file: " + String(err));
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-5 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-700/80 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden my-0 sm:my-auto max-h-[92dvh] sm:max-h-[90vh] flex flex-col">
        {/* Mobile sheet drag indicator */}
        <div className="sm:hidden flex justify-center pt-2 pb-0.5 bg-slate-950/80 shrink-0">
          <div className="w-10 h-1 rounded-full bg-slate-700" />
        </div>
        {/* Header */}
        <div className="px-4 py-3 sm:px-5 sm:py-4 border-b border-slate-800 bg-slate-950/80 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-slate-800/80 text-slate-300 border border-slate-700/80 flex items-center justify-center shrink-0">
              <Settings className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold font-display text-white">
                League Settings & Admin
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-400">
                Manage players, games, semesters, backup & access controls
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-slate-800 active:scale-90 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switcher with smooth swipe on phone */}
        <div className="flex border-b border-slate-800/80 bg-slate-950/40 px-2 sm:px-3 overflow-x-auto no-scrollbar touch-scroll-x shrink-0 [mask-image:linear-gradient(to_right,black_92%,transparent)] sm:[mask-image:none] pr-6 sm:pr-3">
          {[
            { id: "general", label: "General & Demo", icon: RefreshCw },
            { id: "players", label: "Players", icon: Users },
            { id: "games", label: "Games", icon: Dices },
            { id: "seasons", label: "Semesters", icon: Calendar },
            { id: "security", label: "Admin PIN", icon: Shield },
            { id: "backup", label: "Export / Import", icon: Download },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "flex items-center space-x-1.5 px-3 py-2.5 text-xs font-semibold border-b-2 whitespace-nowrap transition cursor-pointer active:scale-95 shrink-0 min-h-[42px]",
                  isActive
                    ? "border-slate-300 text-white font-bold"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                )}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body content */}
        <div className="p-4 sm:p-5 pb-[calc(env(safe-area-inset-bottom,0px)+1.25rem)] sm:pb-5 overflow-y-auto flex-1 space-y-5 no-scrollbar">
          {hasAdminPin && !isAdminUnlocked && activeTab !== "security" && (
            <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-700/80 text-slate-300 text-xs flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                <span>
                  <strong className="text-slate-100">Admin Mode is Locked.</strong> Enter your Admin PIN to edit players, games, or reset data.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("security")}
                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs shrink-0 cursor-pointer active:scale-95 transition"
              >
                Enter PIN
              </button>
            </div>
          )}

          {/* GENERAL TAB */}
          {activeTab === "general" && (
            <div className="space-y-5">
              {/* Demo Data Management */}
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300 block">
                  Demo Data & Reset
                </span>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Start fresh or load a realistic sample league with 8 players, 4 game types (Texas Hold'em, Omaha, Bluff, Uno), and 40 chronological match sessions.
                </p>

                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={async () => {
                      if (hasAdminPin && !isAdminUnlocked) {
                        setActiveTab("security");
                        return;
                      }
                      if (confirm("Load realistic demo data? This will populate 8 players, 4 games, and 40 matches.")) {
                        setIsBusy(true);
                        await onLoadDemoData();
                        setIsBusy(false);
                      }
                    }}
                    disabled={isBusy}
                    className="w-full sm:w-auto min-h-[42px] sm:min-h-[40px] justify-center bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-semibold px-4 py-2 rounded-xl text-xs flex items-center space-x-1.5 transition disabled:opacity-50 cursor-pointer active:scale-95 shadow-2xs"
                  >
                    <RefreshCw className={cn("w-3.5 h-3.5 text-slate-400 shrink-0", isBusy && "animate-spin")} />
                    <span>Load Demo Data (8 Players, ~40 Matches)</span>
                  </button>

                  <button
                    type="button"
                    onClick={async () => {
                      if (hasAdminPin && !isAdminUnlocked) {
                        setActiveTab("security");
                        return;
                      }
                      if (confirm("Are you sure you want to clear ALL league data? This will reset the app to an empty state.")) {
                        setIsBusy(true);
                        await onClearAllData();
                        setIsBusy(false);
                      }
                    }}
                    disabled={isBusy}
                    className="w-full sm:w-auto min-h-[42px] sm:min-h-[40px] justify-center bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-rose-400 font-semibold px-3.5 py-2 rounded-xl text-xs flex items-center space-x-1.5 transition cursor-pointer active:scale-95"
                  >
                    <Trash2 className="w-3.5 h-3.5 shrink-0" />
                    <span>Clear All Data</span>
                  </button>
                </div>
              </div>


              {/* Appearance & Theme Mode */}
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
                <div className="flex items-start sm:items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                      {theme === "light" ? (
                        <Sun className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      ) : (
                        <Moon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      )}
                      <span>Appearance & Theme</span>
                    </span>
                    <span className="text-[11px] text-slate-400 block mt-0.5 leading-snug">
                      Switch between Dark mode and Warm Paper Light mode
                    </span>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border border-slate-700 bg-slate-900 text-slate-300 shrink-0">
                    {theme === "light" ? "Light" : "Dark"}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      if (theme !== "dark") onToggleTheme();
                    }}
                    className={cn(
                      "p-3 rounded-xl border flex items-center justify-between transition cursor-pointer text-left",
                      theme === "dark"
                        ? "bg-white dark:bg-slate-800/80 border-slate-400 dark:border-slate-500/80 text-white shadow-xs"
                        : "bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                    )}
                  >
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <div
                        className={cn(
                          "w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border",
                          theme === "dark"
                            ? "bg-slate-800 border-slate-600 text-slate-100"
                            : "bg-slate-800 border-slate-700 text-slate-400"
                        )}
                      >
                        <Moon className="w-3.5 h-3.5" />
                      </div>
                      <div className="truncate">
                        <span className="text-xs font-bold block truncate">Dark Mode</span>
                        <span className="text-[10px] text-slate-400 block truncate">Obsidian Night</span>
                      </div>
                    </div>
                    {theme === "dark" && (
                      <span className="w-2 h-2 rounded-full bg-slate-300 shrink-0" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (theme !== "light") onToggleTheme();
                    }}
                    className={cn(
                      "p-3 rounded-xl border flex items-center justify-between transition cursor-pointer text-left",
                      theme === "light"
                        ? "bg-white dark:bg-slate-800/80 border-slate-400 dark:border-slate-500/80 text-slate-100 font-bold shadow-xs"
                        : "bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                    )}
                  >
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <div
                        className={cn(
                          "w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border",
                          theme === "light"
                            ? "bg-slate-800 border-slate-600 text-slate-100"
                            : "bg-slate-800 border-slate-700 text-slate-400"
                        )}
                      >
                        <Sun className="w-3.5 h-3.5" />
                      </div>
                      <div className="truncate">
                        <span className="text-xs font-bold block truncate">Light Mode</span>
                        <span className="text-[10px] text-slate-400 block truncate">Warm Paper</span>
                      </div>
                    </div>
                    {theme === "light" && (
                      <span className="w-2 h-2 rounded-full bg-slate-500 shrink-0" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* PLAYERS TAB */}
          {activeTab === "players" && (
            <div className="space-y-4">
              {/* Add / Edit Form */}
              <form
                onSubmit={handlePlayerSubmit}
                className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    {editingPlayer ? `Edit Player: ${editingPlayer.name}` : "Add New Player"}
                  </span>
                  {editingPlayer && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPlayer(null);
                        setPlayerName("");
                      }}
                      className="text-[10px] text-slate-400 hover:text-white"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <div className="sm:col-span-2">
                    <label className="text-[10px] text-slate-400 uppercase block mb-1">
                      Player Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Maya Chen"
                      value={playerName}
                      onChange={(e) => setPlayerName(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 text-base sm:text-xs"
                    />
                  </div>

                  <div className="flex flex-col justify-end">
                    <label className="text-[10px] text-slate-400 uppercase block mb-1">
                      Player Avatar
                    </label>
                    <AvatarPicker
                      currentAvatar={playerAvatar}
                      onSelectAvatar={setPlayerAvatar}
                      playerColor={playerColor}
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  <div className="flex items-center space-x-2 text-xs flex-wrap">
                    <span className="text-slate-400">Color:</span>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {PLAYER_COLORS.slice(0, 8).map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setPlayerColor(c)}
                          className={cn(
                            "w-5 h-5 rounded-full transition-transform cursor-pointer border",
                            playerColor.toLowerCase() === c.toLowerCase()
                              ? "scale-125 border-white ring-2 ring-white/20"
                              : "border-transparent hover:scale-110 opacity-70 hover:opacity-100"
                          )}
                          style={{ backgroundColor: c }}
                          title={c}
                        />
                      ))}
                      <input
                        type="color"
                        value={playerColor}
                        onChange={(e) => setPlayerColor(e.target.value)}
                        className="w-6 h-6 rounded-md border border-slate-700 bg-transparent cursor-pointer p-0"
                        title="Custom Color"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col-reverse sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
                    {editingPlayer && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPlayer(null);
                          setPlayerName("");
                          setPlayerColor(PLAYER_COLORS[players.length % PLAYER_COLORS.length] || "#3b82f6");
                        }}
                        className="w-full sm:w-auto min-h-[42px] sm:min-h-[38px] bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium px-3 py-1.5 rounded-xl text-xs transition cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                    <button
                      type="submit"
                      className="w-full sm:w-auto min-h-[42px] sm:min-h-[38px] bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-semibold px-4 py-1.5 rounded-xl text-xs transition cursor-pointer active:scale-95 shadow-2xs"
                    >
                      {editingPlayer ? "Save Changes" : "+ Add Player"}
                    </button>
                  </div>
                </div>
              </form>

              {/* Players List */}
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                  All League Players ({players.length})
                </span>
                <div className="space-y-1.5">
                  {players.map((p) => (
                    <div
                      key={p.id}
                      className={cn(
                        "flex items-center justify-between gap-2 p-2.5 rounded-xl border text-xs",
                        p.active
                          ? "bg-slate-950/60 border-slate-800"
                          : "bg-slate-950/30 border-slate-800/40 opacity-60"
                      )}
                    >
                      <div className="flex items-center space-x-2.5 min-w-0 flex-1">
                        <span className="text-base shrink-0">{p.avatar}</span>
                        <div className="min-w-0 flex-1">
                          <span className="font-bold text-slate-200 block truncate">
                            {p.name}
                          </span>
                          {!p.active && (
                            <span className="text-[10px] text-slate-500 uppercase font-semibold block truncate">
                              Archived (Past History Preserved)
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center space-x-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            if (hasAdminPin && !isAdminUnlocked) {
                              setActiveTab("security");
                              return;
                            }
                            setEditingPlayer(p);
                            setPlayerName(p.name);
                            setPlayerAvatar(p.avatar);
                            setPlayerColor(p.color);
                          }}
                          className="min-w-[36px] min-h-[36px] p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center cursor-pointer active:scale-95 transition"
                          title="Edit player"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            if (hasAdminPin && !isAdminUnlocked) {
                              setActiveTab("security");
                              return;
                            }
                            onArchivePlayer(p.id);
                          }}
                          className="min-w-[36px] min-h-[36px] p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center cursor-pointer active:scale-95 transition"
                          title={p.active ? "Archive player" : "Reactivate player"}
                        >
                          <Archive className="w-3.5 h-3.5" />
                        </button>

                        {onDeletePlayer && (
                          <button
                            type="button"
                            onClick={async () => {
                              if (hasAdminPin && !isAdminUnlocked) {
                                setActiveTab("security");
                                return;
                              }
                              if (confirm(`Permanently remove "${p.name}"? This cannot be undone.`)) {
                                const res = await onDeletePlayer(p.id);
                                if (!res.success && res.error) {
                                  alert(res.error);
                                }
                              }
                            }}
                            className="min-w-[36px] min-h-[36px] p-2 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-slate-400 hover:text-rose-400 border border-slate-700/80 flex items-center justify-center cursor-pointer active:scale-95 transition"
                            title="Permanently delete player"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* GAMES TAB */}
          {activeTab === "games" && (
            <div className="space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                Manage Card Games ({gameTypes.length})
              </span>
              <div className="space-y-2">
                {gameTypes.map((game) => (
                  <div
                    key={game.id}
                    className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center space-x-3 min-w-0 flex-1">
                      <span className="text-2xl shrink-0">{game.icon}</span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-slate-200 truncate">{game.name}</span>
                          {game.archived && (
                            <span className="text-[9px] bg-slate-800 text-slate-400 px-1.5 rounded shrink-0">
                              Archived
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-400 block truncate">
                          {game.description || "Competitive card game"}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          if (hasAdminPin && !isAdminUnlocked) {
                            setActiveTab("security");
                            return;
                          }
                          onArchiveGameType(game.id);
                        }}
                        className="min-h-[36px] px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs cursor-pointer active:scale-95 transition"
                      >
                        {game.archived ? "Restore" : "Archive"}
                      </button>

                      {onDeleteGameType && (
                        <button
                          type="button"
                          onClick={async () => {
                            if (hasAdminPin && !isAdminUnlocked) {
                              setActiveTab("security");
                              return;
                            }
                            if (confirm(`Permanently remove "${game.name}" from the database? This cannot be undone.`)) {
                              const res = await onDeleteGameType(game.id);
                              if (!res.success && res.error) {
                                alert(res.error);
                              }
                            }
                          }}
                          className="min-w-[36px] min-h-[36px] p-2 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-slate-400 hover:text-rose-400 border border-slate-700/80 cursor-pointer active:scale-95 transition flex items-center justify-center"
                          title={`Permanently delete ${game.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SEMESTERS TAB */}
          {activeTab === "seasons" && (
            <div className="space-y-4">
              <form
                onSubmit={handleSeasonSubmit}
                className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3 text-xs"
              >
                <span className="font-bold uppercase tracking-wider text-slate-300 block">
                  Create New Semester
                </span>
                <div>
                  <label className="text-[10px] text-slate-400 uppercase block mb-1">
                    Semester Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Semester 5, Fall 2026"
                    value={newSeasonName}
                    onChange={(e) => setNewSeasonName(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 text-base sm:text-xs"
                  />
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <label className="flex items-center space-x-2 cursor-pointer min-h-[36px]">
                    <input
                      type="checkbox"
                      checked={isSeasonActive}
                      onChange={(e) => setIsSeasonActive(e.target.checked)}
                      className="accent-slate-400"
                    />
                    <span className="text-slate-300">Make this the active semester</span>
                  </label>
                  <button
                    type="submit"
                    className="w-full sm:w-auto min-h-[42px] sm:min-h-[38px] bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-semibold px-3.5 py-1.5 rounded-xl text-xs transition cursor-pointer active:scale-95 shadow-2xs"
                  >
                    + Create Semester
                  </button>
                </div>
              </form>

              {/* Semesters list */}
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                  All Semesters
                </span>
                <div className="space-y-1.5">
                  {seasons.map((s) => (
                    <div
                      key={s.id}
                      className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-200">{s.name}</span>
                          {s.isActive && (
                            <span className="text-[10px] bg-slate-800 text-slate-300 border border-slate-700 px-2 rounded-full font-bold">
                              ACTIVE
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-500">
                          Started {new Date(s.startDate).toLocaleDateString()}
                        </span>
                      </div>

                      {!s.isActive && (
                        <button
                          type="button"
                          onClick={() => {
                            if (hasAdminPin && !isAdminUnlocked) {
                              setActiveTab("security");
                              return;
                            }
                            onSetActiveSeason(s.id);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs cursor-pointer"
                        >
                          Set Active
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SECURITY & ADMIN PIN TAB */}
          {activeTab === "security" && (
            <div className="space-y-5 text-xs">
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Shield className="w-4 h-4 text-slate-400" />
                    <span className="font-bold uppercase tracking-wider text-slate-200">
                      Admin Protection Status
                    </span>
                  </div>
                  <span
                    className={cn(
                      "px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase border",
                      isAdminUnlocked
                        ? "bg-slate-800 text-emerald-400/90 border-slate-700"
                        : "bg-slate-800 text-slate-400 border-slate-700"
                    )}
                  >
                    {isAdminUnlocked ? "Unlocked (Editing Enabled)" : "Locked (View Only)"}
                  </span>
                </div>
                <p className="text-slate-400 leading-relaxed">
                  Anyone can view standings and player analytics. Setting a commissioner PIN (4–16 characters) ensures only league admins can record matches, edit games, or delete history.
                </p>

                {isAdminUnlocked ? (
                  <button
                    type="button"
                    onClick={onLockAdmin}
                    className="min-h-[38px] bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold px-3 py-1.5 rounded-xl flex items-center space-x-1.5 cursor-pointer active:scale-95 transition border border-slate-700"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Lock Admin Mode Now</span>
                  </button>
                ) : (
                  <div className="flex items-center space-x-2 pt-1">
                    <input
                      type="password"
                      placeholder="Enter PIN"
                      maxLength={16}
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value)}
                      className="flex-1 min-w-0 sm:flex-none bg-slate-900 border border-slate-800 text-slate-200 px-3 py-2 rounded-xl text-center font-mono tracking-widest text-base sm:text-sm sm:w-40"
                    />
                    <button
                      type="button"
                      onClick={handleUnlock}
                      disabled={isVerifyingPin || !pinInput}
                      className="min-h-[42px] sm:min-h-[38px] shrink-0 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-semibold px-4 py-1.5 rounded-xl text-xs transition cursor-pointer active:scale-95 shadow-2xs disabled:opacity-40"
                    >
                      Unlock
                    </button>
                  </div>
                )}
                {pinError && <p className="text-rose-400 text-[11px]">{pinError}</p>}
              </div>

              {/* Set or Change PIN */}
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
                <span className="font-bold uppercase tracking-wider text-slate-300 block">
                  {hasAdminPin ? "Change or Remove Admin PIN" : "Setup Admin PIN"}
                </span>

                <div className="space-y-2">
                  {hasAdminPin && (
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-0.5">
                        Current PIN
                      </label>
                      <input
                        type="password"
                        maxLength={16}
                        placeholder="Current PIN"
                        value={oldPinInput}
                        onChange={(e) => setOldPinInput(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-slate-200 font-mono"
                      />
                    </div>
                  )}

                  <div>
                    <label className="text-[10px] text-slate-400 block mb-0.5">
                      New PIN (4-16 chars; leave blank to remove PIN protection)
                    </label>
                    <input
                      type="password"
                      maxLength={16}
                      placeholder="New PIN (e.g. 1234)"
                      value={newPinInput}
                      onChange={(e) => setNewPinInput(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-slate-200 font-mono"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleSavePin}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-4 py-2 rounded-xl text-xs border border-slate-700 mt-1 cursor-pointer active:scale-95 transition"
                  >
                    Save PIN Settings
                  </button>
                  {pinSuccessMsg && (
                    <p className="text-emerald-400 text-[11px]">{pinSuccessMsg}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* BACKUP & EXPORT TAB */}
          {activeTab === "backup" && (
            <div className="space-y-5 text-xs">
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
                <span className="font-bold uppercase tracking-wider text-slate-300 block">
                  Download Backups
                </span>
                <p className="text-slate-400">
                  Export all players, games, match history, and results for safekeeping or spreadsheet analysis.
                </p>

                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleExportJSON}
                    className="w-full sm:w-auto min-h-[42px] sm:min-h-[38px] justify-center bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-4 py-2 rounded-xl flex items-center space-x-1.5 border border-slate-700 cursor-pointer active:scale-95 transition"
                  >
                    <Download className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>Download JSON Backup</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExportCSV}
                    className="w-full sm:w-auto min-h-[42px] sm:min-h-[38px] justify-center bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-4 py-2 rounded-xl flex items-center space-x-1.5 border border-slate-700 cursor-pointer active:scale-95 transition"
                  >
                    <Download className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>Download CSV Spreadsheet</span>
                  </button>
                </div>
              </div>

              {/* Import JSON */}
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
                <span className="font-bold uppercase tracking-wider text-slate-300 block">
                  Restore from JSON Backup
                </span>
                <p className="text-slate-400">
                  Upload a previously saved `.json` backup file to restore complete league history.
                </p>

                {hasAdminPin && !isAdminUnlocked ? (
                  <button
                    type="button"
                    onClick={() => setActiveTab("security")}
                    className="w-full sm:w-auto min-h-[42px] sm:min-h-[38px] justify-center inline-flex items-center space-x-2 bg-slate-800/80 hover:bg-slate-800 text-slate-200 font-semibold px-4 py-2 rounded-xl border border-slate-700 cursor-pointer active:scale-95 transition"
                  >
                    <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>Unlock PIN to Restore Backup</span>
                  </button>
                ) : (
                  <label className="w-full sm:w-auto min-h-[42px] sm:min-h-[38px] justify-center inline-flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-4 py-2 rounded-xl border border-slate-700 cursor-pointer active:scale-95 transition">
                    <Upload className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>Choose Backup File (.json)</span>
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleImportFile}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
