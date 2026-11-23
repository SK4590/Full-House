"use client";

import React, { useState } from "react";
import { X, ChevronDown, Check, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export const AVATAR_CATEGORIES = [
  {
    name: "Suits & Cards",
    emojis: ["♠️", "♥️", "♦️", "♣️", "🃏", "🎴", "🎲", "🎯"],
  },
  {
    name: "VIP & High Rollers",
    emojis: ["👑", "🏆", "💎", "⭐", "🎩", "🪙", "🔥", "⚡"],
  },
  {
    name: "Player Emblems",
    emojis: ["🦈", "🦁", "🐺", "🦅", "🦊", "🐯", "🦉", "🐉"],
  },
  {
    name: "Lucky Charms",
    emojis: ["🍀", "🕶️", "🚀", "🥇", "🎖️", "⚔️", "🛡️", "🔮"],
  },
];

export const ALL_AVATARS = AVATAR_CATEGORIES.flatMap((c) => c.emojis);

interface AvatarPickerProps {
  currentAvatar: string;
  onSelectAvatar: (avatar: string) => void;
  playerColor?: string;
  className?: string;
}

export function AvatarPicker({
  currentAvatar,
  onSelectAvatar,
  playerColor = "#3b82f6",
  className,
}: AvatarPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>("All");

  const displayedEmojis =
    activeCategory === "All"
      ? ALL_AVATARS
      : AVATAR_CATEGORIES.find((c) => c.name === activeCategory)?.emojis || ALL_AVATARS;

  const handleSelect = (emoji: string) => {
    onSelectAvatar(emoji);
    setIsOpen(false);
  };

  return (
    <div className={cn("relative inline-block", className)}>
      {/* Trigger Button: Clean, Sleek Avatar Chip */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="h-9 px-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 hover:border-slate-400 dark:hover:border-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800/90 active:scale-95 transition-all flex items-center space-x-1.5 cursor-pointer shadow-xs group"
        title="Select player avatar"
      >
        <span
          className="w-6 h-6 rounded-lg flex items-center justify-center text-sm shadow-inner border border-slate-200 dark:border-slate-700/60 group-hover:scale-110 transition-transform"
          style={{ backgroundColor: `${playerColor}20` }}
        >
          {currentAvatar || "♠️"}
        </span>
        <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 transition-colors" />
      </button>

      {/* Modern Backdrop & Popover Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 dark:bg-black/70 backdrop-blur-sm animate-in fade-in duration-150">
          <div
            className="w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-2xl flex flex-col space-y-3.5 animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2.5">
              <div className="flex items-center space-x-2">
                <span className="w-6 h-6 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center text-xs font-bold">
                  🎴
                </span>
                <div>
                  <h3 className="font-semibold text-xs text-slate-900 dark:text-white tracking-wide">
                    Select Avatar
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Pick a card suit, emblem, or lucky charm
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center space-x-1 overflow-x-auto no-scrollbar pb-1 text-[11px]">
              {["All", ...AVATAR_CATEGORIES.map((c) => c.name)].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={cn(
                    "px-2.5 py-1 rounded-lg font-medium whitespace-nowrap transition cursor-pointer",
                    activeCategory === cat
                      ? "bg-blue-600 text-white shadow-sm"
                      : "bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800/60"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Emoji Grid */}
            <div className="grid grid-cols-6 gap-2 max-h-56 overflow-y-auto no-scrollbar p-1">
              {displayedEmojis.map((emoji) => {
                const isSelected = currentAvatar === emoji;
                return (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => handleSelect(emoji)}
                    className={cn(
                      "w-11 h-11 rounded-xl flex items-center justify-center text-xl transition-all cursor-pointer relative active:scale-95 group",
                      isSelected
                        ? "bg-blue-50 dark:bg-blue-600/20 border-2 border-blue-500 shadow-sm"
                        : "bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800/80"
                    )}
                  >
                    <span className="group-hover:scale-115 transition-transform">
                      {emoji}
                    </span>
                    {isSelected && (
                      <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-blue-500 text-white rounded-full flex items-center justify-center shadow">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
