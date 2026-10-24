"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Trophy,
  Plus,
  RefreshCw,
  Sparkles,
  Flame,
  Dices,
  History,
  Award,
  Settings,
  Users,
} from "lucide-react";
import { Navigation, NavTab } from "@/components/Navigation";
import { Podium } from "@/components/Podium";
import { LeagueTable } from "@/components/LeagueTable";
import { AddSessionModal, EditableSession } from "@/components/AddSessionModal";
import { GameStandings } from "@/components/GameStandings";
import { PlayerProfileModal } from "@/components/PlayerProfileModal";
import { MatchHistoryFeed } from "@/components/MatchHistoryFeed";
import { StatsAwards } from "@/components/StatsAwards";
import { SettingsModal } from "@/components/SettingsModal";
import { PlayerStanding, LeagueBadge } from "@/lib/standings";
import { cn } from "@/lib/utils";

export default function HomePage() {
  const [currentTab, setCurrentTab] = useState<NavTab>("league");
  const [isLoading, setIsLoading] = useState(true);

  // League Data State
  const [players, setPlayers] = useState<any[]>([]);
  const [gameTypes, setGameTypes] = useState<any[]>([]);
  const [seasons, setSeasons] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [standings, setStandings] = useState<PlayerStanding[]>([]);
  const [badges, setBadges] = useState<LeagueBadge[]>([]);
  const [config, setConfig] = useState<any>({
    adminPin: null,
    showRelegation: true,
    relegationCount: 2,
    activeSeasonId: null,
  });

  // Filters
  const [selectedSeasonId, setSelectedSeasonId] = useState<string | null>(null);
  const [dateFilter, setDateFilter] = useState<"all" | "month" | "season">("all");

  // Modals
  const [isAddSessionOpen, setIsAddSessionOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<EditableSession | null>(null);
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Admin & Theme State
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [isFeltTheme, setIsFeltTheme] = useState(false);

  useEffect(() => {
    // Purge any stale light-theme class from document
    if (typeof document !== "undefined") {
      document.documentElement.classList.remove("light-theme");
      document.documentElement.classList.add("dark");
    }
  }, []);

  // Fetch League Data
  const fetchLeagueData = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      if (selectedSeasonId) params.append("seasonId", selectedSeasonId);

      if (dateFilter === "month") {
        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        params.append("startDate", thirtyDaysAgo.toISOString());
      }

      const res = await fetch(`/api/league?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to load league data");
      const data = await res.json();

      setPlayers(data.players || []);
      setGameTypes(data.gameTypes || []);
      setSeasons(data.seasons || []);
      setSessions(data.sessions || []);
      setStandings(data.standings || []);
      setBadges(data.badges || []);
      if (data.config) setConfig(data.config);

      // If no admin PIN set, automatically unlock admin
      if (!data.config?.adminPin) {
        setIsAdminUnlocked(true);
      }
    } catch (err) {
      console.error("Error fetching league data:", err);
    } finally {
      setIsLoading(false);
    }
  }, [selectedSeasonId, dateFilter]);

  useEffect(() => {
    fetchLeagueData();
  }, [fetchLeagueData]);

  // Theme toggle (Obsidian Black Lounge vs Monte Carlo Casino Felt)
  const handleToggleTheme = () => {
    setIsFeltTheme((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.classList.add("theme-felt");
        document.documentElement.classList.remove("light-theme");
      } else {
        document.documentElement.classList.remove("theme-felt");
        document.documentElement.classList.remove("light-theme");
      }
      return next;
    });
  };

  // Admin PIN verification
  const handleUnlockAdmin = async (pin: string): Promise<boolean> => {
    try {
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify-pin", pin }),
      });
      const data = await res.json();
      if (data.valid) {
        setIsAdminUnlocked(true);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const handleSetPin = async (oldPin: string, newPin: string): Promise<boolean> => {
    try {
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "set-pin", pin: oldPin, newPin }),
      });
      const data = await res.json();
      if (data.success) {
        setConfig((prev: any) => ({ ...prev, adminPin: newPin || null }));
        setIsAdminUnlocked(true);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  // Session save (create or update)
  const handleSaveSession = async (payload: any): Promise<boolean> => {
    try {
      const method = payload.id ? "PUT" : "POST";
      const res = await fetch("/api/sessions", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) return false;
      await fetchLeagueData();
      return true;
    } catch (e) {
      console.error("Failed to save session:", e);
      return false;
    }
  };

  // Delete session
  const handleDeleteSession = async (sessionId: string) => {
    if (!confirm("Are you sure you want to delete this match? Standings will recalculate.")) return;
    try {
      const res = await fetch(`/api/sessions?id=${sessionId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        await fetchLeagueData();
      }
    } catch (e) {
      console.error("Failed to delete session:", e);
    }
  };

  // Inline player add
  const handleAddNewPlayerInline = async (name: string, avatar?: string) => {
    try {
      const res = await fetch("/api/players", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, avatar, color: "#10b981" }),
      });
      if (!res.ok) return null;
      const created = await res.json();
      setPlayers((prev) => [...prev, created]);
      return created;
    } catch {
      return null;
    }
  };

  // Add / Edit Player
  const handleSavePlayer = async (playerData: any): Promise<boolean> => {
    try {
      const method = playerData.id ? "PUT" : "POST";
      const res = await fetch("/api/players", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(playerData),
      });
      if (!res.ok) return false;
      await fetchLeagueData();
      return true;
    } catch {
      return false;
    }
  };

  const handleArchivePlayer = async (playerId: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/players?id=${playerId}`, { method: "DELETE" });
      if (!res.ok) return false;
      await fetchLeagueData();
      return true;
    } catch {
      return false;
    }
  };

  // Add Game Type
  const handleAddNewGameType = async (gameData: any): Promise<any> => {
    try {
      const res = await fetch("/api/games", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(gameData),
      });
      if (!res.ok) return null;
      const created = await res.json();
      await fetchLeagueData();
      return created;
    } catch {
      return null;
    }
  };

  const handleArchiveGameType = async (gameId: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/games?id=${gameId}`, { method: "DELETE" });
      if (!res.ok) return false;
      await fetchLeagueData();
      return true;
    } catch {
      return false;
    }
  };

  // Seasons
  const handleCreateSeason = async (name: string, makeActive: boolean): Promise<boolean> => {
    try {
      const res = await fetch("/api/seasons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, makeActive }),
      });
      if (!res.ok) return false;
      await fetchLeagueData();
      return true;
    } catch {
      return false;
    }
  };

  const handleSetActiveSeason = async (seasonId: string): Promise<boolean> => {
    try {
      const res = await fetch("/api/seasons", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: seasonId, isActive: true }),
      });
      if (!res.ok) return false;
      await fetchLeagueData();
      return true;
    } catch {
      return false;
    }
  };

  // Relegation config
  const handleUpdateRelegation = async (show: boolean, count: number) => {
    try {
      await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ showRelegation: show, relegationCount: count }),
      });
      setConfig((prev: any) => ({ ...prev, showRelegation: show, relegationCount: count }));
    } catch (e) {
      console.error(e);
    }
  };

  // Demo seed & clear
  const handleLoadDemoData = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/seed", { method: "POST" });
      if (res.ok) {
        await fetchLeagueData();
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearAllData = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/seed", { method: "DELETE" });
      if (res.ok) {
        await fetchLeagueData();
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Active season name
  const activeSeason = seasons.find((s) => s.isActive);
  const selectedPlayer = players.find((p) => p.id === selectedPlayerId) || null;
  const selectedPlayerStanding = standings.find((s) => s.player.id === selectedPlayerId) || null;

  return (
    <div className={cn("flex min-h-screen bg-[#070a13] text-slate-100 suit-pattern", isFeltTheme && "theme-felt")}>
      {/* Navigation (Sidebar on desktop, bottom bar on mobile) */}
      <Navigation
        currentTab={currentTab}
        onSelectTab={(tab) => {
          if (tab === "settings") {
            setIsSettingsOpen(true);
          } else {
            setCurrentTab(tab);
          }
        }}
        onOpenAddSession={() => {
          setEditingSession(null);
          setIsAddSessionOpen(true);
        }}
        isAdminUnlocked={isAdminUnlocked}
        onToggleAdminModal={() => setIsSettingsOpen(true)}
        isFeltTheme={isFeltTheme}
        onToggleTheme={handleToggleTheme}
        activeSeasonName={activeSeason?.name}
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3.5 sm:py-6 pb-28 lg:pb-12 space-y-4 sm:space-y-6 text-slate-100">
        {/* Top Header Row on Desktop */}
        <div className="hidden lg:flex items-center justify-between border-b border-slate-800/80 pb-4">
          <div>
            <h2 className="text-2xl font-black font-display tracking-tight text-white flex items-center gap-2">
              <span>Card Game League Standings</span>
              <span className="text-sm font-semibold text-amber-400 bg-amber-950/80 border border-amber-500/30 px-2.5 py-0.5 rounded-full">
                ♠️ ♥️ ♦️ ♣️
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Premier League standings, match histories, and player analytics for friends
            </p>
          </div>

          {/* Quick Metrics Header Ticker */}
          <div className="flex items-center space-x-3 text-xs">
            <div className="bg-slate-900/80 px-3.5 py-2 rounded-xl border border-slate-800 flex items-center space-x-2">
              <Users className="w-4 h-4 text-emerald-400" />
              <span className="text-slate-400 font-medium">Players:</span>
              <span className="font-bold text-white tabular-nums">{players.filter((p) => p.active).length}</span>
            </div>

            <div className="bg-slate-900/80 px-3.5 py-2 rounded-xl border border-slate-800 flex items-center space-x-2">
              <Dices className="w-4 h-4 text-indigo-400" />
              <span className="text-slate-400 font-medium">Games:</span>
              <span className="font-bold text-white tabular-nums">{gameTypes.filter((g) => !g.archived).length}</span>
            </div>

            <div className="bg-slate-900/80 px-3.5 py-2 rounded-xl border border-slate-800 flex items-center space-x-2">
              <History className="w-4 h-4 text-amber-400" />
              <span className="text-slate-400 font-medium">Total Matches:</span>
              <span className="font-bold text-amber-400 tabular-nums">{sessions.length}</span>
            </div>
          </div>
        </div>

        {/* Mobile Quick Metrics Ticker */}
        <div className="lg:hidden flex items-center justify-between bg-slate-900/80 border border-slate-800/90 rounded-2xl p-2.5 px-3.5 text-xs backdrop-blur-md shadow-md">
          <div className="flex items-center space-x-1.5">
            <Users className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-slate-400">Players:</span>
            <span className="font-bold text-white tabular-nums">{players.filter((p) => p.active).length}</span>
          </div>
          <div className="h-3 w-px bg-slate-800" />
          <div className="flex items-center space-x-1.5">
            <Dices className="w-3.5 h-3.5 text-indigo-400" />
            <span className="text-slate-400">Games:</span>
            <span className="font-bold text-white tabular-nums">{gameTypes.filter((g) => !g.archived).length}</span>
          </div>
          <div className="h-3 w-px bg-slate-800" />
          <div className="flex items-center space-x-1.5">
            <History className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-slate-400">Matches:</span>
            <span className="font-bold text-amber-400 tabular-nums">{sessions.length}</span>
          </div>
        </div>

        {/* Welcome / Quick-Start Banner if 0 matches */}
        {sessions.length === 0 && (
          <div className="p-3.5 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-500/15 via-slate-900/90 to-emerald-500/15 border border-amber-500/35 backdrop-blur-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
            <div className="flex items-center space-x-3.5">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center text-xl sm:text-2xl shadow-lg shadow-amber-500/30 text-slate-950 shrink-0">
                🏆
              </div>
              <div>
                <h3 className="font-display font-black text-sm sm:text-base text-white flex items-center gap-2">
                  <span>Welcome to Full House League</span>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 px-2 py-0.5 rounded-full font-bold">
                    Ready
                  </span>
                </h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  Your league has {players.length} players and {gameTypes.length} card games ready. Record your first match or load 40 demo matches to experience full standings!
                </p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0 w-full sm:w-auto">
              <button
                onClick={handleLoadDemoData}
                className="min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 active:scale-95 text-slate-950 shadow-md shadow-amber-500/20 transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>🎲 Load 40 Demo Matches</span>
              </button>
              <button
                onClick={() => {
                  setEditingSession(null);
                  setIsAddSessionOpen(true);
                }}
                className="min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 border border-slate-700 transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5 text-amber-400" />
                <span>+ Record Match</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 1: OVERALL LEAGUE HERO VIEW */}
        {currentTab === "league" && (
          <div className="space-y-6">
            {/* Top 3 Podium Component */}
            {standings.length >= 3 && (
              <Podium
                topThree={standings.slice(0, 3)}
                onSelectPlayer={(pId) => setSelectedPlayerId(pId)}
              />
            )}

            {/* Overall Standings Table */}
            <LeagueTable
              standings={standings}
              onSelectPlayer={(pId) => setSelectedPlayerId(pId)}
              showRelegation={config.showRelegation}
              relegationCount={config.relegationCount}
              onToggleRelegation={() =>
                handleUpdateRelegation(!config.showRelegation, config.relegationCount)
              }
              seasons={seasons}
              selectedSeasonId={selectedSeasonId}
              onSelectSeason={(sId) => setSelectedSeasonId(sId)}
              dateFilter={dateFilter}
              onChangeDateFilter={(df) => setDateFilter(df)}
              onOpenAddSession={() => {
                setEditingSession(null);
                setIsAddSessionOpen(true);
              }}
              onLoadDemoData={handleLoadDemoData}
              isLoading={isLoading}
            />
          </div>
        )}

        {/* TAB 2: PER-GAME STANDINGS VIEW */}
        {currentTab === "games" && (
          <GameStandings
            players={players}
            gameTypes={gameTypes}
            sessions={sessions}
            onSelectPlayer={(pId) => setSelectedPlayerId(pId)}
            onOpenAddSessionForGame={(gameTypeId) => {
              setEditingSession(null);
              setIsAddSessionOpen(true);
            }}
            onAddNewGameType={handleAddNewGameType}
          />
        )}

        {/* TAB 3: MATCH HISTORY FEED VIEW */}
        {currentTab === "feed" && (
          <MatchHistoryFeed
            sessions={sessions}
            gameTypes={gameTypes}
            players={players}
            onSelectPlayer={(pId) => setSelectedPlayerId(pId)}
            onEditSession={(session) => {
              setEditingSession({
                id: session.id,
                gameTypeId: session.gameTypeId,
                seasonId: session.seasonId,
                date: session.date,
                notes: session.notes,
                results: session.results.map((r) => ({
                  playerId: r.playerId,
                  position: r.position,
                  rawScore: r.rawScore,
                })),
              });
              setIsAddSessionOpen(true);
            }}
            onDeleteSession={handleDeleteSession}
            onOpenAddSession={() => {
              setEditingSession(null);
              setIsAddSessionOpen(true);
            }}
            isAdminUnlocked={isAdminUnlocked}
          />
        )}

        {/* TAB 4: STATS & AWARDS VIEW */}
        {currentTab === "stats" && (
          <StatsAwards
            badges={badges}
            standings={standings}
            gameTypes={gameTypes}
            sessions={sessions}
            onSelectPlayer={(pId) => setSelectedPlayerId(pId)}
            onLoadDemoData={handleLoadDemoData}
            onOpenAddSession={() => {
              setEditingSession(null);
              setIsAddSessionOpen(true);
            }}
          />
        )}
      </main>

      {/* MODAL 1: ADD / RECORD SESSION MODAL */}
      <AddSessionModal
        isOpen={isAddSessionOpen}
        onClose={() => {
          setIsAddSessionOpen(false);
          setEditingSession(null);
        }}
        onSaveSession={handleSaveSession}
        players={players}
        gameTypes={gameTypes}
        seasons={seasons}
        onAddNewPlayerInline={handleAddNewPlayerInline}
        onAddNewGameType={handleAddNewGameType}
        editingSession={editingSession}
      />

      {/* MODAL 2: PLAYER PROFILE MODAL */}
      <PlayerProfileModal
        isOpen={Boolean(selectedPlayerId)}
        onClose={() => setSelectedPlayerId(null)}
        player={selectedPlayer}
        standing={selectedPlayerStanding}
        allPlayers={players}
        gameTypes={gameTypes}
        sessions={sessions}
      />

      {/* MODAL 3: SETTINGS & ADMIN MODAL */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        isAdminUnlocked={isAdminUnlocked}
        onUnlockAdmin={handleUnlockAdmin}
        onLockAdmin={() => setIsAdminUnlocked(false)}
        onSetPin={handleSetPin}
        hasAdminPin={Boolean(config.adminPin)}
        players={players}
        gameTypes={gameTypes}
        seasons={seasons}
        onLoadDemoData={handleLoadDemoData}
        onClearAllData={handleClearAllData}
        onSavePlayer={handleSavePlayer}
        onArchivePlayer={handleArchivePlayer}
        onSaveGameType={handleAddNewGameType}
        onArchiveGameType={handleArchiveGameType}
        onCreateSeason={handleCreateSeason}
        onSetActiveSeason={handleSetActiveSeason}
        showRelegation={config.showRelegation}
        relegationCount={config.relegationCount}
        onUpdateRelegationConfig={handleUpdateRelegation}
        isFeltTheme={isFeltTheme}
        onToggleTheme={handleToggleTheme}
      />
    </div>
  );
}
