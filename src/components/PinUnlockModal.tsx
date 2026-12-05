"use client";

import React, { useState, useEffect, useRef } from "react";
import { Lock, X, KeyRound, AlertCircle, Loader2, Eye, EyeOff } from "lucide-react";

interface PinUnlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUnlock: (pin: string) => Promise<{ success: boolean; error?: string }>;
  title?: string;
  description?: string;
}

export function PinUnlockModal({
  isOpen,
  onClose,
  onUnlock,
  title = "Commissioner PIN Required",
  description = "Enter your commissioner PIN or passcode to record matches, edit history, or manage league settings.",
}: PinUnlockModalProps) {
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setPin("");
      setShowPin(false);
      setError("");
      setIsVerifying(false);
      // Auto-focus input when opened
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin.trim()) return;

    setIsVerifying(true);
    setError("");

    try {
      const result = await onUnlock(pin.trim());
      if (result.success) {
        setPin("");
        onClose();
      } else {
        setError(result.error || "Incorrect PIN. Please try again.");
        setPin("");
        inputRef.current?.focus();
      }
    } catch {
      setError("Failed to verify PIN. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-sm bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden p-5 sm:p-6 space-y-4 animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-slate-800 active:scale-90 transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header Icon & Title */}
        <div className="flex flex-col items-center text-center space-y-2 pt-1">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center shadow-lg shadow-amber-500/10">
            <Lock className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <h3 className="text-base font-bold font-display text-white tracking-tight">
              {title}
            </h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed max-w-[260px] mx-auto">
              {description}
            </p>
          </div>
        </div>

        {/* PIN Input Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5 pt-1">
          <div className="space-y-1.5">
            <div className="relative flex items-center">
              <KeyRound className="absolute left-3.5 w-4 h-4 text-slate-500 pointer-events-none" />
              <input
                ref={inputRef}
                type={showPin ? "text" : "password"}
                maxLength={16}
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  if (error) setError("");
                }}
                placeholder="Enter PIN or passcode"
                className="w-full bg-slate-950/90 border border-slate-700/80 focus:border-amber-500 focus:ring-1 focus:ring-amber-500/50 rounded-xl pl-10 pr-10 py-2.5 text-center font-mono tracking-[0.2em] text-base sm:text-lg text-white placeholder:text-slate-600 placeholder:text-xs placeholder:tracking-normal placeholder:font-sans transition"
                autoComplete="off"
              />
              <button
                type="button"
                onClick={() => setShowPin((prev) => !prev)}
                aria-label={showPin ? "Hide PIN" : "Show PIN"}
                className="absolute right-2.5 p-1.5 rounded-lg text-slate-400 hover:text-slate-200 transition cursor-pointer"
              >
                {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {error && (
              <div className="flex items-center justify-center space-x-1.5 text-rose-400 text-xs pt-0.5 animate-in fade-in duration-150">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={isVerifying}
              className="min-h-[42px] bg-slate-800 hover:bg-slate-750 active:scale-95 text-slate-300 font-semibold text-xs px-4 py-2 rounded-xl transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isVerifying || !pin.trim()}
              className="min-h-[42px] bg-blue-600 hover:bg-blue-500 active:scale-95 text-white font-semibold text-xs px-4 py-2 rounded-xl shadow-md shadow-blue-600/20 flex items-center justify-center space-x-1.5 transition disabled:opacity-40 cursor-pointer"
            >
              {isVerifying ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : (
                <span>Unlock</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
