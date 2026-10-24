"use client";

import React, { useState } from "react";
import { Sparkles, Check, X, Shield, Crown, Flame, Dices, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PersonaOption {
  id: string;
  label: string;
  icon: string;
  suit: "♠️" | "♥️" | "♦️" | "♣️" | "👑" | "🎲";
  bgGradient: string;
  borderColor: string;
  textColor: string;
}

export const CARD_PERSONAS: PersonaOption[] = [
  // Royalty
  {
    id: "ace_spades",
    label: "The Ace",
    icon: "♠️",
    suit: "♠️",
    bgGradient: "from-slate-900 via-slate-800 to-emerald-950",
    borderColor: "#10b981",
    textColor: "#34d399",
  },
  {
    id: "king_hearts",
    label: "King of Hearts",
    icon: "♥️",
    suit: "♥️",
    bgGradient: "from-slate-900 via-rose-950 to-slate-900",
    borderColor: "#f43f5e",
    textColor: "#fb7185",
  },
  {
    id: "queen_diamonds",
    label: "Queen of Diamonds",
    icon: "♦️",
    suit: "♦️",
    bgGradient: "from-slate-900 via-amber-950 to-slate-900",
    borderColor: "#f59e0b",
    textColor: "#fbbf24",
  },
  {
    id: "jack_clubs",
    label: "Jack of Clubs",
    icon: "♣️",
    suit: "♣️",
    bgGradient: "from-slate-900 via-indigo-950 to-slate-900",
    borderColor: "#6366f1",
    textColor: "#818cf8",
  },
  {
    id: "wild_joker",
    label: "The Joker",
    icon: "🃏",
    suit: "👑",
    bgGradient: "from-purple-950 via-slate-900 to-amber-950",
    borderColor: "#a855f7",
    textColor: "#c084fc",
  },

  // Casino Archetypes
  {
    id: "card_shark",
    label: "Card Shark",
    icon: "🦈",
    suit: "♠️",
    bgGradient: "from-cyan-950 via-slate-900 to-blue-950",
    borderColor: "#06b6d4",
    textColor: "#22d3ee",
  },
  {
    id: "poker_face",
    label: "Poker Face",
    icon: "🕶️",
    suit: "♠️",
    bgGradient: "from-slate-950 via-slate-900 to-slate-800",
    borderColor: "#94a3b8",
    textColor: "#cbd5e1",
  },
  {
    id: "the_magician",
    label: "The Magician",
    icon: "🎩",
    suit: "♣️",
    bgGradient: "from-indigo-950 via-slate-900 to-violet-950",
    borderColor: "#8b5cf6",
    textColor: "#a78bfa",
  },
  {
    id: "high_roller",
    label: "High Roller",
    icon: "👑",
    suit: "👑",
    bgGradient: "from-amber-950 via-yellow-900/40 to-slate-900",
    borderColor: "#eab308",
    textColor: "#facc15",
  },
  {
    id: "the_maverick",
    label: "The Maverick",
    icon: "🦅",
    suit: "♠️",
    bgGradient: "from-orange-950 via-slate-900 to-stone-900",
    borderColor: "#f97316",
    textColor: "#fb923c",
  },
  {
    id: "the_viper",
    label: "The Viper",
    icon: "🐍",
    suit: "♣️",
    bgGradient: "from-emerald-950 via-slate-900 to-teal-950",
    borderColor: "#10b981",
    textColor: "#34d399",
  },
  {
    id: "lucky_seven",
    label: "Lucky 7",
    icon: "🎰",
    suit: "♦️",
    bgGradient: "from-rose-950 via-slate-900 to-amber-950",
    borderColor: "#ec4899",
    textColor: "#f472b6",
  },
  {
    id: "the_lion",
    label: "The Lion",
    icon: "🦁",
    suit: "♥️",
    bgGradient: "from-amber-950 via-slate-900 to-red-950",
    borderColor: "#d97706",
    textColor: "#fbbf24",
  },
  {
    id: "the_gambler",
    label: "All In",
    icon: "🎲",
    suit: "🎲",
    bgGradient: "from-red-950 via-slate-900 to-purple-950",
    borderColor: "#ef4444",
    textColor: "#f87171",
  },
  {
    id: "chip_stacker",
    label: "Chip Stacker",
    icon: "🪙",
    suit: "♦️",
    bgGradient: "from-yellow-950 via-slate-900 to-amber-950",
    borderColor: "#eab308",
    textColor: "#fde047",
  },
  {
    id: "the_fox",
    label: "Clever Fox",
    icon: "🦊",
    suit: "♥️",
    bgGradient: "from-orange-950 via-slate-900 to-amber-950",
    borderColor: "#ea580c",
    textColor: "#fdba74",
  },
];

interface AvatarPickerProps {
  currentAvatar: string;
  onSelectAvatar: (avatar: string) => void;
  playerColor?: string;
}

export function AvatarPicker({
  currentAvatar,
  onSelectAvatar,
  playerColor = "#10b981",
}: AvatarPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"personas" | "monogram">("personas");
  const [monogramInitials, setMonogramInitials] = useState("A");
  const [monogramSuit, setMonogramSuit] = useState<"♠️" | "♥️" | "♦️" | "♣️">("♠️");
  const [monogramColor, setMonogramColor] = useState("gold");

  const matchingPersona = CARD_PERSONAS.find((p) => p.icon === currentAvatar);

  const applyMonogram = () => {
    const text = monogramInitials.trim().slice(0, 2).toUpperCase() || "A";
    const monogramAvatar = `${monogramSuit} ${text}`;
    onSelectAvatar(monogramAvatar);
    setIsOpen(false);
  };

  return (
    <div className="relative inline-block">
      {/* Trigger Button: Styled as a Luxury Casino Chip / Badge */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="min-h-[38px] flex items-center space-x-1.5 p-1.5 px-2.5 rounded-xl bg-slate-900/90 border border-slate-700 hover:border-amber-400 hover:bg-slate-800 active:scale-95 transition-all cursor-pointer shadow-sm group"
        title="Choose Card Game Avatar"
      >
        <span
          className="w-7 h-7 rounded-lg flex items-center justify-center text-base shadow-inner border border-slate-700/80 group-hover:scale-110 transition-transform shrink-0"
          style={{ backgroundColor: `${playerColor}25` }}
        >
          {currentAvatar || "♠️"}
        </span>
        <span className="text-[11px] font-bold text-slate-300 max-w-[90px] truncate hidden sm:inline">
          {matchingPersona ? matchingPersona.label : "Persona"}
        </span>
        <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-400 transition-colors shrink-0" />
      </button>

      {/* Floating Creative Persona Selector Popover */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-3xl p-4 sm:p-5 shadow-2xl max-h-[92vh] flex flex-col space-y-3.5 animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 shrink-0">
              <div className="flex items-center space-x-2">
                <Crown className="w-5 h-5 text-amber-400 shrink-0" />
                <div>
                  <h3 className="font-display font-black text-sm text-white">
                    Choose Card Persona & Avatar
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Select a high-roller persona or craft a custom casino monogram
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 active:scale-90 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Sub-tabs */}
            <div className="flex space-x-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab("personas")}
                className={cn(
                  "flex-1 min-h-[38px] py-1.5 rounded-lg font-bold transition active:scale-95 cursor-pointer",
                  activeTab === "personas"
                    ? "bg-amber-500 text-slate-950 shadow"
                    : "text-slate-400 hover:text-white"
                )}
              >
                ♠️ Card Personas (16)
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("monogram")}
                className={cn(
                  "flex-1 min-h-[38px] py-1.5 rounded-lg font-bold transition active:scale-95 cursor-pointer",
                  activeTab === "monogram"
                    ? "bg-amber-500 text-slate-950 shadow"
                    : "text-slate-400 hover:text-white"
                )}
              >
                🎴 VIP Monogram Chip
              </button>
            </div>

            {/* TAB 1: PERSONAS GRID */}
            {activeTab === "personas" && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 overflow-y-auto no-scrollbar flex-1 p-1">
                {CARD_PERSONAS.map((persona) => {
                  const isSelected = currentAvatar === persona.icon;
                  return (
                    <button
                      key={persona.id}
                      type="button"
                      onClick={() => {
                        onSelectAvatar(persona.icon);
                        setIsOpen(false);
                      }}
                      className={cn(
                        "p-2.5 rounded-2xl border text-left flex flex-col items-center justify-center space-y-1.5 transition-all cursor-pointer relative overflow-hidden group active:scale-95",
                        isSelected
                          ? "bg-slate-800 border-amber-400 ring-2 ring-amber-500/40 shadow-lg shadow-amber-500/10"
                          : "bg-slate-950 border-slate-800 hover:border-slate-700"
                      )}
                    >
                      {/* Persona Icon Badge */}
                      <div
                        className={cn(
                          "w-12 h-12 rounded-xl flex items-center justify-center text-2xl border shadow-inner transition-transform group-hover:scale-110 bg-gradient-to-br",
                          persona.bgGradient
                        )}
                        style={{ borderColor: persona.borderColor }}
                      >
                        {persona.icon}
                      </div>

                      {/* Title */}
                      <span className="text-[11px] font-bold text-slate-200 text-center truncate w-full">
                        {persona.label}
                      </span>
                      <span className="text-[9px] uppercase font-mono tracking-wider text-slate-500">
                        {persona.suit}
                      </span>

                      {isSelected && (
                        <div className="absolute top-1.5 right-1.5 bg-amber-400 text-slate-950 rounded-full p-0.5">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* TAB 2: VIP MONOGRAM CHIP */}
            {activeTab === "monogram" && (
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                <div className="flex items-center justify-center py-2">
                  {/* Live Monogram Preview */}
                  <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-amber-500 via-yellow-600 to-amber-700 p-1 shadow-2xl flex items-center justify-center border-4 border-slate-900 ring-4 ring-amber-500/30">
                    <div className="w-full h-full rounded-full bg-slate-950 flex flex-col items-center justify-center border-2 border-dashed border-amber-400/60">
                      <span className="text-xs text-amber-400">{monogramSuit}</span>
                      <span className="text-xl font-black font-display text-white tracking-widest">
                        {monogramInitials.slice(0, 2).toUpperCase() || "A"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="font-bold text-slate-300 uppercase block mb-1">
                      Initials (1-2 Letters)
                    </label>
                    <input
                      type="text"
                      maxLength={2}
                      placeholder="e.g. SK"
                      value={monogramInitials}
                      onChange={(e) => setMonogramInitials(e.target.value.toUpperCase())}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white font-bold text-center tracking-widest text-sm focus:ring-1 focus:ring-amber-500"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-300 uppercase block mb-1">
                      Card Suit
                    </label>
                    <div className="grid grid-cols-4 gap-1">
                      {(["♠️", "♥️", "♦️", "♣️"] as const).map((suit) => (
                        <button
                          key={suit}
                          type="button"
                          onClick={() => setMonogramSuit(suit)}
                          className={cn(
                            "py-1.5 rounded-lg border text-base flex items-center justify-center transition",
                            monogramSuit === suit
                              ? "bg-amber-500/20 border-amber-400 text-white"
                              : "bg-slate-900 border-slate-800 text-slate-400"
                          )}
                        >
                          {suit}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={applyMonogram}
                  className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-2 rounded-xl text-xs transition cursor-pointer"
                >
                  Use Custom Monogram ({monogramSuit} {monogramInitials.slice(0, 2).toUpperCase() || "A"})
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
