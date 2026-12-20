"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Navigation, NavTab } from "@/components/Navigation";
import { RetroGrid } from "@/components/RetroGrid";
import { LeagueTable } from "@/components/LeagueTable";
import { AddSessionModal, EditableSession } from "@/components/AddSessionModal";
import { GameStandings } from "@/components/GameStandings";
import { PlayerProfileModal } from "@/components/PlayerProfileModal";
import { MatchHistoryFeed } from "@/components/MatchHistoryFeed";
import { StatsAwards } from "@/components/StatsAwards";
import { SettingsModal } from "@/components/SettingsModal";
import { PinUnlockModal } from "@/components/PinUnlockModal";
import {
  SemesterChampionship,
  calculateStandings,
  computeLeagueBadges,
} from "@/lib/standings";
import { cn } from "@/lib/utils";
import { PLAYER_COLORS, SUIT_COLORS } from "@/lib/constants";

export default function HomePage() {
  const [currentTab, setCurrentTab] = useState<NavTab>("league");
  const [isLoading, setIsLoading] = useState(true);

  // League Data State
  const [players, setPlayers] = useState<any[]>([]);
  const [gameTypes, setGameTypes] = useState<any[]>([]);
  const [seasons, setSeasons] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [championships, setChampionships] = useState<SemesterChampionship[]>([]);
  const [config, setConfig] = useState<any>({
    adminPin: null,
    showRelegation: false,
    relegationCount: 0,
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
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [pendingAdminAction, setPendingAdminAction] = useState<(() => void) | null>(null);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("fullhouse_theme");
      if (savedTheme === "light" || savedTheme === "dark") {
        setTheme(savedTheme);
        document.documentElement.classList.toggle("light", savedTheme === "light");
        document.documentElement.classList.toggle("dark", savedTheme === "dark");
        document
          .querySelector('meta[name="theme-color"]')
          ?.setAttribute("content", savedTheme === "light" ? "#e9e3d8" : "#070a13");
      } else {
        document.documentElement.classList.add("dark");
      }
    } catch {
      document.documentElement.classList.add("dark");
    }
  }, []);

  // Fetch League Data once on mount & after mutations (filtering happens instantly client-side)
  const fetchLeagueData = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/league");
      if (!res.ok) throw new Error("Failed to load league data");
      const data = await res.json();

      setPlayers(data.players || []);
      setGameTypes(data.gameTypes || []);
      setSeasons(data.seasons || []);
      setSessions(data.sessions || []);
      setChampionships(data.championships || []);
      if (data.config) {
        setConfig(data.config);
        setIsAdminUnlocked(Boolean(data.config.isAdminAuthenticated));
      } else {
        setIsAdminUnlocked(false);
      }
    } catch (err) {
      console.error("Error fetching league data:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeagueData();
  }, [fetchLeagueData]);

  // Compute filtered standings & badges instantaneously in-memory when switching semesters/filters
  const { standings, badges } = useMemo(() => {
    let effectiveSeasonId: string | undefined = selectedSeasonId || undefined;
    if (!effectiveSeasonId && dateFilter === "season") {
      const fallbackActive =
        seasons.find((s) => s.isActive) ||
        (config?.activeSeasonId
          ? seasons.find((s) => s.id === config.activeSeasonId)
          : null) ||
        seasons[0];
      effectiveSeasonId = fallbackActive?.id;
    }

    let effectiveStartDate: string | undefined;
    if (dateFilter === "month") {
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
      effectiveStartDate = startOfMonth.toISOString();
    }

    const computedStandings = calculateStandings(players, gameTypes, sessions, {
      seasonId: effectiveSeasonId,
      startDate: effectiveStartDate,
    });
    const computedBadges = computeLeagueBadges(computedStandings, sessions, gameTypes);
    return { standings: computedStandings, badges: computedBadges };
  }, [players, gameTypes, sessions, seasons, config?.activeSeasonId, selectedSeasonId, dateFilter]);

  // Theme toggle (Dark Mode vs Light Mode) with synchronized single-frame transition
  const handleToggleTheme = () => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("fullhouse_theme", next);
        } catch {}
        const root = document.documentElement;
        root.classList.add("theme-switching");
        root.classList.toggle("light", next === "light");
        root.classList.toggle("dark", next === "dark");
        document
          .querySelector('meta[name="theme-color"]')
          ?.setAttribute("content", next === "light" ? "#e9e3d8" : "#070a13");
        void root.offsetHeight;
        requestAnimationFrame(() => {
          root.classList.remove("theme-switching");
        });
      }
      return next;
    });
  };

  const handleUnauthorizedResponse = (res: Response): boolean => {
    if (res.status === 401) {
      setIsAdminUnlocked(false);
      setIsPinModalOpen(true);
      return true;
    }
    return false;
  };

  // Admin PIN verification (sets server-signed HttpOnly session cookie)
  const handleUnlockAdmin = async (
    pin: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify-pin", pin }),
      });
      const data = await res.json();
      if (res.ok && data.valid) {
        setIsAdminUnlocked(true);
        return { success: true };
      }
      return {
        success: false,
        error: data.error || "Incorrect PIN. Please try again.",
      };
    } catch {
      return { success: false, error: "Network error verifying PIN." };
    }
  };

  const handleLockAdmin = async () => {
    setIsAdminUnlocked(false);
    try {
      await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "logout" }),
      });
    } catch {}
  };

  const handleRequireAdmin = (action: () => void) => {
    if ((config?.hasAdminPin || config?.adminPin) && !isAdminUnlocked) {
      setPendingAdminAction(() => action);
      setIsPinModalOpen(true);
      return;
    }
    action();
  };

  const handleOpenAddSession = () => {
    handleRequireAdmin(() => {
      setEditingSession(null);
      setIsAddSessionOpen(true);
    });
  };

  const handlePinModalSuccess = async (
    pin: string
  ): Promise<{ success: boolean; error?: string }> => {
    const result = await handleUnlockAdmin(pin);
    if (result.success) {
      setIsPinModalOpen(false);
      if (pendingAdminAction) {
        const actionToRun = pendingAdminAction;
        setPendingAdminAction(null);
        actionToRun();
      }
    }
    return result;
  };

  const handleSetPin = async (
    oldPin: string,
    newPin: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "set-pin", pin: oldPin, newPin }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setConfig((prev: any) => ({
          ...prev,
          adminPin: data.hasAdminPin ? true : null,
          hasAdminPin: Boolean(data.hasAdminPin),
          isAdminAuthenticated: true,
        }));
        setIsAdminUnlocked(true);
        return { success: true };
      }
      return {
        success: false,
        error: data.error || "Failed to update PIN. Check your current PIN.",
      };
    } catch {
      return { success: false, error: "Network error updating PIN." };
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
      if (handleUnauthorizedResponse(res)) return false;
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
      if (handleUnauthorizedResponse(res)) return;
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
      const assignedColor = (avatar && SUIT_COLORS[avatar]) || PLAYER_COLORS[players.length % PLAYER_COLORS.length];
      const res = await fetch("/api/players", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, avatar, color: assignedColor }),
      });
      if (handleUnauthorizedResponse(res)) return null;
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
      if (handleUnauthorizedResponse(res)) return false;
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
      if (handleUnauthorizedResponse(res)) return false;
      if (!res.ok) return false;
      await fetchLeagueData();
      return true;
    } catch {
      return false;
    }
  };

  const handleDeletePlayer = async (playerId: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch(`/api/players?id=${playerId}&permanent=true`, { method: "DELETE" });
      if (handleUnauthorizedResponse(res)) {
        return { success: false, error: "Admin authentication required." };
      }
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || "Failed to delete player" };
      }
      await fetchLeagueData();
      return { success: true };
    } catch {
      return { success: false, error: "Network error while deleting player" };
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
      if (handleUnauthorizedResponse(res)) return null;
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
      if (handleUnauthorizedResponse(res)) return false;
      if (!res.ok) return false;
      await fetchLeagueData();
      return true;
    } catch {
      return false;
    }
  };

  const handleDeleteGameType = async (gameId: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch(`/api/games?id=${gameId}&permanent=true`, { method: "DELETE" });
      if (handleUnauthorizedResponse(res)) {
        return { success: false, error: "Admin authentication required." };
      }
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || "Failed to delete game" };
      }
      await fetchLeagueData();
      return { success: true };
    } catch {
      return { success: false, error: "Network error while deleting game" };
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
      if (handleUnauthorizedResponse(res)) return false;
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
      if (handleUnauthorizedResponse(res)) return false;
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
      if (handleUnauthorizedResponse(res)) return;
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
      if (handleUnauthorizedResponse(res)) return;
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
    <div className={cn("min-h-screen min-h-[100dvh] relative suit-pattern", theme)}>
      {/* Animated 3D Retro Grid Background */}
      <RetroGrid />

      {/* Navigation (Fixed desktop sidebar, mobile header + sticky bottom bar) */}
      <Navigation
        currentTab={currentTab}
        onSelectTab={(tab) => {
          if (tab === "settings") {
            setIsSettingsOpen(true);
          } else {
            setCurrentTab(tab);
          }
        }}
        onOpenAddSession={handleOpenAddSession}
        isAdminUnlocked={isAdminUnlocked}
        onToggleAdminModal={() => {
          if (isAdminUnlocked || !(config?.hasAdminPin || config?.adminPin)) {
            setIsSettingsOpen(true);
          } else {
            setIsPinModalOpen(true);
          }
        }}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      {/* Main Content Area (offset with lg:pl-72 for the fixed desktop sidebar) */}
      <div className="lg:pl-72 flex-1 flex flex-col min-w-0 relative z-10">
        <main className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3.5 sm:py-6 pb-[calc(env(safe-area-inset-bottom,0px)+5.25rem)] lg:pb-12 overflow-x-hidden">
        {/* TAB 1: OVERALL LEAGUE VIEW */}
        {currentTab === "league" && (
          <LeagueTable
            standings={standings}
            onSelectPlayer={(pId) => setSelectedPlayerId(pId)}
            seasons={seasons}
            selectedSeasonId={selectedSeasonId}
            onSelectSeason={(sId) => setSelectedSeasonId(sId)}
            dateFilter={dateFilter}
            onChangeDateFilter={(df) => setDateFilter(df)}
            onOpenAddSession={handleOpenAddSession}
            onLoadDemoData={() => handleRequireAdmin(handleLoadDemoData)}
            isLoading={isLoading}
          />
        )}

        {/* TAB 2: PER-GAME STANDINGS VIEW */}
        {currentTab === "games" && (
          <GameStandings
            players={players}
            gameTypes={gameTypes}
            sessions={sessions}
            onSelectPlayer={(pId) => setSelectedPlayerId(pId)}
            onOpenAddSessionForGame={() => handleOpenAddSession()}
            onAddNewGameType={handleAddNewGameType}
            onRequireAdmin={handleRequireAdmin}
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
              handleRequireAdmin(() => {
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
              });
            }}
            onDeleteSession={(sessionId) => {
              handleRequireAdmin(() => handleDeleteSession(sessionId));
            }}
            onOpenAddSession={handleOpenAddSession}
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
            championships={championships}
            onSelectPlayer={(pId) => setSelectedPlayerId(pId)}
            onLoadDemoData={() => handleRequireAdmin(handleLoadDemoData)}
            onOpenAddSession={handleOpenAddSession}
          />
        )}
      </main>
      </div>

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
        championships={championships}
      />

      {/* MODAL 3: SETTINGS & ADMIN MODAL */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        isAdminUnlocked={isAdminUnlocked}
        onUnlockAdmin={handleUnlockAdmin}
        onLockAdmin={handleLockAdmin}
        onSetPin={handleSetPin}
        hasAdminPin={Boolean(config.adminPin)}
        players={players}
        gameTypes={gameTypes}
        seasons={seasons}
        onLoadDemoData={handleLoadDemoData}
        onClearAllData={handleClearAllData}
        onSavePlayer={handleSavePlayer}
        onArchivePlayer={handleArchivePlayer}
        onDeletePlayer={handleDeletePlayer}
        onSaveGameType={handleAddNewGameType}
        onArchiveGameType={handleArchiveGameType}
        onDeleteGameType={handleDeleteGameType}
        onCreateSeason={handleCreateSeason}
        onSetActiveSeason={handleSetActiveSeason}
        showRelegation={config.showRelegation}
        relegationCount={config.relegationCount}
        onUpdateRelegationConfig={handleUpdateRelegation}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      {/* MODAL 4: PIN UNLOCK MODAL */}
      <PinUnlockModal
        isOpen={isPinModalOpen}
        onClose={() => {
          setIsPinModalOpen(false);
          setPendingAdminAction(null);
        }}
        onUnlock={handlePinModalSuccess}
      />
    </div>
  );
}
