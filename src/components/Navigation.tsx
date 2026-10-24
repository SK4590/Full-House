"use client";

import React from "react";
import { Trophy, Dices, History, Award, Settings, Plus, Shield, ShieldCheck, Sun, Moon } from "lucide-react";
import { cn } from "@/lib/utils";

export type NavTab = "league" | "games" | "feed" | "stats" | "settings";

interface NavigationProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenAddSession: () => void;
  isAdminUnlocked: boolean;
  onToggleAdminModal: () => void;
  isFeltTheme?: boolean;
  isLightTheme?: boolean;
  onToggleTheme: () => void;
  activeSeasonName?: string;
}

export function Navigation({
  currentTab,
  onSelectTab,
  onOpenAddSession,
  isAdminUnlocked,
  onToggleAdminModal,
  isFeltTheme,
  onToggleTheme,
  activeSeasonName,
}: NavigationProps) {
  const navItems = [
    { id: "league" as NavTab, label: "League", icon: Trophy, badge: "Hero" },
    { id: "games" as NavTab, label: "Per-Game", icon: Dices },
    { id: "feed" as NavTab, label: "Matches", icon: History },
    { id: "stats" as NavTab, label: "Awards & Stats", icon: Award },
    { id: "settings" as NavTab, label: "Settings", icon: Settings },
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-72 bg-slate-950/90 border-r border-slate-800/80 backdrop-blur-xl h-screen sticky top-0 p-5 z-40 justify-between select-none">
        <div className="space-y-6">
          {/* Logo & Brand Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 cursor-pointer" onClick={() => onSelectTab("league")}>
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-amber-500/20 text-2xl">
                ♠️
              </div>
              <div>
                <h1 className="text-xl font-black tracking-tight font-display text-white flex items-center gap-1.5">
                  FULL HOUSE
                </h1>
                <p className="text-xs text-emerald-400 font-medium tracking-wide">
                  Card Game League
                </p>
              </div>
            </div>

            {/* Suit Decorator */}
            <div className="text-xs text-slate-600 space-x-1 font-mono">
              <span>♥️</span>
              <span>♦️</span>
              <span>♣️</span>
            </div>
          </div>

          {/* Current Season Capsule */}
          {activeSeasonName && (
            <div className="bg-gradient-to-r from-emerald-950/60 to-slate-900 border border-emerald-500/20 rounded-xl px-3.5 py-2.5 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-semibold text-emerald-200 truncate">
                  {activeSeasonName}
                </span>
              </div>
              <span className="text-[10px] uppercase font-bold text-emerald-400/80 tracking-wider bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-500/30">
                LIVE
              </span>
            </div>
          )}

          {/* Primary Action: Record Match */}
          <button
            onClick={onOpenAddSession}
            id="btn-desktop-record-match"
            className="w-full bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-slate-950 font-bold px-4 py-3 rounded-xl flex items-center justify-center space-x-2 shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-150 cursor-pointer"
          >
            <Plus className="w-5 h-5 stroke-[2.5]" />
            <span className="tracking-wide text-sm font-display font-extrabold uppercase">
              Record Match
            </span>
          </button>

          {/* Main Navigation Links */}
          <nav className="space-y-1.5 pt-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-link-${item.id}`}
                  onClick={() => onSelectTab(item.id)}
                  className={cn(
                    "w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-medium transition-all duration-150 cursor-pointer",
                    isActive
                      ? "bg-slate-800/90 text-amber-400 font-semibold shadow-inner border border-slate-700/60"
                      : "text-slate-400 hover:text-slate-100 hover:bg-slate-900/60"
                  )}
                >
                  <div className="flex items-center space-x-3">
                    <Icon
                      className={cn(
                        "w-4 h-4 transition-colors",
                        isActive ? "text-amber-400 stroke-[2.5]" : "text-slate-500"
                      )}
                    />
                    <span>{item.label}</span>
                  </div>
                  {isActive && (
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shadow-sm shadow-amber-400" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer info & Controls */}
        <div className="space-y-3 pt-6 border-t border-slate-800/60">
          <div className="flex items-center justify-between px-1">
            {/* Admin PIN status badge */}
            <button
              onClick={onToggleAdminModal}
              id="btn-admin-status"
              className={cn(
                "flex items-center space-x-1.5 text-xs px-2.5 py-1.5 rounded-lg border transition-all cursor-pointer",
                isAdminUnlocked
                  ? "bg-emerald-950/40 border-emerald-500/40 text-emerald-400"
                  : "bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200"
              )}
              title={isAdminUnlocked ? "Admin Unlocked" : "Locked (View Mode)"}
            >
              {isAdminUnlocked ? (
                <>
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Admin On</span>
                </>
              ) : (
                <>
                  <Shield className="w-3.5 h-3.5" />
                  <span>Admin PIN</span>
                </>
              )}
            </button>

            {/* Theme Toggle */}
            <button
              onClick={onToggleTheme}
              id="btn-theme-toggle"
              className={cn(
                "p-2 rounded-lg border transition cursor-pointer flex items-center justify-center",
                isFeltTheme
                  ? "bg-emerald-950/80 border-emerald-500/50 text-emerald-400"
                  : "bg-slate-900/80 border-slate-800 text-amber-400 hover:border-slate-700"
              )}
              title={isFeltTheme ? "Switch to Obsidian Black Lounge" : "Switch to Monte Carlo Casino Felt"}
            >
              <span className="text-sm select-none">{isFeltTheme ? "♣️" : "♠️"}</span>
            </button>
          </div>

          <div className="text-[11px] text-slate-600 text-center flex items-center justify-center gap-1">
            <span>Premier Card Standings</span>
            <span>•</span>
            <span>v1.0</span>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-slate-950/95 border-b border-slate-800/80 backdrop-blur-xl px-4 py-3 pt-[calc(env(safe-area-inset-top,0px)+0.75rem)] flex items-center justify-between select-none">
        <div className="flex items-center space-x-2.5 cursor-pointer active:opacity-80 transition-opacity" onClick={() => onSelectTab("league")}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-emerald-600 flex items-center justify-center text-lg shadow-md shadow-amber-500/20 shrink-0">
            ♠️
          </div>
          <div>
            <h1 className="text-base font-black tracking-tight font-display text-white">
              FULL HOUSE
            </h1>
            <p className="text-[10px] text-emerald-400 font-semibold tracking-wider uppercase">
              League Standings
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {/* Admin badge mobile */}
          <button
            onClick={onToggleAdminModal}
            className={cn(
              "min-h-[38px] px-2.5 py-1.5 rounded-xl border text-xs flex items-center space-x-1.5 active:scale-90 transition-transform cursor-pointer",
              isAdminUnlocked
                ? "bg-emerald-950/50 border-emerald-500/50 text-emerald-400"
                : "bg-slate-900 border-slate-800 text-slate-400"
            )}
          >
            {isAdminUnlocked ? <ShieldCheck className="w-4 h-4 text-emerald-400" /> : <Shield className="w-4 h-4" />}
            <span className="text-[11px] font-semibold">{isAdminUnlocked ? "Admin" : "Unlock"}</span>
          </button>

          {/* Theme toggle mobile */}
          <button
            onClick={onToggleTheme}
            className={cn(
              "w-9 h-9 rounded-xl border flex items-center justify-center active:scale-90 transition-transform cursor-pointer",
              isFeltTheme
                ? "bg-emerald-950/80 border-emerald-500/50 text-emerald-400"
                : "bg-slate-900 border-slate-800 text-amber-400"
            )}
            title={isFeltTheme ? "Switch to Obsidian Black Lounge" : "Switch to Monte Carlo Casino Felt"}
          >
            <span className="text-sm select-none">{isFeltTheme ? "♣️" : "♠️"}</span>
          </button>
        </div>
      </header>

      {/* Floating Action Button (Universal '+' button) */}
      <button
        onClick={onOpenAddSession}
        id="btn-floating-add-session"
        className="fixed right-4 bottom-[calc(env(safe-area-inset-bottom,0px)+4.75rem)] lg:bottom-8 lg:right-8 z-50 w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-gradient-to-tr from-amber-500 via-amber-400 to-amber-300 text-slate-950 shadow-2xl shadow-amber-500/50 flex items-center justify-center hover:scale-110 active:scale-90 transition-all duration-150 cursor-pointer group"
        title="Record New Game Match (+)"
      >
        <Plus className="w-7 h-7 stroke-[3] group-hover:rotate-90 transition-transform duration-200" />
      </button>

      {/* Mobile Sticky Bottom Navigation Bar with Safe Area */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-950/95 border-t border-slate-800/90 backdrop-blur-xl px-1 pt-1 pb-[calc(env(safe-area-inset-bottom,0px)+0.35rem)] flex items-center justify-around shadow-2xl">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={cn(
                "flex-1 min-w-[50px] min-h-[48px] flex flex-col items-center justify-center py-1 rounded-xl text-xs transition-all active:scale-90 select-none relative",
                isActive
                  ? "text-amber-400 font-bold"
                  : "text-slate-400 hover:text-slate-200"
              )}
            >
              <Icon
                className={cn(
                  "w-5 h-5 mb-0.5 transition-transform",
                  isActive ? "text-amber-400 stroke-[2.5] scale-110" : "text-slate-400"
                )}
              />
              <span className="text-[10px] tracking-tight">{item.label}</span>
              {isActive && (
                <span className="absolute bottom-0.5 w-1 h-1 rounded-full bg-amber-400 shadow-xs shadow-amber-400" />
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
}
