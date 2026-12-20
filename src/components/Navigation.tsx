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
  theme?: "dark" | "light";
  onToggleTheme: () => void;
}

export function Navigation({
  currentTab,
  onSelectTab,
  onOpenAddSession,
  isAdminUnlocked,
  onToggleAdminModal,
  theme = "dark",
  onToggleTheme,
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
      {/* Desktop Sidebar - Fixed to left viewport with frosted glass depth */}
      <aside className="hidden lg:flex flex-col fixed top-0 bottom-0 left-0 w-72 bg-slate-50/90 dark:bg-slate-950/85 border-r border-slate-200/80 dark:border-slate-800/70 backdrop-blur-xl h-screen p-5 z-40 justify-between select-none overflow-y-auto no-scrollbar">
        <div className="space-y-6">
          {/* Logo & Brand Header */}
          <div className="flex items-center space-x-3 cursor-pointer group px-1" onClick={() => onSelectTab("league")}>
            <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-amber-500/25 flex items-center justify-center text-amber-500 dark:text-amber-400 shadow-[0_0_20px_-6px_rgba(245,158,11,0.3)] group-hover:border-amber-500/60 transition-all shrink-0">
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden="true">
                <path d="M12 2C9 6.5 4 10 4 14.5C4 17.5 6.4 19.5 9 19.5C10.4 19.5 11.4 18.8 12 17.8C12.6 18.8 13.6 19.5 15 19.5C17.6 19.5 20 17.5 20 14.5C20 10 15 6.5 12 2ZM10.6 17.2L9 22H15L13.4 17.2Z" />
              </svg>
            </div>
            <div>
              <h1 className="text-base font-extrabold font-display tracking-tight text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-300 transition-colors">
                FULL HOUSE
              </h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                Card Game League
              </p>
            </div>
          </div>


          {/* Primary Action: Record Match */}
          <button
            onClick={onOpenAddSession}
            id="btn-desktop-record-match"
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold px-4 py-2.5 rounded-xl flex items-center justify-center space-x-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_6px_18px_-4px_rgba(37,99,235,0.48)] active:scale-[0.98] transition-all duration-150 cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span className="text-xs font-semibold tracking-wide">
              Record Match
            </span>
          </button>

          {/* Main Navigation Links */}
          <nav className="space-y-1 pt-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-link-${item.id}`}
                  onClick={() => onSelectTab(item.id)}
                  className={cn(
                    "relative w-full flex items-center justify-between pl-4 pr-3.5 py-2.5 rounded-xl text-xs font-medium transition-all duration-150 cursor-pointer active:scale-[0.99]",
                    isActive
                      ? "bg-white/95 dark:bg-slate-800/80 text-slate-900 dark:text-white font-semibold shadow-sm border border-slate-200/90 dark:border-slate-700/70"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-900/60 border border-transparent"
                  )}
                >
                  {isActive && (
                    <span className="absolute left-1.5 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-full bg-blue-600 dark:bg-blue-400" />
                  )}
                  <div className="flex items-center space-x-3">
                    <Icon
                      className={cn(
                        "w-4 h-4 transition-colors",
                        isActive ? "text-blue-600 dark:text-blue-400" : "text-slate-400 dark:text-slate-500"
                      )}
                    />
                    <span className={cn(
                      "text-xs transition-colors",
                      isActive
                        ? "text-slate-900 dark:text-white font-bold"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white font-medium"
                    )}>
                      {item.label}
                    </span>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sleek Sidebar Footer */}
        <div className="pt-4 pb-8 border-t border-slate-200/80 dark:border-slate-800/70">
          <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/80 dark:bg-slate-900/60 border border-slate-200/90 dark:border-slate-800/80 backdrop-blur-md">
            {/* Admin Status / Settings shortcut */}
            <button
              onClick={onToggleAdminModal}
              id="btn-admin-status"
              className="flex items-center space-x-2 text-xs text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition cursor-pointer flex-1 min-w-0 py-0.5"
              title={isAdminUnlocked ? "Admin Unlocked (Click to configure)" : "Admin PIN Locked"}
            >
              {isAdminUnlocked ? (
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400 shrink-0" />
              ) : (
                <Shield className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
              )}
              <span className="font-medium text-slate-700 dark:text-slate-300 text-xs truncate">
                {isAdminUnlocked ? "Admin Mode" : "Admin Locked"}
              </span>
            </button>

            {/* Dark / Light Mode Toggle */}
            <button
              onClick={onToggleTheme}
              id="btn-theme-toggle"
              className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-950/80 flex items-center justify-center text-xs transition cursor-pointer text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white shadow-2xs"
              title={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
            >
              {theme === "light" ? (
                <Moon className="w-4 h-4 text-blue-600" />
              ) : (
                <Sun className="w-4 h-4 text-amber-400" />
              )}
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-30 w-full bg-white/95 dark:bg-slate-950/95 border-b border-slate-200/90 dark:border-slate-800/80 backdrop-blur-xl px-3.5 sm:px-4 py-2.5 pt-[calc(env(safe-area-inset-top,0px)+0.6rem)] flex items-center justify-between gap-2 select-none shadow-xs transition-colors">
        <div
          className="flex items-center space-x-2.5 cursor-pointer active:opacity-80 transition-opacity min-w-0"
          onClick={() => onSelectTab("league")}
        >
          <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-slate-950 border border-amber-300/70 dark:border-amber-500/25 flex items-center justify-center text-amber-500 dark:text-amber-400 shadow-[0_0_16px_-5px_rgba(245,158,11,0.3)] shrink-0">
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
              <path d="M12 2C9 6.5 4 10 4 14.5C4 17.5 6.4 19.5 9 19.5C10.4 19.5 11.4 18.8 12 17.8C12.6 18.8 13.6 19.5 15 19.5C17.6 19.5 20 17.5 20 14.5C20 10 15 6.5 12 2ZM10.6 17.2L9 22H15L13.4 17.2Z" />
            </svg>
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-black font-display tracking-tight text-slate-900 dark:text-white leading-tight truncate">
              FULL HOUSE
            </h1>
            <p className="hidden min-[350px]:block text-[10px] text-slate-500 dark:text-slate-400 font-medium tracking-wide leading-none truncate">
              Card Game League
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-1.5 shrink-0">
          {/* Admin badge mobile */}
          <button
            onClick={onToggleAdminModal}
            className={cn(
              "min-h-[38px] px-2.5 py-1.5 rounded-xl border text-xs flex items-center space-x-1.5 active:scale-95 transition-transform cursor-pointer",
              isAdminUnlocked
                ? "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-500/50 text-emerald-800 dark:text-emerald-400"
                : "bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
            )}
            title={isAdminUnlocked ? "Admin Mode Unlocked" : "Unlock Admin Mode"}
          >
            {isAdminUnlocked ? (
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            ) : (
              <Shield className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
            )}
            <span className="text-[11px] font-semibold">
              {isAdminUnlocked ? "Admin" : "Unlock"}
            </span>
          </button>

          {/* Settings modal trigger mobile */}
          <button
            onClick={() => onSelectTab("settings")}
            aria-label="League Settings"
            className="w-9.5 h-9.5 min-w-[38px] min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 flex items-center justify-center active:scale-90 transition-transform cursor-pointer text-slate-700 dark:text-slate-300"
            title="League Settings & Admin"
          >
            <Settings className="w-4 h-4" />
          </button>

          {/* Theme toggle mobile */}
          <button
            onClick={onToggleTheme}
            aria-label={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
            className="w-9.5 h-9.5 min-w-[38px] min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 flex items-center justify-center active:scale-90 transition-transform cursor-pointer text-slate-700 dark:text-slate-300"
            title={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
          >
            {theme === "light" ? (
              <Moon className="w-4 h-4 text-blue-600" />
            ) : (
              <Sun className="w-4 h-4 text-amber-400" />
            )}
          </button>
        </div>
      </header>

      {/* Mobile Sticky Bottom Navigation Bar with Integrated Center Record Action */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-950/95 border-t border-slate-200/90 dark:border-slate-800/90 backdrop-blur-xl px-1.5 pt-1 pb-[calc(env(safe-area-inset-bottom,0px)+0.35rem)] flex items-center justify-around shadow-2xl transition-colors"
      >
        {[
          { id: "league" as NavTab, label: "League", icon: Trophy },
          { id: "games" as NavTab, label: "Per-Game", icon: Dices },
        ].map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={cn(
                "flex-1 min-w-0 min-h-[48px] flex flex-col items-center justify-center py-1 rounded-xl text-xs transition-all active:scale-90 select-none relative cursor-pointer",
                isActive
                  ? "text-blue-600 dark:text-blue-400 font-bold"
                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              )}
            >
              <Icon
                className={cn(
                  "w-4 h-4 mb-0.5 transition-transform",
                  isActive
                    ? "text-blue-600 dark:text-blue-400 stroke-[2.5]"
                    : "text-slate-400 dark:text-slate-500"
                )}
              />
              <span className="text-[10px] tracking-tight truncate max-w-full px-0.5">
                {item.label}
              </span>
              {isActive && (
                <span className="absolute bottom-0.5 w-1 h-1 rounded-full bg-blue-600 dark:bg-blue-400 shadow-xs shadow-blue-500/50" />
              )}
            </button>
          );
        })}

        {/* Center Primary Action: Record Match */}
        <div className="px-1.5 flex items-center justify-center shrink-0">
          <button
            onClick={onOpenAddSession}
            id="btn-floating-add-session"
            aria-label="Record New Game Match"
            className="w-12 h-11 min-w-[48px] min-h-[44px] rounded-2xl bg-blue-600 bg-gradient-to-b from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_6px_16px_-4px_rgba(37,99,235,0.55)] border border-blue-400/30 flex items-center justify-center active:scale-92 transition-all duration-150 cursor-pointer"
            title="Record New Game Match (+)"
          >
            <Plus className="w-5.5 h-5.5 stroke-[2.6]" />
          </button>
        </div>

        {[
          { id: "feed" as NavTab, label: "Matches", icon: History },
          { id: "stats" as NavTab, label: "Awards", icon: Award },
        ].map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={cn(
                "flex-1 min-w-0 min-h-[48px] flex flex-col items-center justify-center py-1 rounded-xl text-xs transition-all active:scale-90 select-none relative cursor-pointer",
                isActive
                  ? "text-blue-600 dark:text-blue-400 font-bold"
                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              )}
            >
              <Icon
                className={cn(
                  "w-4 h-4 mb-0.5 transition-transform",
                  isActive
                    ? "text-blue-600 dark:text-blue-400 stroke-[2.5]"
                    : "text-slate-400 dark:text-slate-500"
                )}
              />
              <span className="text-[10px] tracking-tight truncate max-w-full px-0.5">
                {item.label}
              </span>
              {isActive && (
                <span className="absolute bottom-0.5 w-1 h-1 rounded-full bg-blue-600 dark:bg-blue-400 shadow-xs shadow-blue-500/50" />
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
}
